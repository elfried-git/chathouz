import { isPushServiceEndpoint } from "@mmmike/web-push/send";
import { authenticate } from "../auth.js";
import { nowIso } from "../db.js";
import { HttpError, empty, json, readJson } from "../http.js";
import { getVapidConfig } from "../push.js";

const MAX_PUSH_BODY_BYTES = 4096;
const MAX_ENDPOINT_LENGTH = 2048;
const BASE64_URL = /^[A-Za-z0-9_-]+={0,2}$/;

function decodedLength(value) {
  if (typeof value !== "string" || value.length > 256 || !BASE64_URL.test(value)) return 0;
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  try {
    return atob(padded).length;
  } catch {
    return 0;
  }
}

function validateSubscription(body) {
  if (Object.keys(body).length !== 2 || !Object.hasOwn(body, "endpoint") || !Object.hasOwn(body, "keys")) {
    throw new HttpError(400, "Abonnement push invalide.");
  }
  const endpoint = body.endpoint;
  if (
    typeof endpoint !== "string" ||
    endpoint.length > MAX_ENDPOINT_LENGTH ||
    !isPushServiceEndpoint(endpoint)
  ) {
    throw new HttpError(400, "Le service de notifications n’est pas reconnu.");
  }
  const keys = body.keys;
  if (!keys || typeof keys !== "object" || Array.isArray(keys) || Object.keys(keys).length !== 2) {
    throw new HttpError(400, "Clés de notification invalides.");
  }
  if (decodedLength(keys.p256dh) !== 65 || decodedLength(keys.auth) !== 16) {
    throw new HttpError(400, "Clés de notification invalides.");
  }
  return { endpoint, p256dh: keys.p256dh, auth: keys.auth };
}

function validateEndpointBody(body) {
  if (Object.keys(body).length !== 1 || typeof body.endpoint !== "string") {
    throw new HttpError(400, "Abonnement push invalide.");
  }
  if (body.endpoint.length > MAX_ENDPOINT_LENGTH || !isPushServiceEndpoint(body.endpoint)) {
    throw new HttpError(400, "Le service de notifications n’est pas reconnu.");
  }
  return body.endpoint;
}

export async function handlePushRoute(request, env, ctx, url) {
  if (request.method === "GET" && url.pathname === "/api/push/public-key") {
    const vapid = getVapidConfig(env);
    if (!vapid) throw new HttpError(503, "Les notifications push ne sont pas configurées.");
    return json({ publicKey: vapid.publicKey }, 200, { "Cache-Control": "public, max-age=300" });
  }

  if (request.method === "POST" && url.pathname === "/api/push/subscription") {
    const { userId } = await authenticate(request, env);
    const subscription = validateSubscription(await readJson(request, MAX_PUSH_BODY_BYTES));
    const now = nowIso();
    await env.DB.batch([
      env.DB.prepare("DELETE FROM push_subscriptions WHERE endpoint = ? AND user_id <> ?")
        .bind(subscription.endpoint, userId),
      env.DB.prepare("DELETE FROM push_subscriptions WHERE user_id = ?").bind(userId),
      env.DB.prepare(
        "INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth, created_at, updated_at) " +
        "VALUES (?, ?, ?, ?, ?, ?) " +
        "ON CONFLICT(user_id) DO UPDATE SET endpoint = excluded.endpoint, p256dh = excluded.p256dh, " +
        "auth = excluded.auth, updated_at = excluded.updated_at"
      ).bind(userId, subscription.endpoint, subscription.p256dh, subscription.auth, now, now)
    ]);
    return json({ ok: true });
  }

  if (request.method === "DELETE" && url.pathname === "/api/push/subscription") {
    const { userId } = await authenticate(request, env);
    const endpoint = validateEndpointBody(await readJson(request, MAX_PUSH_BODY_BYTES));
    await env.DB.prepare("DELETE FROM push_subscriptions WHERE user_id = ? AND endpoint = ?")
      .bind(userId, endpoint)
      .run();
    return empty(204);
  }

  return null;
}
