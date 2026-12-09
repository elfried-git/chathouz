"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const ROOT = __dirname;
const DEFAULT_DATA_FILE = path.join(ROOT, "data", "store.json");
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MAX_ATTACHMENT_BYTES = 7 * 1024 * 1024;
const MAX_REQUEST_BYTES = 12 * 1024 * 1024;
const MESSAGE_ACTION_WINDOW_MS = 20 * 60 * 1000;
const PRESENCE_TIMEOUT_MS = 30 * 1000;
const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 128;
const SESSION_LIVE_WINDOW_MS = 45 * 1000;
const AUTH_WINDOW_MS = 15 * 60 * 1000;
const MAX_AUTH_ATTEMPTS = 5;
const RECOVERY_KEY_LENGTH = 16;
const STATIC_FILES = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/index.html": ["index.html", "text/html; charset=utf-8"],
  "/styles.css": ["styles.css", "text/css; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
  "/chat-pattern.svg": ["chat-pattern.svg", "image/svg+xml; charset=utf-8"],
  "/logo.svg": ["logo.svg", "image/svg+xml; charset=utf-8"]
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function loadStore(dataFile) {
  if (!fs.existsSync(dataFile)) return { users: {}, friendRequests: [], messages: [], messageRevision: 0 };
  const store = JSON.parse(fs.readFileSync(dataFile, "utf8"));
  if (!store || !store.users || !Array.isArray(store.messages)) {
    throw new Error("Le fichier de données Chathouz est invalide.");
  }
  if (!Array.isArray(store.friendRequests)) store.friendRequests = [];
  if (!Array.isArray(store.blocks)) store.blocks = [];
  if (!Array.isArray(store.reports)) store.reports = [];
  const maxMessageRevision = store.messages.reduce(
    (max, message) => Number.isSafeInteger(message.revision) ? Math.max(max, message.revision) : max,
    0
  );
  if (!Number.isSafeInteger(store.messageRevision) || store.messageRevision < maxMessageRevision) {
    store.messageRevision = maxMessageRevision;
  }
  return store;
}

function saveStore(dataFile, store) {
  const directory = path.dirname(dataFile);
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const temporaryFile = dataFile + "." + process.pid + ".tmp";
  fs.writeFileSync(temporaryFile, JSON.stringify(store), { mode: 0o600 });
  fs.renameSync(temporaryFile, dataFile);
}

function sendJson(response, status, value) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(value));
}

async function readJson(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > MAX_REQUEST_BYTES) {
      request.resume();
      throw new HttpError(413, "La requête est trop volumineuse.");
    }
    chunks.push(chunk);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new Error("Objet JSON attendu.");
    }
    return body;
  } catch {
    throw new HttpError(400, "Le corps de la requête doit être un objet JSON valide.");
  }
}

function createId(users) {
  for (let attempt = 0; attempt < 100; attempt++) {
    let suffix = "";
    for (let index = 0; index < 6; index++) {
      suffix += CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)];
    }
    const id = "CH-" + suffix;
    if (!users[id]) return id;
  }
  throw new Error("Impossible de générer un identifiant unique.");
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function describeDevice(request) {
  const ua = String(request.headers["user-agent"] || "").slice(0, 300);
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

function getActiveSessionHash(user) {
  if (user.activeSession && typeof user.activeSession.tokenHash === "string" && /^[0-9a-f]{64}$/.test(user.activeSession.tokenHash)) {
    return user.activeSession.tokenHash;
  }
  if (typeof user.tokenHash === "string" && /^[0-9a-f]{64}$/.test(user.tokenHash)) {
    return user.tokenHash;
  }
  if (Array.isArray(user.sessionHashes) && user.sessionHashes.length) {
    const latest = user.sessionHashes[user.sessionHashes.length - 1];
    if (typeof latest === "string" && /^[0-9a-f]{64}$/.test(latest)) return latest;
  }
  return null;
}

function setSingleSession(user, tokenHash, request, currentTimeMs) {
  delete user.tokenHash;
  delete user.sessionHashes;
  const isoNow = new Date(currentTimeMs).toISOString();
  user.activeSession = {
    tokenHash,
    createdAt: isoNow,
    lastSeenAt: isoNow,
    device: describeDevice(request)
  };
}

function clearActiveSession(user) {
  delete user.activeSession;
  delete user.tokenHash;
  delete user.sessionHashes;
}

function snapshotSessionState(user) {
  return {
    tokenHash: user.tokenHash,
    sessionHashes: Array.isArray(user.sessionHashes) ? [...user.sessionHashes] : undefined,
    activeSession: user.activeSession ? { ...user.activeSession } : undefined
  };
}

function restoreSessionState(user, snapshot) {
  if (snapshot.tokenHash === undefined) delete user.tokenHash;
  else user.tokenHash = snapshot.tokenHash;
  if (snapshot.sessionHashes === undefined) delete user.sessionHashes;
  else user.sessionHashes = snapshot.sessionHashes;
  if (snapshot.activeSession === undefined) delete user.activeSession;
  else user.activeSession = snapshot.activeSession;
}

function validateName(rawName) {
  if (typeof rawName !== "string") {
    throw new HttpError(400, "Indiquez un nom affiché valide.");
  }
  if (/[\u0000-\u001f\u007f]/.test(rawName)) {
    throw new HttpError(400, "Le nom ne peut pas contenir de caractères de contrôle.");
  }
  const name = rawName.trim().replace(/\s+/g, " ");
  if (!name || Array.from(name).length > 24) {
    throw new HttpError(400, "Le nom doit contenir de 1 à 24 caractères.");
  }
  return name;
}

function validatePassword(rawPassword, label = "Le mot de passe") {
  if (typeof rawPassword !== "string" || rawPassword.includes("\u0000")) {
    throw new HttpError(400, label + " est invalide.");
  }
  const length = Array.from(rawPassword).length;
  if (length < MIN_PASSWORD_LENGTH || length > MAX_PASSWORD_LENGTH) {
    throw new HttpError(
      400,
      label + " doit contenir entre " + MIN_PASSWORD_LENGTH + " et " + MAX_PASSWORD_LENGTH + " caractères."
    );
  }
  return rawPassword;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (error, derivedKey) => {
      if (error) reject(error);
      else resolve("scrypt$" + salt + "$" + derivedKey.toString("hex"));
    });
  });
}

function verifyPassword(password, storedHash) {
  if (typeof storedHash !== "string") return Promise.resolve(false);
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return Promise.resolve(false);
  const [, salt, expectedHex] = parts;
  if (!salt || !/^[0-9a-f]+$/.test(expectedHex) || expectedHex.length % 2 !== 0) {
    return Promise.resolve(false);
  }
  const expected = Buffer.from(expectedHex, "hex");
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, expected.length, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey.length === expected.length && crypto.timingSafeEqual(derivedKey, expected));
    });
  });
}

