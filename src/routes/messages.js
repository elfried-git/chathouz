import { randomUUID } from "node:crypto";
import { authenticate } from "../auth.js";
import {
  getCursor,
  getUnreadTotal,
  isBlockedEitherWay,
  isFriend,
  normalizeReactions,
  nowIso,
  publicDisplayName,
  publicMessage
} from "../db.js";
import { HttpError, json, readJson } from "../http.js";
import { deleteMedia, putMedia } from "../media.js";
import { markConversationRead, readEvent } from "../message-service.js";
import { publishEvent } from "../realtime.js";
import { USER_ID_PATTERN, normalizeWaveform, validateMessage, validateReactionEmoji } from "../validation.js";

const URL_PATTERN = /https?:\/\/[^\s<>"{}|\\^`\[\]]+/gi;
const MESSAGE_ACTION_WINDOW_MS = 20 * 60 * 1000;
const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;

function parseClientEncryption(body) {
  const flag = body.encrypted === 1 || body.encrypted === true;
  const hasIv = typeof body.iv === "string" && body.iv.length > 0;
  const hasEphemeral = typeof body.ephemeral_public_key === "string" && body.ephemeral_public_key.length > 0;
  const hasCiphertext = typeof body.ciphertext === "string" && body.ciphertext.length > 0;
  if (!flag && !hasIv && !hasEphemeral && !hasCiphertext) return null;
  if (body.type !== "text" || !flag || !hasIv || !hasEphemeral || !hasCiphertext) {
    throw new HttpError(400, "Charge chiffrée invalide.");
  }
  if (
    body.iv.length > 64 ||
    body.ephemeral_public_key.length > 512 ||
    body.ciphertext.length > 12000 ||
    !BASE64_PATTERN.test(body.iv) ||
    !BASE64_PATTERN.test(body.ephemeral_public_key) ||
    !BASE64_PATTERN.test(body.ciphertext)
  ) {
    throw new HttpError(400, "Charge chiffrée invalide.");
  }
  return {
    iv: body.iv,
    ephemeral_public_key: body.ephemeral_public_key,
    ciphertext: body.ciphertext,
    encrypted: 1
  };
}

async function extractOpenGraph(url) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      headers: { "Accept": "text/html", "User-Agent": "Chathouz/1.0" },
      signal: controller.signal
    });
    clearTimeout(timeout);
    if (!res.ok || !res.headers.get("content-type")?.includes("text/html")) return null;
    const html = await res.text();
    const get = (name) => {
      const m = new RegExp('<meta[^>]+' + name + '[^>]+content="([^"]*)"', "i").exec(html);
      return m ? m[1] : null;
    };
    const title = get('property="og:title"') || get('name="og:title"') || null;
    const description = get('property="og:description"') || get('name="og:description"') || null;
    const image = get('property="og:image"') || get('name="og:image"') || null;
    if (!title && !description && !image) return null;
    return { title, description, image, url };
  } catch {
    return null;
  }
}

function assertMessageActionAllowed(message, now = Date.now()) {
  const createdAt = Date.parse(message.created_at);
  if (!Number.isFinite(createdAt) || createdAt > now || now - createdAt > MESSAGE_ACTION_WINDOW_MS) {
    throw new HttpError(409, "Le délai de 20 minutes pour modifier ou supprimer ce message est dépassé.");
  }
}

function parseReactions(value) {
  if (!value) return {};
  try {
    return normalizeReactions(JSON.parse(value)) || {};
  } catch {
    return {};
  }
}

function pushPreview(message) {
  if (message.type === "audio") return "Note vocale";
  if (message.type === "image") return "Photo";
  if (message.type === "file") return "Fichier";
  if (message.type === "location") return "Position partagée";
  return String(message.content || "").replace(/\s+/g, " ").trim().slice(0, 120) || "Nouveau message";
}

async function findMessage(env, id) {
  return env.DB.prepare("SELECT * FROM messages WHERE id = ?").bind(id).first();
}

