import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 && index + 1 < args.length ? args[index + 1] : fallback;
};

const STORE_PATH = path.resolve(option("--store", "data/store.json"));
const OUT_DIR = path.resolve(option("--out", ".import"));
const WRANGLER_ENV = option("--env", null);
const apply = flag("--apply") || flag("--upload-remote");
const remote = flag("--remote") || flag("--upload-remote");
const emitOnly = !apply;

const IMAGE_EXTENSIONS = { jpeg: "jpg", jpg: "jpg", png: "png", webp: "webp" };
const AUDIO_EXTENSIONS = { webm: "webm", ogg: "ogg", mp4: "m4a", mpeg: "mp3", wav: "wav", "x-m4a": "m4a" };
const CONTENT_TYPES = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  webm: "audio/webm",
  ogg: "audio/ogg",
  m4a: "audio/mp4",
  mp3: "audio/mpeg",
  wav: "audio/wav"
};

function quote(value) {
  if (value === null || value === undefined) return "NULL";
  return "'" + String(value).replace(/'/g, "''") + "'";
}

function number(value, fallback = "NULL") {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? String(Math.trunc(parsed)) : fallback;
}

function parseDataUri(content, kind) {
  if (typeof content !== "string") return null;
  const pattern = kind === "image"
    ? /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/i
    : /^data:audio\/(webm|ogg|mp4|mpeg|wav|x-m4a)(?:;codecs=[a-z0-9.,_-]+)?;base64,([A-Za-z0-9+/]+={0,2})$/i;
  const match = pattern.exec(content);
  if (!match) return null;
  const subtype = match[1].toLowerCase();
  const extension = kind === "image" ? IMAGE_EXTENSIONS[subtype] : AUDIO_EXTENSIONS[subtype];
  if (!extension) return null;
  return {
    buffer: Buffer.from(match[2], "base64"),
    extension,
    contentType: CONTENT_TYPES[extension] || (kind === "image" ? "image/jpeg" : "audio/webm")
  };
}

function firstString(...values) {
  for (const value of values) if (typeof value === "string" && value) return value;
  return null;
}

function normalizeReactions(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const normalized = {};
  for (const [emoji, users] of Object.entries(value)) {
    if (typeof emoji !== "string" || !emoji || !Array.isArray(users)) continue;
    const unique = Array.from(new Set(users.filter((id) => typeof id === "string" && /^CH-[A-Z0-9]{6}$/.test(id))));
    if (unique.length) normalized[emoji] = unique;
  }
  return Object.keys(normalized).length ? normalized : null;
}

function pairKey(first, second) {
  return first < second ? first + "\0" + second : second + "\0" + first;
}

async function main() {
  const raw = await readFile(STORE_PATH, "utf8");
  const store = JSON.parse(raw);
  const users = store.users || {};
  const legacyMessages = Array.isArray(store.messages) ? store.messages : [];
  const legacyFriends = Array.isArray(store.friendRequests) ? store.friendRequests : [];
  const legacyBlocks = Array.isArray(store.blocks) ? store.blocks : [];
  const legacyReports = Array.isArray(store.reports) ? store.reports : [];

  await mkdir(path.join(OUT_DIR, "media"), { recursive: true });
  const statements = [];
  const mediaFiles = [];
  const warnings = [];
  const report = {
    source: STORE_PATH,
    users: 0,
    legacyPasswords: 0,
    sessions: 0,
    messages: 0,
    friends: 0,
    blocks: 0,
    reports: 0,
    media: 0,
    maxRevision: 0
  };

  statements.push("PRAGMA foreign_keys = OFF;");

  for (const [id, user] of Object.entries(users)) {
    if (!/^CH-[A-Z0-9]{6}$/.test(id)) {
      warnings.push("Utilisateur ignoré (identifiant invalide) : " + id);
      continue;
    }
    let avatarKey = null;
    let avatarVersion = user.avatarVersion || null;
    const avatar = parseDataUri(user.avatar, "image");
    if (avatar && avatar.buffer.length) {
      avatarVersion = avatarVersion || randomUUID();
      avatarKey = "avatars/" + id + "/" + avatarVersion + "." + avatar.extension;
      mediaFiles.push({ key: avatarKey, ...avatar });
      report.media += 1;
    } else if (typeof user.avatar === "string" && user.avatar) {
      warnings.push("Avatar non importé pour " + id + " (format non reconnu).");
    }
    const onboarding = user.onboardingComplete === true || Boolean(user.name && String(user.name).trim());
    const blocked = user.lastBlockedAttempt || user.lastBlocked || null;
    const legacyPassword = typeof user.passwordHash === "string" && user.passwordHash.startsWith("scrypt$");
    if (legacyPassword) {
      report.legacyPasswords += 1;
      warnings.push("Mot de passe legacy désactivé pour " + id + " (clé de récupération requise).");
    }
    statements.push(
      "INSERT OR REPLACE INTO users (id, created_at, name, onboarding_complete, password_hash, recovery_key_hash, " +
      "avatar_key, avatar_version, last_blocked_at, last_blocked_device, pending_alert_at, pending_alert_device) VALUES (" +
      [
        quote(id),
        quote(user.createdAt || new Date().toISOString()),
        quote(typeof user.name === "string" && user.name.trim() ? user.name.trim() : null),
        onboarding ? "1" : "0",
        quote(legacyPassword ? null : user.passwordHash || null),
        quote(user.recoveryKeyHash || null),
        quote(avatarKey),
        quote(avatarVersion),
        quote(blocked && blocked.at ? blocked.at : null),
        quote(blocked && blocked.device ? blocked.device : null),
        quote(user.pendingSecurityAlert && user.pendingSecurityAlert.at ? user.pendingSecurityAlert.at : null),
        quote(user.pendingSecurityAlert && user.pendingSecurityAlert.device ? user.pendingSecurityAlert.device : null)
      ].join(", ") + ");"
    );
    report.users += 1;

    const active = user.activeSession && typeof user.activeSession === "object" ? user.activeSession : null;
    const tokenHash = firstString(
      active && active.tokenHash,
      user.tokenHash,
      Array.isArray(user.sessionHashes) ? user.sessionHashes[user.sessionHashes.length - 1] : null
    );
    if (tokenHash && /^[0-9a-f]{64}$/.test(tokenHash)) {
      statements.push(
        "INSERT OR REPLACE INTO sessions (user_id, token_hash, created_at, last_seen_at, device) VALUES (" +
        [
          quote(id),
          quote(tokenHash),
          quote(active && active.createdAt ? active.createdAt : user.createdAt || new Date().toISOString()),
          quote(active && active.lastSeenAt ? active.lastSeenAt : user.createdAt || new Date().toISOString()),
          quote(active && active.device ? active.device : null)
        ].join(", ") + ");"
      );
      report.sessions += 1;
    }
  }

  const sortedMessages = [...legacyMessages].sort((left, right) =>
    String(left.createdAt || "").localeCompare(String(right.createdAt || "")) ||
    String(left.id || "").localeCompare(String(right.id || ""))
  );
  let maxRevision = legacyMessages.reduce(
    (max, message) => Number.isSafeInteger(message.revision) && message.revision > max ? message.revision : max,
    0
  );
  for (const message of sortedMessages) {
    if (!message || typeof message.id !== "string") {
      warnings.push("Message ignoré (identifiant manquant).");
      continue;
    }
    if (!users[message.from] || !users[message.to]) {
      warnings.push("Message ignoré (participant inconnu) : " + message.id);
      continue;
    }
    let revision = Number.isSafeInteger(message.revision) && message.revision > 0 ? message.revision : null;
    if (revision === null) {
      maxRevision += 1;
      revision = maxRevision;
    } else if (revision > maxRevision) {
      maxRevision = revision;
    }

    let type = typeof message.type === "string" ? message.type : "text";
    let content = typeof message.content === "string" ? message.content : "";
    let mediaKey = null;
    if (type === "image" || type === "audio") {
      const media = parseDataUri(content, type);
      if (media && media.buffer.length) {
        mediaKey = "messages/" + message.id + "." + media.extension;
        content = "";
        mediaFiles.push({ key: mediaKey, ...media });
        report.media += 1;
      } else if (content.startsWith("data:")) {
        warnings.push("Média illisible, message conservé sans fichier : " + message.id);
        type = "deleted";
        content = "";
      }
    }

    const deletedAt = message.deletedAt || (type === "deleted" ? message.updatedAt || message.createdAt : null);
    if (deletedAt) {
      type = "deleted";
      content = "";
      mediaKey = null;
    }
    const readBy = Array.isArray(message.readBy) ? message.readBy.filter((id) => typeof id === "string") : [];
    const readAt = message.readAt || (readBy.length ? message.updatedAt || message.createdAt : null);
    const reactions = normalizeReactions(message.reactions);

    statements.push(
      "INSERT OR REPLACE INTO messages (id, from_user, to_user, type, content, media_key, duration_ms, waveform, " +
      "reactions, created_at, updated_at, deleted_at, read_at, revision) VALUES (" +
      [
        quote(message.id),
        quote(message.from),
        quote(message.to),
        quote(type),
        quote(content),
        quote(mediaKey),
        number(message.durationMs),
        quote(Array.isArray(message.waveform) ? JSON.stringify(message.waveform.slice(0, 64)) : null),
        quote(reactions ? JSON.stringify(reactions) : null),
        quote(message.createdAt || new Date().toISOString()),
        quote(message.updatedAt || null),
        quote(deletedAt || null),
        quote(readAt || null),
        String(revision)
      ].join(", ") + ");"
    );
    report.messages += 1;
  }
  report.maxRevision = maxRevision;

  const pairMap = new Map();
  for (const request of legacyFriends) {
    if (!request || !users[request.from] || !users[request.to] || request.from === request.to) {
      warnings.push("Demande d'amitié ignorée (participants invalides).");
      continue;
    }
    const key = pairKey(request.from, request.to);
    const stamp = request.updatedAt || request.createdAt || "";
    const existing = pairMap.get(key);
    if (!existing || stamp >= (existing.updatedAt || existing.createdAt || "")) {
      pairMap.set(key, request);
    }
  }
  for (const request of pairMap.values()) {
    const pair = request.from < request.to
      ? { low: request.from, high: request.to }
      : { low: request.to, high: request.from };
    const status = ["pending", "accepted", "rejected"].includes(request.status) ? request.status : "pending";
    statements.push(
      "INSERT OR REPLACE INTO friend_requests (id, from_user, to_user, pair_low, pair_high, status, created_at, updated_at) VALUES (" +
      [
        quote(request.id || randomUUID()),
        quote(request.from),
        quote(request.to),
        quote(pair.low),
        quote(pair.high),
        quote(status),
        quote(request.createdAt || new Date().toISOString()),
        quote(request.updatedAt || null)
      ].join(", ") + ");"
    );
    report.friends += 1;
  }

  for (const block of legacyBlocks) {
    const byUser = firstString(block && (block.byUser || block.by || block.from));
    const target = firstString(block && block.target);
    if (!byUser || !target || !users[byUser] || !users[target]) {
      warnings.push("Blocage ignoré (participants invalides).");
      continue;
    }
    statements.push(
      "INSERT OR REPLACE INTO blocks (by_user, target, created_at) VALUES (" +
      [quote(byUser), quote(target), quote(block.createdAt || new Date().toISOString())].join(", ") + ");"
    );
    report.blocks += 1;
  }

  for (const entry of legacyReports) {
    const fromUser = firstString(entry && (entry.fromUser || entry.from || entry.by));
    if (!fromUser || !users[fromUser] || !entry.target || typeof entry.reason !== "string") {
      warnings.push("Signalement ignoré (données invalides).");
      continue;
    }
    statements.push(
      "INSERT OR REPLACE INTO reports (id, from_user, target, reason, created_at) VALUES (" +
      [
        quote(entry.id || randomUUID()),
        quote(fromUser),
        quote(entry.target),
        quote(entry.reason.slice(0, 500)),
        quote(entry.createdAt || new Date().toISOString())
      ].join(", ") + ");"
    );
    report.reports += 1;
  }

  statements.push(
    "INSERT INTO meta (key, value) VALUES ('message_revision', " + maxRevision + ") " +
    "ON CONFLICT(key) DO UPDATE SET value = MAX(meta.value, excluded.value);"
  );

  const sql = statements.join("\n") + "\n";
  await writeFile(path.join(OUT_DIR, "import.sql"), sql, "utf8");
  for (const file of mediaFiles) {
    const destination = path.join(OUT_DIR, "media", file.key);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, file.buffer);
  }

  if (report.maxRevision !== maxRevision) throw new Error("Révision maximale incohérente.");
  if (new Set(pairMap.keys()).size !== report.friends) throw new Error("Paires d'amitié dupliquées après déduplication.");
  for (const message of sortedMessages) {
    if (!message || !message.id) continue;
    if (!Number.isSafeInteger(message.revision) && message.revision !== undefined && message.revision !== null) {
      warnings.push("Révision invalide remplacée : " + message.id);
    }
  }

  report.warnings = warnings;
  report.files = { sql: path.relative(process.cwd(), path.join(OUT_DIR, "import.sql")), media: mediaFiles.length };
  await writeFile(path.join(OUT_DIR, "report.json"), JSON.stringify(report, null, 2), "utf8");

  console.log("Import préparé dans", OUT_DIR);
  console.log(JSON.stringify(report, null, 2));
  for (const warning of warnings) console.warn("Attention :", warning);

  if (emitOnly) {
    console.log("\nÉtape suivante :");
    console.log("  npm run db:migrate:local");
    console.log("  node scripts/import-legacy.mjs --apply --local");
    return;
  }

  const envArgs = WRANGLER_ENV ? ["--env", WRANGLER_ENV] : [];
  runWrangler(["d1", "migrations", "apply", "chathouz", remote ? "--remote" : "--local", ...envArgs]);
  runWrangler(["d1", "execute", "chathouz", remote ? "--remote" : "--local", "--file", path.join(OUT_DIR, "import.sql"), ...envArgs]);
  for (const file of mediaFiles) {
    runWrangler([
      "r2", "object", "put", "chathouz-media/" + file.key,
      "--file", path.join(OUT_DIR, "media", file.key),
      "--content-type", file.contentType,
      remote ? "--remote" : "--local",
      ...envArgs
    ]);
  }
  console.log("Import appliqué (" + (remote ? "distant" : "local") + ").");
}

function runWrangler(cliArgs) {
  const result = spawnSync("npx", ["wrangler", ...cliArgs], {
    stdio: "inherit",
    shell: process.platform === "win32"
  });
  if (result.status !== 0) {
    throw new Error("Commande Wrangler échouée : wrangler " + cliArgs.join(" "));
  }
}

main().catch((error) => {
  console.error("Import impossible :", error.message);
  process.exitCode = 1;
});