function createRecoveryKey() {
  let raw = "";
  for (let index = 0; index < RECOVERY_KEY_LENGTH; index++) {
    raw += CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)];
  }
  return raw.match(/.{1,4}/g).join("-");
}

function normalizeRecoveryKey(rawKey) {
  if (typeof rawKey !== "string") return "";
  return rawKey.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function hashRecoveryKey(normalizedKey) {
  return crypto.createHash("sha256").update(normalizedKey).digest("hex");
}

function verifyRecoveryKey(rawKey, expectedHex) {
  const normalized = normalizeRecoveryKey(rawKey);
  if (normalized.length !== RECOVERY_KEY_LENGTH || typeof expectedHex !== "string" || !/^[0-9a-f]{64}$/.test(expectedHex)) {
    return false;
  }
  const received = Buffer.from(hashRecoveryKey(normalized), "hex");
  const expected = Buffer.from(expectedHex, "hex");
  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
}

function authenticateSession(request, store, onAuthenticated) {
  const userId = request.headers["x-user-id"];
  const authorization = request.headers.authorization || "";
  const match = /^Bearer ([A-Za-z0-9_-]{40,})$/.exec(authorization);
  const user = typeof userId === "string" ? store.users[userId] : null;
  if (!user || !match) throw new HttpError(401, "Session invalide. Rechargez la page.");

  const expectedHex = getActiveSessionHash(user);
  if (!expectedHex) {
    throw new HttpError(401, "Session invalide. Rechargez la page.");
  }
  const receivedHex = hashToken(match[1]);
  const receivedHash = Buffer.from(receivedHex, "hex");
  const expectedHash = Buffer.from(expectedHex, "hex");
  if (receivedHash.length !== expectedHash.length || !crypto.timingSafeEqual(receivedHash, expectedHash)) {
    throw new HttpError(401, "Session invalide. Rechargez la page.");
  }
  if (typeof onAuthenticated === "function") onAuthenticated(userId, user);
  return { userId, tokenHash: receivedHex };
}

function authenticate(request, store, onAuthenticated) {
  return authenticateSession(request, store, onAuthenticated).userId;
}

function validateReactionEmoji(value) {
  if (typeof value !== "string") return null;
  const emoji = value.trim();
  if (!emoji || Array.from(emoji).length > 8) return null;
  if (!/\p{Extended_Pictographic}|\p{Regional_Indicator}|[0-9#*]\uFE0F?\u20E3/u.test(emoji)) return null;
  return emoji;
}

function validateMessage(type, content) {
  if (typeof content !== "string" || content.length === 0) {
    throw new HttpError(400, "Le message est vide ou invalide.");
  }
  if (type === "text") {
    if (content.length > 2000) throw new HttpError(400, "Le message dépasse 2 000 caractères.");
    return;
  }
  if (type !== "image" && type !== "audio") {
    throw new HttpError(400, "Type de message non pris en charge.");
  }

  const mediaType = type === "image"
    ? "image\\/jpeg"
    : "audio\\/(?:webm|ogg|mp4|mpeg|wav|x-m4a)(?:;codecs=[a-z0-9.,_-]+)?";
  const pattern = new RegExp("^data:" + mediaType + ";base64,([A-Za-z0-9+/]+={0,2})$", "i");
  const match = pattern.exec(content);
  if (!match) throw new HttpError(400, "Fichier image ou audio invalide.");
  const decodedSize = Buffer.from(match[1], "base64").length;
  if (decodedSize === 0 || decodedSize > MAX_ATTACHMENT_BYTES) {
    throw new HttpError(413, "Le fichier ne doit pas dépasser 7 Mo.");
  }
}

function findRelationship(store, firstId, secondId) {
  return store.friendRequests.find((request) =>
    (request.from === firstId && request.to === secondId) ||
    (request.from === secondId && request.to === firstId)
  );
}

function isFriend(store, firstId, secondId) {
  const relationship = findRelationship(store, firstId, secondId);
  return Boolean(relationship && relationship.status === "accepted");
}


function isBlockedEitherWay(store, a, b) {
  return (store.blocks || []).some((entry) => (entry.by === a && entry.target === b) || (entry.by === b && entry.target === a));
}

function isBlockedBy(store, by, target) {
  return (store.blocks || []).some((entry) => entry.by === by && entry.target === target);
}

function publicDisplayName(store, userId, fallback) {
  const name = store.users[userId].name;
  return typeof name === "string" && name ? name : fallback;
}

function normalizeReactions(reactions) {
  if (!reactions || typeof reactions !== "object" || Array.isArray(reactions)) return undefined;
  const normalized = {};
  for (const [emoji, users] of Object.entries(reactions)) {
    if (typeof emoji !== "string" || !emoji || !Array.isArray(users)) continue;
    const uniq = Array.from(new Set(users.filter((id) => typeof id === "string" && /^CH-[A-Z0-9]{6}$/.test(id))));
    if (uniq.length) normalized[emoji] = uniq;
  }
  return Object.keys(normalized).length ? normalized : undefined;
}

function publicMessage(message) {
  const { readBy, revision, ...result } = message;
  const reactions = normalizeReactions(message.reactions);
  if (reactions) result.reactions = reactions;
  else delete result.reactions;
  if (message.readAt) result.readAt = message.readAt;
  else delete result.readAt;
  if (Number.isFinite(message.durationMs) && message.durationMs > 0) result.durationMs = Math.round(message.durationMs);
  else delete result.durationMs;
  if (Array.isArray(message.waveform) && message.waveform.length) result.waveform = message.waveform.slice(0, 64);
  else delete result.waveform;
  return result;
}

function assertMessageActionAllowed(message, now) {
  const createdAt = Date.parse(message.createdAt);
  if (!Number.isFinite(createdAt) || createdAt > now || now - createdAt > MESSAGE_ACTION_WINDOW_MS) {
    throw new HttpError(409, "Le délai de 20 minutes pour modifier ou supprimer ce message est dépassé.");
  }
}

function userIsOnline(presence, userId, now) {
  const lastSeen = presence.get(userId);
  return typeof lastSeen === "number" && now - lastSeen <= PRESENCE_TIMEOUT_MS;
}

function publicFriendRequest(request, userId, store) {
  const peerId = request.from === userId ? request.to : request.from;
  return {
    id: request.id,
    userId: peerId,
    name: publicDisplayName(store, peerId, "Contact " + peerId.slice(-4)),
    status: request.status,
    createdAt: request.createdAt,
    updatedAt: request.updatedAt || null
  };
}

function createServer(options) {
  const dataFile = (options && options.dataFile) || process.env.CHATHOUZ_DATA_FILE || DEFAULT_DATA_FILE;
  const now = options && typeof options.now === "function" ? options.now : Date.now;
  const store = loadStore(dataFile);
  const presence = new Map();
  const sessionLastSeen = new Map();
  const pendingSecurityAlerts = new Map();
  const lastBlockedAttempts = new Map();
  const authFailures = new Map();
  const typing = new Map();

  function touchSession(userId, user) {
    const currentTime = now();
    sessionLastSeen.set(userId, currentTime);
    if (user && user.activeSession) {
      user.activeSession.lastSeenAt = new Date(currentTime).toISOString();
    }
  }

  function requireAuth(request) {
    return authenticate(request, store, touchSession);
  }

  function requireAuthSession(request) {
    return authenticateSession(request, store, touchSession);
  }

  function getSessionLastActiveMs(userId, user) {
    const inMemory = sessionLastSeen.get(userId) || 0;
    const persistedLastSeen = user.activeSession && user.activeSession.lastSeenAt
      ? Date.parse(user.activeSession.lastSeenAt) || 0
      : 0;
    const persistedCreated = user.activeSession && user.activeSession.createdAt
      ? Date.parse(user.activeSession.createdAt) || 0
      : (user.createdAt ? Date.parse(user.createdAt) || 0 : 0);
    return Math.max(inMemory, persistedLastSeen, persistedCreated);
  }

  function assertAuthAllowed(key) {
    const cutoff = now() - AUTH_WINDOW_MS;
    const timestamps = (authFailures.get(key) || []).filter((ts) => ts > cutoff);
    if (timestamps.length) authFailures.set(key, timestamps);
    else authFailures.delete(key);
    if (timestamps.length >= MAX_AUTH_ATTEMPTS) {
      throw new HttpError(429, "Trop de tentatives échouées. Réessayez dans quelques minutes.");
    }
  }

  function recordAuthFailure(key) {
    const cutoff = now() - AUTH_WINDOW_MS;
    const timestamps = (authFailures.get(key) || []).filter((ts) => ts > cutoff);
    timestamps.push(now());
    authFailures.set(key, timestamps);
  }

  return http.createServer(async (request, response) => {
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    response.setHeader("X-Frame-Options", "DENY");
    response.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    response.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    response.setHeader("Permissions-Policy", "camera=(), microphone=(self), geolocation=()");
    response.setHeader("X-Permitted-Cross-Domain-Policies", "none");
    response.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self'; " +
      "base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
    );

    try {
      const url = new URL(request.url, "http://localhost");
      if (request.method === "GET" && STATIC_FILES[url.pathname]) {
        const [file, contentType] = STATIC_FILES[url.pathname];
        response.writeHead(200, {
          "Content-Type": contentType,
          "Cache-Control": url.pathname === "/" || file.endsWith(".html") ? "no-store" : "no-cache"
        });
        response.end(fs.readFileSync(path.join(ROOT, file)));
        return;
      }

      if (request.method === "GET" && url.pathname === "/api/health") {
        sendJson(response, 200, { ok: true });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/presence") {
        const userId = requireAuth(request);
        const body = await readJson(request);
        if (Object.keys(body).length) throw new HttpError(400, "Cette action ne prend pas de paramètres.");
        presence.set(userId, now());
        const securityAlert = pendingSecurityAlerts.get(userId) || null;
        if (securityAlert) pendingSecurityAlerts.delete(userId);
        sendJson(response, 200, {
          ok: true,
          ...(securityAlert ? { securityAlert } : {})
        });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/users") {
        const body = await readJson(request);
        const keys = Object.keys(body);
        const id = createId(store.users);
        const token = crypto.randomBytes(32).toString("base64url");
        const createdTime = now();
        if (keys.length === 0) {
          store.users[id] = {
            createdAt: new Date(createdTime).toISOString(),
            onboardingComplete: false
          };
          setSingleSession(store.users[id], hashToken(token), request, createdTime);
          try {
            saveStore(dataFile, store);
          } catch (error) {
            delete store.users[id];
            throw error;
          }
          sessionLastSeen.set(id, createdTime);
          sendJson(response, 201, { id, token, needsOnboarding: true, hasPassword: false });
          return;
        }
        if (keys.length !== 2 || !Object.hasOwn(body, "name") || !Object.hasOwn(body, "password")) {
          throw new HttpError(400, "Indiquez votre prénom et votre mot de passe.");
        }
        const name = validateName(body.name);
        const password = validatePassword(body.password);
        const passwordHash = await hashPassword(password);
        const recoveryKey = createRecoveryKey();
        const recoveryKeyHash = hashRecoveryKey(normalizeRecoveryKey(recoveryKey));
        store.users[id] = {
          createdAt: new Date(createdTime).toISOString(),
          name,
          onboardingComplete: true,
          passwordHash,
          recoveryKeyHash
        };
        setSingleSession(store.users[id], hashToken(token), request, createdTime);
        try {
          saveStore(dataFile, store);
        } catch (error) {
          delete store.users[id];
          throw error;
        }
        sessionLastSeen.set(id, createdTime);
        sendJson(response, 201, {
          id,
          token,
          name,
          needsOnboarding: false,
          hasPassword: true,
          hasRecoveryKey: true,
          recoveryKey,
          activeDevice: store.users[id].activeSession.device
        });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/auth/login") {
        const body = await readJson(request);
        const keys = Object.keys(body);
        if (keys.length !== 2 || typeof body.id !== "string" || typeof body.password !== "string") {
          throw new HttpError(400, "Indiquez votre identifiant unique et votre mot de passe.");
        }
        const id = body.id.trim().toUpperCase();
        if (!/^CH-[A-Z0-9]{6}$/.test(id) || !body.password.length) {
          throw new HttpError(400, "Indiquez un identifiant unique (CH-XXXXXX) et votre mot de passe.");
        }
        assertAuthAllowed(id);
        const user = store.users[id];
        const valid = user && user.passwordHash ? await verifyPassword(body.password, user.passwordHash) : false;
        if (!valid) {
          recordAuthFailure(id);
          throw new HttpError(401, "Identifiant ou mot de passe incorrect.");
        }

        const currentTime = now();
        const hasExistingSession = Boolean(getActiveSessionHash(user));
        const lastActiveMs = getSessionLastActiveMs(id, user);
        const isSessionLive = hasExistingSession && currentTime - lastActiveMs <= SESSION_LIVE_WINDOW_MS;
        if (isSessionLive) {
          const blockedAttempt = {
            at: new Date(currentTime).toISOString(),
            device: describeDevice(request)
          };
          pendingSecurityAlerts.set(id, blockedAttempt);
          lastBlockedAttempts.set(id, blockedAttempt);
          recordAuthFailure(id);
          const activeDevice = (user.activeSession && user.activeSession.device) || "un autre appareil";
          throw new HttpError(
            409,
            "Connexion bloquée : ce compte est déjà connecté sur " + activeDevice + ". Déconnectez d’abord cette session."
          );
        }

        authFailures.delete(id);
        const previousDevice = user.activeSession ? user.activeSession.device : null;
        const token = crypto.randomBytes(32).toString("base64url");
        const previousSession = snapshotSessionState(user);
        setSingleSession(user, hashToken(token), request, currentTime);
        try {
          saveStore(dataFile, store);
        } catch (error) {
          restoreSessionState(user, previousSession);
          throw error;
        }
        sessionLastSeen.set(id, currentTime);
        presence.delete(id);
        pendingSecurityAlerts.delete(id);
        sendJson(response, 200, {
          id,
          token,
          name: publicDisplayName(store, id, "Mon espace"),
          avatar: user.avatar || null,
          avatarVersion: user.avatarVersion || null,
          needsOnboarding: user.onboardingComplete !== true,
          hasPassword: true,
          hasRecoveryKey: Boolean(user.recoveryKeyHash),
          activeDevice: user.activeSession.device,
          sessionCreatedAt: user.activeSession.createdAt,
          replacedInactiveSession: Boolean(previousDevice)
        });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/auth/recover") {
        const body = await readJson(request);
        const keys = Object.keys(body);
        if (
          keys.length !== 3 ||
          typeof body.id !== "string" ||
          typeof body.recoveryKey !== "string" ||
          typeof body.newPassword !== "string"
        ) {
          throw new HttpError(400, "Indiquez votre identifiant, votre clé de récupération et un nouveau mot de passe.");
        }
        const id = body.id.trim().toUpperCase();
        if (!/^CH-[A-Z0-9]{6}$/.test(id) || normalizeRecoveryKey(body.recoveryKey).length !== RECOVERY_KEY_LENGTH) {
          throw new HttpError(400, "Indiquez un identifiant unique et une clé de récupération valides.");
        }
        const newPassword = validatePassword(body.newPassword, "Le nouveau mot de passe");
        assertAuthAllowed(id);
        const user = store.users[id];
        if (!user || !verifyRecoveryKey(body.recoveryKey, user.recoveryKeyHash)) {
          recordAuthFailure(id);
          throw new HttpError(401, "Identifiant ou clé de récupération invalide.");
        }
        authFailures.delete(id);
        const currentTime = now();
        const passwordHash = await hashPassword(newPassword);
        const recoveryKey = createRecoveryKey();
        const recoveryKeyHash = hashRecoveryKey(normalizeRecoveryKey(recoveryKey));
        const token = crypto.randomBytes(32).toString("base64url");
        const previousSession = snapshotSessionState(user);
        const previousPasswordHash = user.passwordHash;
        const previousRecoveryKeyHash = user.recoveryKeyHash;
        setSingleSession(user, hashToken(token), request, currentTime);
        user.passwordHash = passwordHash;
        user.recoveryKeyHash = recoveryKeyHash;
        try {
          saveStore(dataFile, store);
        } catch (error) {
          restoreSessionState(user, previousSession);
          if (previousPasswordHash === undefined) delete user.passwordHash;
          else user.passwordHash = previousPasswordHash;
          if (previousRecoveryKeyHash === undefined) delete user.recoveryKeyHash;
          else user.recoveryKeyHash = previousRecoveryKeyHash;
          throw error;
        }
        sessionLastSeen.set(id, currentTime);
        presence.delete(id);
        pendingSecurityAlerts.delete(id);
        lastBlockedAttempts.delete(id);
        sendJson(response, 200, {
          id,
          token,
          name: publicDisplayName(store, id, "Mon espace"),
          avatar: user.avatar || null,
          avatarVersion: user.avatarVersion || null,
          needsOnboarding: user.onboardingComplete !== true,
          hasPassword: true,
          hasRecoveryKey: true,
          recoveryKey,
          activeDevice: user.activeSession.device
        });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/auth/logout") {
        const { userId } = requireAuthSession(request);
        const body = await readJson(request);
        if (Object.keys(body).length) throw new HttpError(400, "Cette action ne prend pas de paramètres.");
        const user = store.users[userId];
        const previousSession = snapshotSessionState(user);
        clearActiveSession(user);
        try {
          saveStore(dataFile, store);
        } catch (error) {
          restoreSessionState(user, previousSession);
          throw error;
        }
        presence.delete(userId);
        sessionLastSeen.delete(userId);
        authFailures.delete(userId);
        pendingSecurityAlerts.delete(userId);
        sendJson(response, 200, { ok: true });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/auth/logout-others") {
        const { userId, tokenHash } = requireAuthSession(request);
        const body = await readJson(request);
        if (Object.keys(body).length) throw new HttpError(400, "Cette action ne prend pas de paramètres.");
        const user = store.users[userId];
        const previousSession = snapshotSessionState(user);
        setSingleSession(user, tokenHash, request, now());
        try {
          saveStore(dataFile, store);
        } catch (error) {
          restoreSessionState(user, previousSession);
          throw error;
        }
        sendJson(response, 200, { ok: true });
        return;
      }

      if (request.method === "GET" && url.pathname === "/api/me") {
        const id = requireAuth(request);
        const user = store.users[id];
        sendJson(response, 200, {
          id,
          name: publicDisplayName(store, id, "Mon espace"),
          avatar: user.avatar || null,
          avatarVersion: user.avatarVersion || null,
          needsOnboarding: user.onboardingComplete !== true,
          hasPassword: Boolean(user.passwordHash),
          hasRecoveryKey: Boolean(user.recoveryKeyHash),
          activeDevice: (user.activeSession && user.activeSession.device) || null,
          sessionCreatedAt: (user.activeSession && user.activeSession.createdAt) || user.createdAt || null,
          lastBlockedAttempt: lastBlockedAttempts.get(id) || null
        });
        return;
      }

      if (request.method === "PATCH" && url.pathname === "/api/me") {
        const id = requireAuth(request);
        const body = await readJson(request);
        if (Object.keys(body).length !== 1 || typeof body.name !== "string") {
          throw new HttpError(400, "Indiquez un nom affiché valide.");
        }
        const name = validateName(body.name);
        const user = store.users[id];
        const previousName = user.name;
        const previousOnboardingComplete = user.onboardingComplete;
        user.name = name;
        user.onboardingComplete = true;
        try {
          saveStore(dataFile, store);
        } catch (error) {
          if (previousName === undefined) delete user.name;
          else user.name = previousName;
          if (previousOnboardingComplete === undefined) delete user.onboardingComplete;
          else user.onboardingComplete = previousOnboardingComplete;
          throw error;
        }
        sendJson(response, 200, { id, name, needsOnboarding: false });
        return;
      }

      if ((request.method === "PATCH" || request.method === "POST") && url.pathname === "/api/me/password") {
        const { userId, tokenHash } = requireAuthSession(request);
        const user = store.users[userId];
        const body = await readJson(request);
        const keys = Object.keys(body);
        if (user.passwordHash) {
          if (
            keys.length !== 2 ||
            typeof body.currentPassword !== "string" ||
            typeof body.newPassword !== "string"
          ) {
            throw new HttpError(400, "Indiquez votre mot de passe actuel et le nouveau mot de passe.");
          }
          if (!(await verifyPassword(body.currentPassword, user.passwordHash))) {
            throw new HttpError(401, "Mot de passe actuel incorrect.");
          }
        } else if (
          keys.length !== 1 ||
          !Object.hasOwn(body, "newPassword")
        ) {
          throw new HttpError(400, "Indiquez un nouveau mot de passe.");
        }
        const newPassword = validatePassword(body.newPassword, "Le nouveau mot de passe");
        const newPasswordHash = await hashPassword(newPassword);
        const previousPasswordHash = user.passwordHash;
        const previousRecoveryKeyHash = user.recoveryKeyHash;
        const previousSession = snapshotSessionState(user);

        let generatedRecoveryKey = null;
        if (!user.recoveryKeyHash) {
          generatedRecoveryKey = createRecoveryKey();
          user.recoveryKeyHash = hashRecoveryKey(normalizeRecoveryKey(generatedRecoveryKey));
        }
        user.passwordHash = newPasswordHash;
        if (!user.activeSession) {
          setSingleSession(user, tokenHash, request, now());
        }
        try {
          saveStore(dataFile, store);
        } catch (error) {
          if (previousPasswordHash === undefined) delete user.passwordHash;
          else user.passwordHash = previousPasswordHash;
          if (previousRecoveryKeyHash === undefined) delete user.recoveryKeyHash;
          else user.recoveryKeyHash = previousRecoveryKeyHash;
          restoreSessionState(user, previousSession);
          throw error;
        }
        sendJson(response, 200, {
          hasPassword: true,
          hasRecoveryKey: true,
          ...(generatedRecoveryKey ? { recoveryKey: generatedRecoveryKey } : {})
        });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/me/recovery-key") {
        const userId = requireAuth(request);
        const user = store.users[userId];
        if (!user.passwordHash) {
          throw new HttpError(400, "Définissez d’abord un mot de passe pour votre compte.");
        }
        const body = await readJson(request);
        if (Object.keys(body).length !== 1 || typeof body.password !== "string") {
          throw new HttpError(400, "Confirmez votre mot de passe.");
        }
        if (!(await verifyPassword(body.password, user.passwordHash))) {
          throw new HttpError(401, "Mot de passe incorrect.");
        }
        const recoveryKey = createRecoveryKey();
        const previousRecoveryKeyHash = user.recoveryKeyHash;
        user.recoveryKeyHash = hashRecoveryKey(normalizeRecoveryKey(recoveryKey));
        try {
          saveStore(dataFile, store);
        } catch (error) {
          if (previousRecoveryKeyHash === undefined) delete user.recoveryKeyHash;
          else user.recoveryKeyHash = previousRecoveryKeyHash;
          throw error;
        }
        sendJson(response, 200, { recoveryKey });
        return;
      }

      if (request.method === "PATCH" && url.pathname === "/api/me/avatar") {
        const id = requireAuth(request);
        const body = await readJson(request);
        if (Object.keys(body).length !== 1 || typeof body.avatar !== "string") {
          throw new HttpError(400, "Indiquez une photo de profil valide.");
        }
        validateMessage("image", body.avatar);
        const user = store.users[id];
        const previousAvatar = user.avatar;
        const previousAvatarVersion = user.avatarVersion;
        user.avatar = body.avatar;
        user.avatarVersion = crypto.randomUUID();
        try {
          saveStore(dataFile, store);
        } catch (error) {
          if (previousAvatar === undefined) delete user.avatar;
          else user.avatar = previousAvatar;
          if (previousAvatarVersion === undefined) delete user.avatarVersion;
          else user.avatarVersion = previousAvatarVersion;
          throw error;
        }
        sendJson(response, 200, { avatar: user.avatar, avatarVersion: user.avatarVersion });
        return;
      }

      if (request.method === "GET" && url.pathname.startsWith("/api/users/")) {
        const requesterId = requireAuth(request);
        const id = url.pathname.slice("/api/users/".length);
        if (!/^CH-[A-Z0-9]{6}$/.test(id) || !store.users[id]) {
          throw new HttpError(404, "Aucun compte ne correspond à cet identifiant.");
        }
        const requesterIsFriend = isFriend(store, requesterId, id);
        const user = store.users[id];
        sendJson(response, 200, {
          id,
          name: publicDisplayName(store, id, "Contact " + id.slice(-4)),
          isOnline: requesterIsFriend && userIsOnline(presence, id, now()),
          avatar: requesterIsFriend ? user.avatar || null : null,
          avatarVersion: requesterIsFriend ? user.avatarVersion || null : null
        });
        return;
      }

      if (request.method === "GET" && url.pathname === "/api/friend-requests") {
        const userId = requireAuth(request);
        const unreadCounts = new Map();
        for (const message of store.messages) {
          if (
            !message.deletedAt &&
            message.to === userId &&
            (!Array.isArray(message.readBy) || !message.readBy.includes(userId))
          ) {
            unreadCounts.set(message.from, (unreadCounts.get(message.from) || 0) + 1);
          }
        }
        const incoming = store.friendRequests
          .filter((friendRequest) =>
            friendRequest.to === userId &&
            (friendRequest.status === "pending" || friendRequest.status === "rejected")
          )
          .map((friendRequest) => publicFriendRequest(friendRequest, userId, store));
        const outgoing = store.friendRequests
          .filter((friendRequest) =>
            friendRequest.from === userId &&
            (friendRequest.status === "pending" || friendRequest.status === "rejected")
          )
          .map((friendRequest) => publicFriendRequest(friendRequest, userId, store));
        const friends = store.friendRequests
          .filter((friendRequest) =>
            friendRequest.status === "accepted" &&
            (friendRequest.from === userId || friendRequest.to === userId)
          )
          .map((friendRequest) => {
            const friendId = friendRequest.from === userId ? friendRequest.to : friendRequest.from;
            return {
              id: friendId,
              name: publicDisplayName(store, friendId, "Contact " + friendId.slice(-4)),
              unreadCount: unreadCounts.get(friendId) || 0,
              isOnline: userIsOnline(presence, friendId, now()),
              avatarVersion: store.users[friendId].avatarVersion || null
            };
          });
        const relatedUserIds = new Set();
        const requesterFriendIds = new Set();
        const acceptedRelationships = store.friendRequests.filter((friendRequest) => friendRequest.status === "accepted");
        for (const friendRequest of store.friendRequests) {
          if (friendRequest.from === userId) relatedUserIds.add(friendRequest.to);
          else if (friendRequest.to === userId) relatedUserIds.add(friendRequest.from);
        }
        for (const friendRequest of acceptedRelationships) {
          if (friendRequest.from === userId) requesterFriendIds.add(friendRequest.to);
          else if (friendRequest.to === userId) requesterFriendIds.add(friendRequest.from);
        }
        const suggestions = Object.entries(store.users)
          .filter(([suggestedId, user]) =>
            suggestedId !== userId &&
            !relatedUserIds.has(suggestedId) &&
            user.onboardingComplete === true &&
            typeof user.name === "string" &&
            user.name.trim().length > 0
          )
          .map(([suggestedId, user]) => {
            const mutualFriends = acceptedRelationships.filter((friendRequest) => {
              const isSuggestedUser = friendRequest.from === suggestedId || friendRequest.to === suggestedId;
              const mutualFriendId = friendRequest.from === suggestedId ? friendRequest.to : friendRequest.from;
              return isSuggestedUser && requesterFriendIds.has(mutualFriendId);
            }).length;
            return {
              id: suggestedId,
              name: user.name,
              mutualFriends,
              createdAt: user.createdAt || ""
            };
          })
          .sort((left, right) =>
            right.mutualFriends - left.mutualFriends ||
            right.createdAt.localeCompare(left.createdAt) ||
            left.id.localeCompare(right.id)
          )
          .map(({ id: suggestedId, name, mutualFriends }) => ({
            id: suggestedId,
            name,
            mutualFriends
          }));
        sendJson(response, 200, { incoming, outgoing, friends, suggestions });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/friend-requests") {
        const senderId = requireAuth(request);
        const body = await readJson(request);
        if (typeof body.to !== "string" || !/^CH-[A-Z0-9]{6}$/.test(body.to) || !store.users[body.to]) {
          throw new HttpError(404, "Aucun compte ne correspond à cet identifiant.");
        }
        if (body.to === senderId) throw new HttpError(400, "Vous ne pouvez pas vous ajouter vous-même.");

        const existing = findRelationship(store, senderId, body.to);
        if (existing) {
          if (existing.status === "rejected") {
            throw new HttpError(403, "Cette demande a été refusée. Vous ne pouvez pas en envoyer une autre.");
          }
          if (existing.status === "accepted") throw new HttpError(409, "Vous êtes déjà amis.");
          if (existing.from === senderId) throw new HttpError(409, "Une demande est déjà en attente.");
          throw new HttpError(409, "Cette personne vous a déjà envoyé une demande.");
        }

        const friendRequest = {
          id: crypto.randomUUID(),
          from: senderId,
          to: body.to,
          status: "pending",
          createdAt: new Date().toISOString()
        };
        store.friendRequests.push(friendRequest);
        try {
          saveStore(dataFile, store);
        } catch (error) {
          store.friendRequests.pop();
          throw error;
        }
        sendJson(response, 201, { request: publicFriendRequest(friendRequest, senderId, store) });
        return;
      }

      const cancelFriendRequest = /^\/api\/friend-requests\/([0-9a-f-]{36})$/.exec(url.pathname);
      if (request.method === "DELETE" && cancelFriendRequest) {
        const userId = requireAuth(request);
        const index = store.friendRequests.findIndex((entry) => entry.id === cancelFriendRequest[1]);
        const friendRequest = index >= 0 ? store.friendRequests[index] : null;
        if (!friendRequest || friendRequest.from !== userId) {
          throw new HttpError(404, "Cette demande d’amitié est introuvable.");
        }
        if (friendRequest.status === "accepted") {
          throw new HttpError(409, "Cette demande a déjà été approuvée.");
        }
        if (friendRequest.status !== "pending") {
          throw new HttpError(409, "Cette demande a déjà reçu une réponse.");
        }
        store.friendRequests.splice(index, 1);
        try {
          saveStore(dataFile, store);
        } catch (error) {
          store.friendRequests.splice(index, 0, friendRequest);
          throw error;
        }
        sendJson(response, 200, { ok: true });
        return;
      }

      const friendRequestAction = /^\/api\/friend-requests\/([0-9a-f-]{36})\/(accept|reject)$/.exec(url.pathname);
      if (request.method === "POST" && friendRequestAction) {
        const userId = requireAuth(request);
        const body = await readJson(request);
        if (Object.keys(body).length) throw new HttpError(400, "Cette action ne prend pas de paramètres.");
        const friendRequest = store.friendRequests.find((entry) => entry.id === friendRequestAction[1]);
        if (!friendRequest || friendRequest.to !== userId) {
          throw new HttpError(404, "Cette demande d’amitié est introuvable.");
        }
        const decision = friendRequestAction[2] === "accept" ? "accepted" : "rejected";
        if (friendRequest.status === decision) {
          sendJson(response, 200, { status: decision });
          return;
        }
        if (friendRequest.status === "accepted") {
          throw new HttpError(409, "Cette demande a déjà été approuvée.");
        }
        if (friendRequest.status !== "pending" && friendRequest.status !== "rejected") {
          throw new HttpError(409, "Cette demande ne peut plus être modifiée.");
        }
        const previousStatus = friendRequest.status;
        const previousUpdatedAt = friendRequest.updatedAt;
        friendRequest.status = decision;
        friendRequest.updatedAt = new Date().toISOString();
        try {
          saveStore(dataFile, store);
        } catch (error) {
          friendRequest.status = previousStatus;
          if (previousUpdatedAt === undefined) delete friendRequest.updatedAt;
          else friendRequest.updatedAt = previousUpdatedAt;
          throw error;
        }
        sendJson(response, 200, { status: decision });
        return;
      }


      if (request.method === "GET" && url.pathname === "/api/blocks") {
        const userId = requireAuth(request);
        const blocks = (store.blocks || [])
          .filter((entry) => entry.by === userId)
          .map((entry) => ({ id: entry.target, name: publicDisplayName(store, entry.target, "Contact " + entry.target.slice(-4)), createdAt: entry.createdAt || null }));
        sendJson(response, 200, { blocks });
        return;
      }
      if (request.method === "POST" && url.pathname === "/api/blocks") {
        const userId = requireAuth(request);
        const body = await readJson(request);
        const target = typeof body.userId === "string" ? body.userId : "";
        if (!/^CH-[A-Z0-9]{6}$/.test(target) || !store.users[target]) throw new HttpError(404, "Utilisateur introuvable.");
        if (target === userId) throw new HttpError(400, "Action invalide.");
        if (!isBlockedBy(store, userId, target)) {
          store.blocks.push({ by: userId, target, createdAt: new Date(now()).toISOString() });
        }
        // remove friendship/requests both ways
        store.friendRequests = store.friendRequests.filter((fr) => !((fr.from === userId && fr.to === target) || (fr.from === target && fr.to === userId)));
        saveStore(dataFile, store);
        sendJson(response, 200, { ok: true });
        return;
      }

      const unblockMatch = /^\/api\/blocks\/(CH-[A-Z0-9]{6})$/.exec(url.pathname);
      if (request.method === "DELETE" && unblockMatch) {
        const userId = requireAuth(request);
        const target = unblockMatch[1];
        const before = store.blocks.length;
        store.blocks = store.blocks.filter((entry) => !(entry.by === userId && entry.target === target));
        const unblocked = store.blocks.length !== before;
        if (unblocked) {
          // Après un déblocage, recréer une demande d'ami pour rendre le contact visible des deux côtés.
          if (store.users[target] && !findRelationship(store, userId, target) && !isBlockedEitherWay(store, userId, target)) {
            store.friendRequests.push({
              id: crypto.randomUUID(),
              from: userId,
              to: target,
              status: "pending",
              createdAt: new Date(now()).toISOString(),
              updatedAt: new Date(now()).toISOString()
            });
          }
          saveStore(dataFile, store);
        }
        sendJson(response, 200, { ok: true, unblocked });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/reports") {
        const userId = requireAuth(request);
        const body = await readJson(request);
        const target = typeof body.userId === "string" ? body.userId : "";
        const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";
        if (!/^CH-[A-Z0-9]{6}$/.test(target) || !store.users[target]) throw new HttpError(404, "Utilisateur introuvable.");
        if (!reason) throw new HttpError(400, "Le motif est requis.");
        store.reports.push({ id: crypto.randomUUID(), from: userId, target, reason, createdAt: new Date(now()).toISOString() });
        saveStore(dataFile, store);
        sendJson(response, 201, { ok: true });
        return;
      }

      const removeFriendMatch = /^\/api\/friends\/(CH-[A-Z0-9]{6})$/.exec(url.pathname);
      if (request.method === "DELETE" && removeFriendMatch) {
        const userId = requireAuth(request);
        const target = removeFriendMatch[1];
        const before = store.friendRequests.length;
        store.friendRequests = store.friendRequests.filter((fr) => !(
          ((fr.from === userId && fr.to === target) || (fr.from === target && fr.to === userId)) && fr.status === "accepted"
        ));
        if (store.friendRequests.length === before) throw new HttpError(404, "Ami introuvable.");
        saveStore(dataFile, store);
        sendJson(response, 200, { ok: true });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/messages") {
        const senderId = requireAuth(request);
        const body = await readJson(request);
        if (typeof body.to !== "string" || !/^CH-[A-Z0-9]{6}$/.test(body.to) || !store.users[body.to]) {
          throw new HttpError(404, "Le destinataire est introuvable.");
        }
        if (body.to === senderId) throw new HttpError(400, "Vous ne pouvez pas vous envoyer un message.");
        if (isBlockedEitherWay(store, senderId, body.to)) {
          throw new HttpError(403, "Vous ne pouvez pas communiquer avec cet utilisateur.");
        }
        if (!isFriend(store, senderId, body.to)) {
          throw new HttpError(403, "La demande d'amiti? doit ?tre accept?e avant de communiquer.");
        }
        validateMessage(body.type, body.content);

        const message = {
          id: crypto.randomUUID(),
          from: senderId,
          to: body.to,
          type: body.type,
          content: body.content,
          readBy: [],
          createdAt: new Date(now()).toISOString(),
          revision: store.messageRevision + 1
        };
        if (body.type === "audio") {
          const durationMs = Number(body.durationMs);
          if (Number.isFinite(durationMs) && durationMs > 0) message.durationMs = Math.min(120000, Math.round(durationMs));
          if (Array.isArray(body.waveform)) {
            const waveform = body.waveform
              .filter((v) => Number.isFinite(Number(v)))
              .slice(0, 64)
              .map((v) => Math.max(0, Math.min(1, Math.round(Number(v) * 100) / 100)));
            if (waveform.length) message.waveform = waveform;
          }
        }
        const previousRevision = store.messageRevision;
        store.messageRevision = message.revision;
        store.messages.push(message);
        try {
          saveStore(dataFile, store);
        } catch (error) {
          store.messages.pop();
          store.messageRevision = previousRevision;
          throw error;
        }
        sendJson(response, 201, { message: publicMessage(message) });
        return;
      }

      const messageAction = /^\/api\/messages\/([0-9a-f-]{36})$/.exec(url.pathname);
      if (messageAction && (request.method === "PATCH" || request.method === "DELETE")) {
        const userId = requireAuth(request);
        const message = store.messages.find((entry) => entry.id === messageAction[1]);
        if (!message || message.from !== userId || message.deletedAt) {
          throw new HttpError(404, "Ce message est introuvable.");
        }
        if (!isFriend(store, message.from, message.to)) {
          throw new HttpError(403, "Vous devez être amis pour modifier cette conversation.");
        }

        if (request.method === "PATCH") {
          const body = await readJson(request);
          if (Object.keys(body).length !== 1 || typeof body.content !== "string") {
            throw new HttpError(400, "Indiquez le nouveau texte du message.");
          }
          if (message.type !== "text") {
            throw new HttpError(400, "Seuls les messages texte peuvent être modifiés.");
          }
          validateMessage("text", body.content);
          const actionTime = now();
          assertMessageActionAllowed(message, actionTime);
          const previousRevision = store.messageRevision;
          const revision = previousRevision + 1;
          const updatedAt = new Date(actionTime).toISOString();
          const previousContent = message.content;
          const previousUpdatedAt = message.updatedAt;
          const previousMessageRevision = message.revision;
          message.content = body.content;
          message.updatedAt = updatedAt;
          message.revision = revision;
          store.messageRevision = revision;
          try {
            saveStore(dataFile, store);
          } catch (error) {
            message.content = previousContent;
            if (previousUpdatedAt === undefined) delete message.updatedAt;
            else message.updatedAt = previousUpdatedAt;
            if (previousMessageRevision === undefined) delete message.revision;
            else message.revision = previousMessageRevision;
            store.messageRevision = previousRevision;
            throw error;
          }
          sendJson(response, 200, { message: publicMessage(message) });
          return;
        }

        const actionTime = now();
        assertMessageActionAllowed(message, actionTime);
        const previousRevision = store.messageRevision;
        const revision = previousRevision + 1;
        const updatedAt = new Date(actionTime).toISOString();
        const previousContent = message.content;
        const previousType = message.type;
        const previousDeletedAt = message.deletedAt;
        const previousUpdatedAt = message.updatedAt;
        const previousMessageRevision = message.revision;
        message.type = "deleted";
        message.content = "";
        message.deletedAt = updatedAt;
        message.updatedAt = updatedAt;
        message.revision = revision;
        store.messageRevision = revision;
        try {
          saveStore(dataFile, store);
        } catch (error) {
          message.type = previousType;
          message.content = previousContent;
          if (previousDeletedAt === undefined) delete message.deletedAt;
          else message.deletedAt = previousDeletedAt;
          if (previousUpdatedAt === undefined) delete message.updatedAt;
          else message.updatedAt = previousUpdatedAt;
          if (previousMessageRevision === undefined) delete message.revision;
          else message.revision = previousMessageRevision;
          store.messageRevision = previousRevision;
          throw error;
        }
        sendJson(response, 200, { id: message.id, deleted: true });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/typing") {
        const userId = requireAuth(request);
        const body = await readJson(request);
        const contactId = typeof body.to === "string" ? body.to : "";
        if (!/^CH-[A-Z0-9]{6}$/.test(contactId) || !store.users[contactId]) {
          throw new HttpError(404, "Le contact est introuvable.");
        }
        if (isBlockedEitherWay(store, userId, contactId) || !isFriend(store, userId, contactId)) {
          throw new HttpError(403, "Vous devez ?tre amis pour cette conversation.");
        }
        const isTyping = body.typing === true;
        const key = userId + "->" + contactId;
        if (isTyping) typing.set(key, now());
        else typing.delete(key);
        sendJson(response, 200, { ok: true });
        return;
      }

      if (request.method === "GET" && url.pathname === "/api/typing") {
        const userId = requireAuth(request);
        const contactId = url.searchParams.get("with");
        if (!contactId || !/^CH-[A-Z0-9]{6}$/.test(contactId) || !store.users[contactId]) {
          throw new HttpError(404, "Le contact est introuvable.");
        }
        if (isBlockedEitherWay(store, userId, contactId) || !isFriend(store, userId, contactId)) {
          throw new HttpError(403, "Vous devez ?tre amis pour cette conversation.");
        }
        const key = contactId + "->" + userId;
        const ts = typing.get(key) || 0;
        const active = ts && (now() - ts) <= 4000;
        if (!active) typing.delete(key);
        sendJson(response, 200, { typing: Boolean(active) });
        return;
      }

      const reactionAction = /^\/api\/messages\/([0-9a-f-]{36})\/reactions$/.exec(url.pathname);
      if (request.method === "POST" && reactionAction) {
        const userId = requireAuth(request);
        const body = await readJson(request);
        const message = store.messages.find((entry) => entry.id === reactionAction[1]);
        if (!message || message.deletedAt) throw new HttpError(404, "Ce message est introuvable.");
        const inConversation = message.from === userId || message.to === userId;
        if (!inConversation) throw new HttpError(404, "Ce message est introuvable.");
        if (!isFriend(store, message.from, message.to)) {
          throw new HttpError(403, "Vous devez ?tre amis pour cette conversation.");
        }
        const emoji = validateReactionEmoji(body.emoji);
        if (!emoji) throw new HttpError(400, "Emoji invalide.");
        const reactions = normalizeReactions(message.reactions) || {};
        const users = Array.isArray(reactions[emoji]) ? [...reactions[emoji]] : [];
        const idxUser = users.indexOf(userId);
        if (idxUser >= 0) users.splice(idxUser, 1); else users.push(userId);
        if (users.length) reactions[emoji] = users; else delete reactions[emoji];
        const previousReactions = message.reactions;
        const previousRevision = message.revision;
        const previousStoreRevision = store.messageRevision;
        message.reactions = Object.keys(reactions).length ? reactions : undefined;
        if (!message.reactions) delete message.reactions;
        message.revision = store.messageRevision + 1;
        store.messageRevision = message.revision;
        try {
          saveStore(dataFile, store);
        } catch (error) {
          if (previousReactions === undefined) delete message.reactions; else message.reactions = previousReactions;
          if (previousRevision === undefined) delete message.revision; else message.revision = previousRevision;
          store.messageRevision = previousStoreRevision;
          throw error;
        }
        sendJson(response, 200, { message: publicMessage(message) });
        return;
      }

      if (request.method === "GET" && url.pathname === "/api/messages") {
        const userId = requireAuth(request);
        const contactId = url.searchParams.get("with");
        if (!contactId || !store.users[contactId]) {
          throw new HttpError(404, "Le contact est introuvable.");
        }
        if (!isFriend(store, userId, contactId)) {
          throw new HttpError(403, "Vous devez être amis pour consulter cette conversation.");
        }
        const afterRevisionParameter = url.searchParams.get("afterRevision");
        let afterRevision = null;
        if (afterRevisionParameter !== null) {
          if (!/^\d+$/.test(afterRevisionParameter) || !Number.isSafeInteger(Number(afterRevisionParameter))) {
            throw new HttpError(400, "Curseur de synchronisation invalide.");
          }
          afterRevision = Number(afterRevisionParameter);
        }
        const after = url.searchParams.get("after");
        let afterTime = null;
        if (afterRevision === null && after !== null) {
          afterTime = Date.parse(after);
          if (!Number.isFinite(afterTime)) throw new HttpError(400, "Date de synchronisation invalide.");
        }
        const conversationMessages = store.messages.filter((message) => {
          const inConversation =
            (message.from === userId && message.to === contactId) ||
            (message.from === contactId && message.to === userId);
          return inConversation;
        });
        const unreadMessages = conversationMessages.filter((message) =>
          !message.deletedAt &&
          message.to === userId &&
          (!Array.isArray(message.readBy) || !message.readBy.includes(userId))
        );
        if (unreadMessages.length) {
          const previousReadBy = unreadMessages.map((message) => message.readBy);
          const previousReadAt = unreadMessages.map((message) => message.readAt);
          const previousRevision = unreadMessages.map((message) => message.revision);
          const previousStoreRevision = store.messageRevision;
          const readAt = new Date(now()).toISOString();
          for (const message of unreadMessages) {
            message.readBy = Array.isArray(message.readBy) ? [...message.readBy, userId] : [userId];
            if (!message.readAt) message.readAt = readAt;
            store.messageRevision += 1;
            message.revision = store.messageRevision;
          }
          try {
            saveStore(dataFile, store);
          } catch (error) {
            unreadMessages.forEach((message, index) => {
              if (previousReadBy[index] === undefined) delete message.readBy;
              else message.readBy = previousReadBy[index];
              if (previousReadAt[index] === undefined) delete message.readAt;
              else message.readAt = previousReadAt[index];
              if (previousRevision[index] === undefined) delete message.revision;
              else message.revision = previousRevision[index];
            });
            store.messageRevision = previousStoreRevision;
            throw error;
          }
        }
        let messages;
        if (afterRevision !== null) {
          messages = conversationMessages
            .filter((message) => Number.isSafeInteger(message.revision) && message.revision > afterRevision)
            .map((message) => message.deletedAt
              ? { id: message.id, deleted: true }
              : publicMessage(message)
            );
        } else if (afterTime !== null) {
          messages = conversationMessages
            .filter((message) => Date.parse(message.updatedAt || message.createdAt) >= afterTime)
            .map((message) => message.deletedAt
              ? { id: message.id, deleted: true }
              : publicMessage(message)
            );
        } else {
          messages = conversationMessages
            .filter((message) => !message.deletedAt)
            .map(publicMessage);
        }
        sendJson(response, 200, { messages, cursor: store.messageRevision });
        return;
      }

      sendJson(response, 404, { error: "Ressource introuvable." });
    } catch (error) {
      if (error instanceof HttpError) {
        sendJson(response, error.status, { error: error.message });
        return;
      }
      console.error("Erreur du serveur Chathouz :", error);
      if (!response.headersSent) sendJson(response, 500, { error: "Erreur interne du serveur." });
      else response.destroy();
    }
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3001);
  const host = process.env.HOST || "0.0.0.0";
  const server = createServer();
  server.listen(port, host, () => {
    console.log("Chathouz est disponible sur http://127.0.0.1:" + port);
  });
}

module.exports = { createServer };
