import { signMediaUrl } from "./media.js";
import { PRESENCE_TIMEOUT_MS } from "./security.js";

export function nowIso() {
  return new Date().toISOString();
}

export function pairFor(firstId, secondId) {
  return firstId < secondId
    ? { low: firstId, high: secondId }
    : { low: secondId, high: firstId };
}

export async function getUser(db, userId) {
  return db.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
}

export async function getRelationship(db, firstId, secondId) {
  const pair = pairFor(firstId, secondId);
  return db.prepare("SELECT * FROM friend_requests WHERE pair_low = ? AND pair_high = ?")
    .bind(pair.low, pair.high)
    .first();
}

export async function isFriend(db, firstId, secondId) {
  const relationship = await getRelationship(db, firstId, secondId);
  return Boolean(relationship && relationship.status === "accepted");
}

export async function isBlockedBy(db, by, target) {
  return Boolean(await db.prepare("SELECT 1 AS found FROM blocks WHERE by_user = ? AND target = ?")
    .bind(by, target)
    .first());
}

export async function isBlockedEitherWay(db, firstId, secondId) {
  return Boolean(await db.prepare(
    "SELECT 1 AS found FROM blocks WHERE (by_user = ? AND target = ?) OR (by_user = ? AND target = ?) LIMIT 1"
  ).bind(firstId, secondId, secondId, firstId).first());
}

export async function getFriendIds(db, userId) {
  const { results } = await db.prepare(
    "SELECT from_user, to_user FROM friend_requests WHERE status = 'accepted' AND (from_user = ? OR to_user = ?)"
  ).bind(userId, userId).all();
  return (results || []).map((row) => row.from_user === userId ? row.to_user : row.from_user);
}

export async function getPresenceMap(db, userIds) {
  const map = new Map();
  if (!userIds.length) return map;
  const placeholders = userIds.map(() => "?").join(",");
  const { results } = await db.prepare(
    "SELECT user_id, last_seen_ms FROM presence WHERE user_id IN (" + placeholders + ")"
  ).bind(...userIds).all();
  for (const row of results || []) map.set(row.user_id, row.last_seen_ms);
  return map;
}

export function isOnline(lastSeenMs, now = Date.now()) {
  return Number.isFinite(lastSeenMs) && now - lastSeenMs <= PRESENCE_TIMEOUT_MS;
}

export async function getCursor(db) {
  const row = await db.prepare("SELECT value FROM meta WHERE key = 'message_revision'").first();
  return row ? Number(row.value) : 0;
}

export function publicDisplayName(user, fallback) {
  return user && typeof user.name === "string" && user.name ? user.name : fallback;
}

export function publicAvatar(env, user) {
  return user && user.avatar_key ? signMediaUrl(env, user.avatar_key) : null;
}