async function insertMessage(env, row) {
  await env.DB.batch([
    env.DB.prepare("UPDATE meta SET value = value + 1 WHERE key = 'message_revision'"),
    env.DB.prepare(
      "INSERT INTO messages (id, from_user, to_user, type, content, media_key, duration_ms, waveform, reactions, reply_to, og_title, og_description, og_image, og_url, file_name, latitude, longitude, location_accuracy, location_address, location_tracking, iv, ephemeral_public_key, ciphertext, encrypted, created_at, updated_at, deleted_at, read_at, revision) " +
      "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, (SELECT value FROM meta WHERE key = 'message_revision'))"
    ).bind(
      row.id,
      row.from_user,
      row.to_user,
      row.type,
      row.content,
      row.media_key,
      row.duration_ms,
      row.waveform,
      row.reactions,
      row.reply_to,
      row.og_title,
      row.og_description,
      row.og_image,
      row.og_url,
      row.file_name,
      row.latitude,
      row.longitude,
      row.location_accuracy,
      row.location_address,
      row.location_tracking,
      row.iv,
      row.ephemeral_public_key,
      row.ciphertext,
      row.encrypted,
      row.created_at
    )
  ]);
  return findMessage(env, row.id);
}

async function updateMessageWithRevision(env, id, expectedRevision, assignments, values) {
  const result = await env.DB.batch([
    env.DB.prepare("UPDATE meta SET value = value + 1 WHERE key = 'message_revision'"),
    env.DB.prepare(
      "UPDATE messages SET " + assignments + ", revision = (SELECT value FROM meta WHERE key = 'message_revision') " +
      "WHERE id = ? AND revision = ?"
    ).bind(...values, id, expectedRevision)
  ]);
  return Number(result[1].meta && result[1].meta.changes) > 0;
}

