import { authenticate, takePendingSecurityAlert, touchPresence } from "../auth.js";
import { isBlockedEitherWay, isFriend } from "../db.js";
import { HttpError, assertNoParameters, json, readJson } from "../http.js";
import { publishEvent } from "../realtime.js";
import { signRealtimeTicket } from "../security.js";
import { USER_ID_PATTERN } from "../validation.js";

const TYPING_TTL_MS = 4000;

async function requireContact(env, userId, contactId) {
  if (!contactId || !USER_ID_PATTERN.test(contactId)) throw new HttpError(404, "Le contact est introuvable.");
  const contact = await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(contactId).first();
  if (!contact) throw new HttpError(404, "Le contact est introuvable.");
  if (await isBlockedEitherWay(env.DB, userId, contactId) || !await isFriend(env.DB, userId, contactId)) {
    throw new HttpError(403, "Vous devez être amis pour cette conversation.");
  }
}

export async function handleMiscRoute(request, env, ctx, url) {
  if (request.method === "GET" && url.pathname === "/api/health") {
    return json({ ok: true });
  }

  if (request.method === "POST" && url.pathname === "/api/presence") {
    const { userId } = await authenticate(request, env);
    assertNoParameters(await readJson(request));
    await touchPresence(env, userId);
    const securityAlert = await takePendingSecurityAlert(env, userId);
    return json({ ok: true, ...(securityAlert ? { securityAlert } : {}) });
  }

  if (request.method === "POST" && url.pathname === "/api/typing") {
    const { userId } = await authenticate(request, env);
    const body = await readJson(request);
    const contactId = typeof body.to === "string" ? body.to : "";
    await requireContact(env, userId, contactId);
    const typing = body.typing === true;
    if (typing) {
      await env.DB.prepare(
        "INSERT INTO typing_state (from_user, to_user, updated_ms) VALUES (?, ?, ?) " +
        "ON CONFLICT(from_user, to_user) DO UPDATE SET updated_ms = excluded.updated_ms"
      ).bind(userId, contactId, Date.now()).run();
    } else {
      await env.DB.prepare("DELETE FROM typing_state WHERE from_user = ? AND to_user = ?")
        .bind(userId, contactId)
        .run();
    }
    publishEvent(env, ctx, [contactId], { type: "typing", from: userId, to: contactId, typing });
    return json({ ok: true });
  }

  if (request.method === "GET" && url.pathname === "/api/typing") {
    const { userId } = await authenticate(request, env);
    const contactId = url.searchParams.get("with");
    await requireContact(env, userId, contactId);
    const row = await env.DB.prepare(
      "SELECT updated_ms FROM typing_state WHERE from_user = ? AND to_user = ?"
    ).bind(contactId, userId).first();
    const active = Boolean(row && Date.now() - Number(row.updated_ms) <= TYPING_TTL_MS);
    if (!active && row) {
      await env.DB.prepare("DELETE FROM typing_state WHERE from_user = ? AND to_user = ?")
        .bind(contactId, userId)
        .run();
    }
    return json({ typing: active });
  }

  if (request.method === "POST" && url.pathname === "/api/realtime-ticket") {
    const { userId, tokenHash } = await authenticate(request, env);
    const issued = signRealtimeTicket(env, userId, tokenHash);
    await env.DB.prepare(
      "INSERT INTO realtime_tickets (jti, user_id, expires_ms, used_ms) VALUES (?, ?, ?, NULL)"
    ).bind(issued.jti, userId, issued.expiresMs).run();
    const now = Date.now();
    ctx.waitUntil(
      env.DB.prepare("DELETE FROM realtime_tickets WHERE expires_ms <= ?").bind(now).run().catch(() => {})
    );
    return json({ ticket: issued.ticket, expiresAt: new Date(issued.expiresMs).toISOString() });
  }

  return null;
}
