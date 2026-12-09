import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  randomUUID,
  scrypt,
  timingSafeEqual
} from "node:crypto";
import { Buffer } from "node:buffer";

export const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const MIN_PASSWORD_LENGTH = 6;
export const MAX_PASSWORD_LENGTH = 128;
export const RECOVERY_KEY_LENGTH = 16;
export const AUTH_WINDOW_MS = 15 * 60 * 1000;
export const MAX_AUTH_ATTEMPTS = 5;
export const SESSION_LIVE_WINDOW_MS = 45 * 1000;
export const PRESENCE_TIMEOUT_MS = 30 * 1000;
export const USER_ID_PATTERN = /^CH-[A-Z0-9]{6}$/;

export function createToken() {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export function safeHashEqual(receivedHex, expectedHex) {
  if (typeof receivedHex !== "string" || typeof expectedHex !== "string") return false;
  if (!/^[0-9a-f]{64}$/.test(receivedHex) || !/^[0-9a-f]{64}$/.test(expectedHex)) return false;
  return timingSafeEqual(Buffer.from(receivedHex, "hex"), Buffer.from(expectedHex, "hex"));
}

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, (error, derivedKey) => {
      if (error) reject(error);
      else resolve("scrypt$" + salt + "$" + derivedKey.toString("hex"));
    });
  });
}

export function verifyPassword(password, storedHash) {
  if (typeof storedHash !== "string") return Promise.resolve(false);
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return Promise.resolve(false);
  const [, salt, expectedHex] = parts;
  if (!salt || !/^[0-9a-f]+$/.test(expectedHex) || expectedHex.length % 2 !== 0) {
    return Promise.resolve(false);
  }
  const expected = Buffer.from(expectedHex, "hex");
  return new Promise((resolve, reject) => {
    scrypt(password, salt, expected.length, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey.length === expected.length && timingSafeEqual(derivedKey, expected));
    });
  });
}

export function createRecoveryKey() {
  let raw = "";
  for (let index = 0; index < RECOVERY_KEY_LENGTH; index += 1) {
    raw += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  }
  return raw.match(/.{1,4}/g).join("-");
}

export function normalizeRecoveryKey(rawKey) {
  if (typeof rawKey !== "string") return "";
  return rawKey.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function hashRecoveryKey(normalizedKey) {
  return createHash("sha256").update(normalizedKey).digest("hex");
}

export function verifyRecoveryKey(rawKey, expectedHex) {
  const normalized = normalizeRecoveryKey(rawKey);
  if (normalized.length !== RECOVERY_KEY_LENGTH || typeof expectedHex !== "string" || !/^[0-9a-f]{64}$/.test(expectedHex)) {
    return false;
  }
  const received = Buffer.from(hashRecoveryKey(normalized), "hex");
  const expected = Buffer.from(expectedHex, "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export async function createId(db) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    let suffix = "";
    for (let index = 0; index < 6; index += 1) {
      suffix += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
    }
    const id = "CH-" + suffix;
    const existing = await db.prepare("SELECT id FROM users WHERE id = ?").bind(id).first();
    if (!existing) return id;
  }
  throw new Error("Impossible de générer un identifiant unique.");
}

export function describeDevice(request) {
  const ua = String(request.headers.get("user-agent") || "").slice(0, 300);
  if (!ua) return "Appareil non identifié";
  let browser = "Navigateur";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Chrome\/|CriOS\//i.test(ua)) browser = "Chrome";
  else if (/Safari\//i.test(ua)) browser = "Safari";
  else if (/node|undici|fetch/i.test(ua)) browser = "Client API";

  let os = "";
  if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Macintosh|Mac OS X/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  return os ? browser + " sur " + os : browser;
}

function ticketSecret(env) {
  const secret = env.REALTIME_TICKET_SECRET;
  if (!secret) throw new Error("REALTIME_TICKET_SECRET manquant.");
  return secret;
}

function hmac(value, secret) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function signRealtimeTicket(env, userId, tokenHash, ttlMs = 60 * 1000) {
  const expiresMs = Date.now() + ttlMs;
  const jti = randomUUID();
  const payload = Buffer.from(JSON.stringify({
    v: 1,
    uid: userId,
    sid: tokenHash,
    exp: expiresMs,
    jti
  })).toString("base64url");
  return {
    ticket: payload + "." + hmac(payload, ticketSecret(env)),
    jti,
    expiresMs
  };
}

export function verifyRealtimeTicket(env, ticket) {
  if (typeof ticket !== "string" || ticket.length > 2048) return null;
  const separator = ticket.lastIndexOf(".");
  if (separator <= 0) return null;
  const payload = ticket.slice(0, separator);
  const signature = ticket.slice(separator + 1);
  const expected = hmac(payload, ticketSecret(env));
  const receivedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (receivedBuffer.length !== expectedBuffer.length || !timingSafeEqual(receivedBuffer, expectedBuffer)) {
    return null;
  }
  let parsed;
  try {
    parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (!parsed || parsed.v !== 1 || typeof parsed.uid !== "string" || typeof parsed.sid !== "string" ||
      typeof parsed.exp !== "number" || typeof parsed.jti !== "string") {
    return null;
  }
  if (parsed.exp <= Date.now()) return null;
  return parsed;
}