export async function handleMessagesRoute(request, env, ctx, url) {
  if (request.method === "POST" && url.pathname === "/api/messages") {
    const { userId: senderId, user: sender } = await authenticate(request, env);
    const body = await readJson(request);
    if (typeof body.to !== "string" || !USER_ID_PATTERN.test(body.to)) {
      throw new HttpError(404, "Le destinataire est introuvable.");
    }
    const target = await env.DB.prepare("SELECT id, dnd FROM users WHERE id = ?").bind(body.to).first();
    if (!target) throw new HttpError(404, "Le destinataire est introuvable.");
    if (body.to === senderId) throw new HttpError(400, "Vous ne pouvez pas vous envoyer un message.");
    if (await isBlockedEitherWay(env.DB, senderId, body.to)) {
      throw new HttpError(403, "Vous ne pouvez pas communiquer avec cet utilisateur.");
    }
    if (!await isFriend(env.DB, senderId, body.to)) {
      throw new HttpError(403, "La demande d'amitié doit être acceptée avant de communiquer.");
    }

    const clientEncryption = parseClientEncryption(body);
    const media = clientEncryption ? { kind: "text" } : validateMessage(body.type, body.content);
    const id = randomUUID();
    let mediaKey = null;
    if (media.kind !== "text" && media.kind !== "location") {
      mediaKey = "messages/" + id + "." + media.extension;
      await putMedia(env, mediaKey, media.buffer, media.contentType);
    }

    let locationData = null;
    if (body.type === "location") {
      locationData = {
        latitude: media.latitude,
        longitude: media.longitude,
        accuracy: media.accuracy,
        address: media.address,
        tracking: media.tracking
      };
    }

    let ogTitle = null, ogDescription = null, ogImage = null, ogUrl = null;
    if (body.type === "text") {
      const match = URL_PATTERN.exec(body.content);
      if (match) {
        const og = await extractOpenGraph(match[0]);
        if (og) {
          ogTitle = og.title;
          ogDescription = og.description;
          ogImage = og.image;
          ogUrl = og.url;
        }
      }
    }

    const row = {
      id,
      from_user: senderId,
      to_user: body.to,
      type: body.type,
      content: clientEncryption ? "" : (media.kind === "text" ? body.content : ""),
      media_key: mediaKey,
      duration_ms: null,
      waveform: null,
      reactions: null,
      reply_to: body.reply_to || null,
      og_title: ogTitle,
      og_description: ogDescription,
      og_image: ogImage,
      og_url: ogUrl,
      file_name: body.fileName || null,
      latitude: locationData ? locationData.latitude : null,
      longitude: locationData ? locationData.longitude : null,
      location_accuracy: locationData ? locationData.accuracy : null,
      location_address: locationData ? locationData.address : null,
      location_tracking: locationData && locationData.tracking ? 1 : 0,
      created_at: nowIso(),
      iv: clientEncryption ? clientEncryption.iv : null,
      ephemeral_public_key: clientEncryption ? clientEncryption.ephemeral_public_key : null,
      ciphertext: clientEncryption ? clientEncryption.ciphertext : null,
      encrypted: clientEncryption ? 1 : 0
    };
    if (body.type === "audio") {
      const durationMs = Number(body.durationMs);
      if (Number.isFinite(durationMs) && durationMs > 0) {
        row.duration_ms = Math.min(120000, Math.round(durationMs));
      }
      const waveform = normalizeWaveform(body.waveform);
      if (waveform) row.waveform = JSON.stringify(waveform);
    }

    let stored;
    try {
      stored = await insertMessage(env, row);
    } catch (error) {
      if (mediaKey) await deleteMedia(env, mediaKey);
      throw error;
    }
    const clientId = typeof body.clientId === "string" && /^temp-[a-zA-Z0-9-]{1,48}$/.test(body.clientId)
      ? body.clientId
      : undefined;
    const message = publicMessage(env, stored);
    const unread = await getUnreadTotal(env.DB, body.to).catch(() => 0);
    const publishPromise = publishEvent(env, ctx, [senderId, body.to], {
      type: "message:new",
      message,
      ...(clientId ? { clientId } : {}),
      revision: Number(stored.revision)
    }, {
      userId: body.to,
      payload: {
        title: publicDisplayName(sender, "Nouveau message"),
        body: pushPreview(stored),
        url: "/?chat=" + senderId,
        tag: "chathouz-" + senderId + "-" + stored.id,
        unread,
        silent: target.dnd === 1
      }
    });
    if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(publishPromise);
    return json({ message }, 201);
  }

  const messageMatch = /^\/api\/messages\/([0-9a-f-]{36})$/.exec(url.pathname);
  if (messageMatch && (request.method === "PATCH" || request.method === "DELETE")) {
    const { userId } = await authenticate(request, env);
    let message = await findMessage(env, messageMatch[1]);
    if (!message || message.from_user !== userId || message.deleted_at) {
      throw new HttpError(404, "Ce message est introuvable.");
    }
    if (!await isFriend(env.DB, message.from_user, message.to_user)) {
      throw new HttpError(403, "Vous devez être amis pour modifier cette conversation.");
    }
    assertMessageActionAllowed(message);

    if (request.method === "PATCH") {
      const body = await readJson(request);
      if (Object.keys(body).length !== 1 || typeof body.content !== "string") {
        throw new HttpError(400, "Indiquez le nouveau texte du message.");
      }
      if (message.type !== "text") throw new HttpError(400, "Seuls les messages texte peuvent être modifiés.");
      validateMessage("text", body.content);
      const updatedAt = nowIso();
      let updated = false;
      for (let attempt = 0; attempt < 3 && !updated; attempt += 1) {
        updated = await updateMessageWithRevision(
          env,
          message.id,
          Number(message.revision),
          "content = ?, updated_at = ?, encrypted = 0, iv = NULL, ephemeral_public_key = NULL, ciphertext = NULL",
          [body.content, updatedAt]
        );
        if (!updated) message = await findMessage(env, message.id);
      }
      if (!updated) throw new HttpError(409, "Le message a changé entre-temps. Réessayez.");
      message = await findMessage(env, message.id);
      const result = publicMessage(env, message);
      publishEvent(env, ctx, [message.from_user, message.to_user], {
        type: "message:updated",
        message: result,
        revision: Number(message.revision)
      });
      return json({ message: result });
    }

    const updatedAt = nowIso();
    let updated = false;
    for (let attempt = 0; attempt < 3 && !updated; attempt += 1) {
      updated = await updateMessageWithRevision(
        env,
        message.id,
        Number(message.revision),
        "type = 'deleted', content = '', media_key = NULL, deleted_at = ?, updated_at = ?",
        [updatedAt, updatedAt]
      );
      if (!updated) message = await findMessage(env, message.id);
    }
    if (!updated) throw new HttpError(409, "Le message a changé entre-temps. Réessayez.");
    if (message.media_key) ctx.waitUntil(deleteMedia(env, message.media_key));
    const fresh = await findMessage(env, message.id);
    publishEvent(env, ctx, [message.from_user, message.to_user], {
      type: "message:deleted",
      id: message.id,
      revision: Number(fresh.revision)
    });
    return json({ id: message.id, deleted: true });
  }

  const reactionMatch = /^\/api\/messages\/([0-9a-f-]{36})\/reactions$/.exec(url.pathname);
  if (request.method === "POST" && reactionMatch) {
    const { userId } = await authenticate(request, env);
    const body = await readJson(request);
    let message = await findMessage(env, reactionMatch[1]);
    if (!message || message.deleted_at) throw new HttpError(404, "Ce message est introuvable.");
    if (message.from_user !== userId && message.to_user !== userId) {
      throw new HttpError(404, "Ce message est introuvable.");
    }
    if (!await isFriend(env.DB, message.from_user, message.to_user)) {
      throw new HttpError(403, "Vous devez être amis pour cette conversation.");
    }
    const emoji = validateReactionEmoji(body.emoji);
    if (!emoji) throw new HttpError(400, "Emoji invalide.");

    let updated = false;
    for (let attempt = 0; attempt < 3 && !updated; attempt += 1) {
      const reactions = parseReactions(message.reactions);
      let previousEmoji = null;
      for (const [existingEmoji, users] of Object.entries(reactions)) {
        if (Array.isArray(users) && users.includes(userId)) {
          previousEmoji = existingEmoji;
          break;
        }
      }
      for (const existingEmoji of Object.keys(reactions)) {
        const users = reactions[existingEmoji].filter((id) => id !== userId);
        if (users.length) reactions[existingEmoji] = users;
        else delete reactions[existingEmoji];
      }
      if (previousEmoji !== emoji) {
        reactions[emoji] = [...(reactions[emoji] || []), userId];
      }
      const serialized = Object.keys(reactions).length ? JSON.stringify(reactions) : null;
      updated = await updateMessageWithRevision(
        env,
        message.id,
        Number(message.revision),
        "reactions = ?",
        [serialized]
      );
      if (!updated) message = await findMessage(env, message.id);
    }
    if (!updated) throw new HttpError(409, "Le message a changé entre-temps. Réessayez.");
    message = await findMessage(env, message.id);
    const result = publicMessage(env, message);
    publishEvent(env, ctx, [message.from_user, message.to_user], {
      type: "message:updated",
      message: result,
      revision: Number(message.revision)
    });
    return json({ message: result });
  }

  if (request.method === "GET" && url.pathname === "/api/messages") {
    const { userId, user } = await authenticate(request, env);
    const contactId = url.searchParams.get("with");
    if (!contactId) throw new HttpError(404, "Le contact est introuvable.");
    const contact = await env.DB.prepare("SELECT id, screen_protection FROM users WHERE id = ?").bind(contactId).first();
    if (!contact) throw new HttpError(404, "Le contact est introuvable.");
    if (!await isFriend(env.DB, userId, contactId)) {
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

    const read = await markConversationRead(env, userId, contactId);
    if (read) publishEvent(env, ctx, [userId, contactId], readEvent(contactId, userId, read));

    let query;
    let bindings;
    if (afterRevision !== null) {
      query = "SELECT * FROM messages WHERE ((from_user = ? AND to_user = ?) OR (from_user = ? AND to_user = ?)) AND revision > ? ORDER BY created_at ASC";
      bindings = [userId, contactId, contactId, userId, afterRevision];
    } else if (afterTime !== null) {
      query = "SELECT * FROM messages WHERE ((from_user = ? AND to_user = ?) OR (from_user = ? AND to_user = ?)) AND COALESCE(updated_at, created_at) >= ? ORDER BY created_at ASC";
      bindings = [userId, contactId, contactId, userId, new Date(afterTime).toISOString()];
    } else {
      query = "SELECT * FROM messages WHERE ((from_user = ? AND to_user = ?) OR (from_user = ? AND to_user = ?)) AND deleted_at IS NULL ORDER BY created_at ASC";
      bindings = [userId, contactId, contactId, userId];
    }
    const { results } = await env.DB.prepare(query).bind(...bindings).all();
    const messages = (results || []).map((row) =>
      row.deleted_at ? { id: row.id, deleted: true } : publicMessage(env, row)
    );
    const cursor = await getCursor(env.DB);
    return json({
      messages,
      cursor,
      screenProtection: user.screen_protection === 1 || contact.screen_protection === 1
    });
  }

  return null;
}
