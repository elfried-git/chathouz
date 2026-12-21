import { DurableObject } from "cloudflare:workers";
import { clearPresence, touchPresence } from "./auth.js";
import { getCursor, getFriendIds, isBlockedEitherWay, isFriend } from "./db.js";
import { markConversationRead, readEvent } from "./message-service.js";
import { sendPushToUser } from "./push.js";
import { USER_ID_PATTERN } from "./validation.js";

const ALARM_INTERVAL_MS = 60 * 1000;
const STALE_TYPING_MS = 60 * 1000;
const FOREGROUND_STALE_MS = 45 * 1000;

function send(ws, payload) {
  try {
    ws.send(JSON.stringify(payload));
  } catch {
    // Socket déjà fermée.
  }
}

async function requireFriend(db, userId, contactId) {
  if (!USER_ID_PATTERN.test(contactId) || contactId === userId) return false;
  if (await isBlockedEitherWay(db, userId, contactId)) return false;
  return isFriend(db, userId, contactId);
}

export class RealtimeHub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    if (typeof WebSocketRequestResponsePair === "function") {
      ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    }
  }

  async fetch(request) {
    if (request.headers.get("upgrade") !== "websocket") {
      return new Response("Upgrade requis", { status: 426 });
    }
    const userId = request.headers.get("x-chathouz-ws-user") || "";
    const sessionHash = request.headers.get("x-chathouz-ws-session") || "";
    if (!USER_ID_PATTERN.test(userId) || !sessionHash) {
      return new Response("Ticket invalide", { status: 401 });
    }
    const session = await this.env.DB.prepare("SELECT token_hash FROM sessions WHERE user_id = ?")
      .bind(userId)
      .first();
    if (!session || session.token_hash !== sessionHash) {
      return new Response("Session révoquée", { status: 401 });
    }

    const wasOnline = this.ctx.getWebSockets(userId).length > 0;
    const pair = new WebSocketPair();
    const socket = pair[1];
    this.ctx.acceptWebSocket(socket, [userId]);
    const connectedAt = Date.now();
    socket.serializeAttachment({
      userId,
      sid: sessionHash,
      socketId: crypto.randomUUID(),
      connectedAt,
      lastSeenAt: connectedAt,
      visible: true
    });

    await touchPresence(this.env, userId);
    if (!wasOnline) await this.notifyPresence(userId, true);

    const cursor = await getCursor(this.env.DB);
    send(pair[1], { type: "hello", userId, cursor });

    const alarm = await this.ctx.storage.getAlarm();
    if (!alarm) await this.ctx.storage.setAlarm(Date.now() + ALARM_INTERVAL_MS);

    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  async publish(recipientIds, event, push = null) {
    const payload = JSON.stringify(event);
    const ids = new Set(recipientIds || []);
    const pushUserId = push && event && event.type === "message:new" &&
      typeof push.userId === "string" && ids.has(push.userId) ? push.userId : null;
    let pushNeeded = false;

    const now = Date.now();
    for (const recipientId of ids) {
      if (typeof recipientId !== "string" || !recipientId) continue;
      let delivered = 0;
      let foreground = false;
      for (const ws of this.ctx.getWebSockets(recipientId)) {
        const attachment = ws.deserializeAttachment();
        const lastSeenAt = Number(attachment && (attachment.lastSeenAt || attachment.connectedAt));
        if (
          attachment &&
          attachment.visible !== false &&
          Number.isFinite(lastSeenAt) &&
          now - lastSeenAt <= FOREGROUND_STALE_MS
        ) {
          foreground = true;
        }
        try {
          ws.send(payload);
          delivered += 1;
        } catch {
          // Ignore les sockets en cours de fermeture.
        }
      }
      if (recipientId === pushUserId && (!foreground || delivered === 0)) pushNeeded = true;
    }

    if (pushNeeded) {
      this.ctx.waitUntil(
        sendPushToUser(this.env, pushUserId, push.payload).catch((error) => {
          console.warn("Notification push impossible.", error && error.name ? error.name : "Error");
        })
      );
    }
  }

  async revokeUser(userId, reason) {
    for (const ws of this.ctx.getWebSockets(userId)) {
      send(ws, { type: "session:revoked", reason: reason || "session" });
      try {
        ws.close(4001, "session");
      } catch {
        // Déjà fermée.
      }
    }
  }

  async notifyPresence(userId, online) {
    const user = await this.env.DB.prepare("SELECT hide_last_seen FROM users WHERE id = ?").bind(userId).first();
    if (!user || user.hide_last_seen === 1) return;
    const friends = await getFriendIds(this.env.DB, userId);
    if (friends.length) await this.publish(friends, { type: "presence", userId, online });
  }

  async webSocketMessage(ws, raw) {
    let data;
    try {
      data = JSON.parse(typeof raw === "string" ? raw : new TextDecoder().decode(raw));
    } catch {
      return;
    }
    if (!data || typeof data !== "object") return;
    const attachment = ws.deserializeAttachment();
    if (!attachment || !attachment.userId) return;
    const userId = attachment.userId;
    const seenAt = Date.now();
    ws.serializeAttachment({ ...attachment, lastSeenAt: seenAt });

    if (data.type === "visibility") {
      ws.serializeAttachment({
        ...attachment,
        visible: data.visible === true,
        lastSeenAt: seenAt
      });
      return;
    }

    if (data.type === "ping") {
      send(ws, { type: "pong" });
      return;
    }

    try {
      if (data.type === "typing") {
        const contactId = typeof data.to === "string" ? data.to : "";
        if (!await requireFriend(this.env.DB, userId, contactId)) return;
        const typing = data.typing === true;
        if (typing) {
          await this.env.DB.prepare(
            "INSERT INTO typing_state (from_user, to_user, updated_ms) VALUES (?, ?, ?) " +
            "ON CONFLICT(from_user, to_user) DO UPDATE SET updated_ms = excluded.updated_ms"
          ).bind(userId, contactId, Date.now()).run();
        } else {
          await this.env.DB.prepare("DELETE FROM typing_state WHERE from_user = ? AND to_user = ?")
            .bind(userId, contactId)
            .run();
        }
        await this.publish([contactId], { type: "typing", from: userId, to: contactId, typing });
        return;
      }

      if (data.type === "read") {
        const contactId = typeof data.with === "string" ? data.with : "";
        if (!await requireFriend(this.env.DB, userId, contactId)) return;
        const read = await markConversationRead(this.env, userId, contactId);
        if (read) await this.publish([userId, contactId], readEvent(contactId, userId, read));
      }
    } catch (error) {
      console.error("Traitement WebSocket impossible.", error);
      send(ws, { type: "error", code: "internal", message: "Action temps réel impossible." });
    }
  }

  async webSocketClose(ws) {
    const attachment = ws.deserializeAttachment();
    if (!attachment || !attachment.userId) return;
    const userId = attachment.userId;
    const remaining = this.ctx.getWebSockets(userId).filter((peer) => {
      if (peer === ws) return false;
      const peerAttachment = peer.deserializeAttachment();
      return !peerAttachment || peerAttachment.socketId !== attachment.socketId;
    });
    if (remaining.length > 0) return;
    await clearPresence(this.env, userId);
    await this.notifyPresence(userId, false);
  }

  async webSocketError(ws) {
    try {
      ws.close(1011, "socket error");
    } catch {
      // Déjà fermée.
    }
  }

  async alarm() {
    const sockets = this.ctx.getWebSockets();
    for (const ws of sockets) {
      const attachment = ws.deserializeAttachment();
      if (!attachment || !attachment.userId) {
        try {
          ws.close(4001, "session");
        } catch {
          // Déjà fermée.
        }
        continue;
      }
      const session = await this.env.DB.prepare("SELECT token_hash FROM sessions WHERE user_id = ?")
        .bind(attachment.userId)
        .first();
      if (!session || session.token_hash !== attachment.sid) {
        send(ws, { type: "session:revoked", reason: "session" });
        try {
          ws.close(4001, "session");
        } catch {
          // Déjà fermée.
        }
      }
    }
    await this.env.DB.prepare("DELETE FROM typing_state WHERE updated_ms < ?")
      .bind(Date.now() - STALE_TYPING_MS)
      .run()
      .catch(() => {});
    if (this.ctx.getWebSockets().length > 0) {
      await this.ctx.storage.setAlarm(Date.now() + ALARM_INTERVAL_MS);
    }
  }
}
