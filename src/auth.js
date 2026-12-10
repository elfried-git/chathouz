import { HttpError } from "./http.js";
import {
  AUTH_WINDOW_MS,
  MAX_AUTH_ATTEMPTS,
  PRESENCE_TIMEOUT_MS,
  SESSION_LIVE_WINDOW_MS,
  hashToken,
  safeHashEqual
} from "./security.js";

const BEARER_PATTERN = /^Bearer ([A-Za-z0-9_-]{40,})$/;

export async function authenticate(request, env) {
  const userId = request.headers.get("x-user-id");
  const authorization = request.headers.get("authorization") || "";
  const match = BEARER_PATTERN.exec(authorization);
  if (!userId || !match) throw new HttpError(401, "Session invalide. Rechargez la page.");

  const row = await env.DB.prepare(
    "SELECT u.*, s.token_hash, s.created_at AS session_created_at, " +
    "s.last_seen_at AS session_last_seen_at, s.device AS session_device " +
    "FROM users u JOIN sessions s ON s.user_id = u.id WHERE u.id = ?"
  ).bind(userId).first();
  if (!row || !row.token_hash) throw new HttpError(401, "Session invalide. Rechargez la page.");

  const receivedHash = hashToken(match[1]);
  if (!safeHashEqual(receivedHash, row.token_hash)) {
    throw new HttpError(401, "Session invalide. Rechargez la page.");
  }
  return { userId, tokenHash: receivedHash, user: row };
}

export async function getSession(env, userId) {
  return env.DB.prepare("SELECT * FROM sessions WHERE user_id = ?").bind(userId).first();
}

export async function replaceSession(env, userId, tokenHash, device, now = new Date()) {
  const iso = now.toISOString();
  await env.DB.prepare(
    "INSERT INTO sessions (user_id, token_hash, created_at, last_seen_at, device) VALUES (?, ?, ?, ?, ?) " +
    "ON CONFLICT(user_id) DO UPDATE SET token_hash = excluded.token_hash, " +
    "created_at = excluded.created_at, last_seen_at = excluded.last_seen_at, device = excluded.device"
  ).bind(userId, tokenHash, iso, iso, device).run();
  return { tokenHash, createdAt: iso, lastSeenAt: iso, device };
}

export async function deleteSession(env, userId) {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId),
    env.DB.prepare("DELETE FROM presence WHERE user_id = ?").bind(userId),
    env.DB.prepare("DELETE FROM typing_state WHERE from_user = ? OR to_user = ?").bind(userId, userId),
    env.DB.prepare("DELETE FROM push_subscriptions WHERE user_id = ?").bind(userId)
  ]);
}

export async function touchPresence(env, userId) {
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare(
      "INSERT INTO presence (user_id, last_seen_ms) VALUES (?, ?) " +
      "ON CONFLICT(user_id) DO UPDATE SET last_seen_ms = excluded.last_seen_ms"
    ).bind(userId, now),
    env.DB.prepare("UPDATE sessions SET last_seen_at = ? WHERE user_id = ?")
      .bind(new Date(now).toISOString(), userId)
  ]);
  return now;
}

export async function clearPresence(env, userId) {
  await env.DB.prepare("DELETE FROM presence WHERE user_id = ?").bind(userId).run();
}

export function parseTimestamp(value) {
  const parsed = Date.parse(value || "");
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function lastActiveMs(env, user, session) {
  const presence = await env.DB.prepare("SELECT last_seen_ms FROM presence WHERE user_id = ?")
    .bind(user.id)
    .first();
  return Math.max(
    presence ? Number(presence.last_seen_ms) : 0,
    parseTimestamp(session && session.last_seen_at),
    parseTimestamp(session && session.created_at),
    parseTimestamp(user.created_at)
  );
}

export function isSessionLive(lastActive, now = Date.now()) {
  return lastActive > 0 && now - lastActive <= SESSION_LIVE_WINDOW_MS;
}

export async function assertAuthAllowed(env, key, now = Date.now()) {
  const cutoff = now - AUTH_WINDOW_MS;
  const row = await env.DB.prepare(
    "SELECT COUNT(*) AS count FROM auth_failures WHERE key = ? AND attempted_ms > ?"
  ).bind(key, cutoff).first();
  if (Number(row && row.count) >= MAX_AUTH_ATTEMPTS) {
    throw new HttpError(429, "Trop de tentatives échouées. Réessayez dans quelques minutes.");
  }
}

export async function recordAuthFailure(env, key, now = Date.now()) {
  const cutoff = now - AUTH_WINDOW_MS;
  await env.DB.batch([
    env.DB.prepare("DELETE FROM auth_failures WHERE key = ? AND attempted_ms <= ?").bind(key, cutoff),
    env.DB.prepare("INSERT INTO auth_failures (key, attempted_ms) VALUES (?, ?)").bind(key, now)
  ]);
}

export async function clearAuthFailures(env, key) {
  await env.DB.prepare("DELETE FROM auth_failures WHERE key = ?").bind(key).run();
}

export async function setPendingSecurityAlert(env, userId, device, now = Date.now()) {
  const iso = new Date(now).toISOString();
  await env.DB.prepare(
    "UPDATE users SET last_blocked_at = ?, last_blocked_device = ?, pending_alert_at = ?, pending_alert_device = ? WHERE id = ?"
  ).bind(iso, device, iso, device, userId).run();
  return { at: iso, device };
}

export async function takePendingSecurityAlert(env, userId) {
  const row = await env.DB.prepare(
    "SELECT pending_alert_at, pending_alert_device FROM users WHERE id = ?"
  ).bind(userId).first();
  if (!row || !row.pending_alert_at) return null;
  await env.DB.prepare(
    "UPDATE users SET pending_alert_at = NULL, pending_alert_device = NULL WHERE id = ?"
  ).bind(userId).run();
  return { at: row.pending_alert_at, device: row.pending_alert_device || "un autre appareil" };
}

export async function clearPendingSecurityAlert(env, userId) {
  await env.DB.prepare(
    "UPDATE users SET pending_alert_at = NULL, pending_alert_device = NULL WHERE id = ?"
  ).bind(userId).run();
}

export function presenceIsOnline(lastSeenMs, now = Date.now()) {
  return Number.isFinite(lastSeenMs) && now - lastSeenMs <= PRESENCE_TIMEOUT_MS;
}