function parseJson(value, fallback = null) {
  if (typeof value !== "string" || !value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function normalizeReactions(reactions) {
  if (!reactions || typeof reactions !== "object" || Array.isArray(reactions)) return undefined;
  const normalized = {};
  const seenUsers = new Set();
  for (const [emoji, users] of Object.entries(reactions)) {
    if (typeof emoji !== "string" || !emoji || !Array.isArray(users)) continue;
    const unique = [];
    for (const id of users) {
      if (typeof id !== "string" || !/^CH-[A-Z0-9]{6}$/.test(id) || seenUsers.has(id)) continue;
      seenUsers.add(id);
      unique.push(id);
    }
    if (unique.length) normalized[emoji] = unique;
  }
  return Object.keys(normalized).length ? normalized : undefined;
}

export function publicMessage(env, row) {
  const isMedia = ["image", "audio", "file"].includes(row.type);
  const message = {
    id: row.id,
    from: row.from_user,
    to: row.to_user,
    type: row.type,
    content: isMedia && row.media_key
      ? signMediaUrl(env, row.media_key)
      : row.content,
    createdAt: row.created_at,
    revision: Number(row.revision)
  };
  if (row.reply_to) message.replyTo = row.reply_to;
  if (row.updated_at) message.updatedAt = row.updated_at;
  if (row.read_at) message.readAt = row.read_at;
  if (Number.isFinite(row.duration_ms) && row.duration_ms > 0) message.durationMs = row.duration_ms;
  const waveform = parseJson(row.waveform, null);
  if (Array.isArray(waveform) && waveform.length) message.waveform = waveform.slice(0, 64);
  const reactions = normalizeReactions(parseJson(row.reactions, null));
  if (reactions) message.reactions = reactions;
  if (row.public_key) message.publicKey = row.public_key;
  if (row.iv) message.iv = row.iv;
  if (row.ephemeral_public_key) message.ephemeralPublicKey = row.ephemeral_public_key;
  if (row.ciphertext) message.ciphertext = row.ciphertext;
  if (row.encrypted === 1) message.encrypted = true;
  if (row.og_title) message.ogTitle = row.og_title;
  if (row.og_description) message.ogDescription = row.og_description;
  if (row.og_image) message.ogImage = row.og_image;
  if (row.og_url) message.ogUrl = row.og_url;
  if (row.file_name) message.fileName = row.file_name;
  if (row.latitude !== null && row.latitude !== undefined) message.latitude = Number(row.latitude);
  if (row.longitude !== null && row.longitude !== undefined) message.longitude = Number(row.longitude);
  if (row.location_accuracy !== null && row.location_accuracy !== undefined) message.locationAccuracy = Number(row.location_accuracy);
  if (row.location_address) message.locationAddress = row.location_address;
  if (row.location_tracking === 1) message.locationTracking = true;
  return message;
}

export async function getUserPublicKey(db, userId) {
  const row = await db.prepare("SELECT public_key FROM users WHERE id = ?").bind(userId).first();
  return row && row.public_key ? row.public_key : null;
}

export async function setUserPublicKey(db, userId, publicKey) {
  await db.prepare("UPDATE users SET public_key = ? WHERE id = ?").bind(publicKey, userId).run();
}

export async function getUnreadCounts(db, userId) {
  const { results } = await db.prepare(
    "SELECT from_user, COUNT(*) AS count FROM messages " +
    "WHERE to_user = ? AND deleted_at IS NULL AND read_at IS NULL GROUP BY from_user"
  ).bind(userId).all();
  const counts = new Map();
  for (const row of results || []) counts.set(row.from_user, Number(row.count));
  return counts;
}

export async function getUnreadTotal(db, userId) {
  const row = await db.prepare(
    "SELECT COUNT(*) AS count FROM messages m " +
    "WHERE m.to_user = ? AND m.deleted_at IS NULL AND m.read_at IS NULL AND EXISTS (" +
    "SELECT 1 FROM friend_requests f WHERE f.status = 'accepted' AND (" +
    "(f.from_user = ? AND f.to_user = m.from_user) OR (f.from_user = m.from_user AND f.to_user = ?)))"
  ).bind(userId, userId, userId).first();
  return row ? Number(row.count) || 0 : 0;
}

export async function getUsersMap(db, ids) {
  if (!ids.length) return new Map();
  const placeholders = ids.map(() => "?").join(",");
  const { results } = await db.prepare("SELECT * FROM users WHERE id IN (" + placeholders + ")")
    .bind(...ids)
    .all();
  return new Map((results || []).map((row) => [row.id, row]));
}

export function publicFriendRequest(row, userId, users) {
  const peerId = row.from_user === userId ? row.to_user : row.from_user;
  const peer = users.get(peerId);
  return {
    id: row.id,
    userId: peerId,
    name: publicDisplayName(peer, "Contact " + peerId.slice(-4)),
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at || null
  };
}

export function lastBlockedAttempt(user) {
  if (!user || !user.last_blocked_at) return null;
  return {
    at: user.last_blocked_at,
    device: user.last_blocked_device || "un autre appareil"
  };
}
