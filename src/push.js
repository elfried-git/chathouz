import { InvalidSubscriptionError, sendPushNotification } from "@mmmike/web-push/send";
import { USER_ID_PATTERN } from "./validation.js";

const CHAT_URL_PATTERN = /^\/\?chat=(CH-[A-Z0-9]{6})$/;
const FRESH_SUBSCRIPTION_MS = 2 * 60 * 1000;
const MAX_UNREAD = 9999;
const URL_SAFE_BASE64 = /^[A-Za-z0-9_-]{20,}$/;

function cleanText(value, maxLength) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, maxLength) : "";
}

function validVapidValue(value) {
  return typeof value === "string" && URL_SAFE_BASE64.test(value.trim());
}

export function getVapidConfig(env) {
  const publicKey = typeof env.VAPID_PUBLIC_KEY === "string" ? env.VAPID_PUBLIC_KEY.trim() : "";
  const privateKey = typeof env.VAPID_PRIVATE_KEY === "string" ? env.VAPID_PRIVATE_KEY.trim() : "";
  const subject = typeof env.VAPID_SUBJECT === "string" ? env.VAPID_SUBJECT.trim() : "";
  if (!validVapidValue(publicKey) || !validVapidValue(privateKey)) return null;
  if (!/^(?:mailto:|https:\/\/)/.test(subject)) return null;
  return { publicKey, privateKey, subject };
}

export function normalizePayload(payload) {
  if (!payload || typeof payload !== "object") return null;
  const title = cleanText(payload.title, 60);
  if (!title) return null;
  const normalized = { title };
  const body = cleanText(payload.body, 120);
  if (body) normalized.body = body;
  if (typeof payload.url === "string" && CHAT_URL_PATTERN.test(payload.url)) normalized.url = payload.url;
  const tag = cleanText(payload.tag, 64);
  if (tag) normalized.tag = tag;
  const unread = Number(payload.unread);
  if (Number.isInteger(unread) && unread > 0) normalized.unread = Math.min(MAX_UNREAD, unread);
  if (payload.silent === true) normalized.silent = true;
  return normalized;
}

function subscriptionIsFresh(updatedAt) {
  const timestamp = Date.parse(updatedAt || "");
  return Number.isFinite(timestamp) && Date.now() - timestamp < FRESH_SUBSCRIPTION_MS;
}

function logPushFailure(error) {
  console.warn("Envoi push impossible.", {
    name: error && error.name ? error.name : "Error",
    statusCode: Number.isFinite(error && error.statusCode) ? error.statusCode : null,
    retryAfterMs: Number.isFinite(error && error.retryAfterMs) ? error.retryAfterMs : null
  });
}

export async function deletePushSubscription(env, userId) {
  await env.DB.prepare("DELETE FROM push_subscriptions WHERE user_id = ?").bind(userId).run();
}

export async function deletePushSubscriptionByEndpoint(env, userId, endpoint) {
  await env.DB.prepare("DELETE FROM push_subscriptions WHERE user_id = ? AND endpoint = ?")
    .bind(userId, endpoint)
    .run();
}

export async function sendPushToUser(env, userId, payload) {
  const vapid = getVapidConfig(env);
  const normalized = normalizePayload(payload);
  if (!vapid || !normalized || !USER_ID_PATTERN.test(userId)) return false;

  let row;
  try {
    row = await env.DB.prepare(
      "SELECT endpoint, p256dh, auth, updated_at FROM push_subscriptions WHERE user_id = ?"
    ).bind(userId).first();
  } catch (error) {
    logPushFailure(error);
    return false;
  }
  if (!row) return false;

  const subscription = {
    endpoint: row.endpoint,
    keys: { p256dh: row.p256dh, auth: row.auth }
  };

  try {
    const delivered = await sendPushNotification(subscription, normalized, vapid, {
      ttl: 3600,
      urgency: "high",
      timeoutMs: 5000
    });
    if (!delivered) {
      if (subscriptionIsFresh(row.updated_at)) return false;
      await deletePushSubscriptionByEndpoint(env, userId, row.endpoint);
      return false;
    }
    return true;
  } catch (error) {
    if (error instanceof InvalidSubscriptionError) {
      await deletePushSubscriptionByEndpoint(env, userId, row.endpoint).catch(logPushFailure);
      return false;
    }
    const statusCode = Number(error && error.statusCode);
    if ((statusCode === 404 || statusCode === 410) && !subscriptionIsFresh(row.updated_at)) {
      await deletePushSubscriptionByEndpoint(env, userId, row.endpoint).catch(logPushFailure);
      return false;
    }
    logPushFailure(error);
    return false;
  }
}
