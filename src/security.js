import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  randomUUID,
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

const PASSWORD_HASH_PREFIX = "pbkdf2-sha256";
const PASSWORD_ITERATIONS = 25_000;
const PASSWORD_SALT_BYTES = 16;
const PASSWORD_KEY_BYTES = 32;
const MAX_PASSWORD_ITERATIONS = 200_000;
const passwordEncoder = new TextEncoder();

function bytesToHex(value) {
  return Array.from(new Uint8Array(value), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(value) {
  if (typeof value !== "string" || !/^[0-9a-f]+$/i.test(value) || value.length % 2 !== 0) return null;
  return new Uint8Array(value.match(/.{2}/g).map((byte) => Number.parseInt(byte, 16)));
}

async function derivePassword(password, salt, iterations, length) {
  const key = await crypto.subtle.importKey(
    "raw",
    passwordEncoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    length * 8
  );
  return new Uint8Array(bits);
}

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

export async function hashPassword(password) {
  const salt = randomBytes(PASSWORD_SALT_BYTES);
  const derived = await derivePassword(password, salt, PASSWORD_ITERATIONS, PASSWORD_KEY_BYTES);
  return [
    PASSWORD_HASH_PREFIX,
    String(PASSWORD_ITERATIONS),
    salt.toString("hex"),
    bytesToHex(derived)
  ].join("$");
}

export async function verifyPassword(password, storedHash) {
  if (typeof storedHash !== "string") return false;
  const parts = storedHash.split("$");
  if (parts.length !== 4 || parts[0] !== PASSWORD_HASH_PREFIX) return false;
  const iterations = Number(parts[1]);
  if (!Number.isSafeInteger(iterations) || iterations < 1 || iterations > MAX_PASSWORD_ITERATIONS) return false;
  const salt = hexToBytes(parts[2]);
  const expected = hexToBytes(parts[3]);
  if (!salt || !expected || expected.length !== PASSWORD_KEY_BYTES) return false;
  const derived = await derivePassword(password, salt, iterations, PASSWORD_KEY_BYTES);
  const receivedBuffer = Buffer.from(derived);
  const expectedBuffer = Buffer.from(expected);
  return receivedBuffer.length === expectedBuffer.length && timingSafeEqual(receivedBuffer, expectedBuffer);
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
