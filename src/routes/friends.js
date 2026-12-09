import { randomUUID } from "node:crypto";
import { authenticate, presenceIsOnline } from "../auth.js";
import {
  getRelationship,
  getUnreadCounts,
  isBlockedEitherWay,
  nowIso,
  pairFor,
  publicDisplayName,
  publicFriendRequest
} from "../db.js";
import { HttpError, assertNoParameters, json, readJson } from "../http.js";
import { publishEvent } from "../realtime.js";
import { USER_ID_PATTERN } from "../validation.js";

function friendIdsFrom(rows, userId) {
  return new Set(rows
    .filter((row) => row.status === "accepted" && (row.from_user === userId || row.to_user === userId))
    .map((row) => row.from_user === userId ? row.to_user : row.from_user));
}

async function notifyFriends(env, ctx, ids, reason) {
  publishEvent(env, ctx, ids, { type: "friends:changed", reason });
}

export async function handleFriendsRoute(request, env, ctx, url) {
  if (request.method === "GET" && url.pathname === "/api/friend-requests") {
    const { userId } = await authenticate(request, env);
    const [{ results: relationships }, unreadCounts, { results: users }] = await Promise.all([
      env.DB.prepare("SELECT * FROM friend_requests").all(),
      getUnreadCounts(env.DB, userId),
      env.DB.prepare("SELECT * FROM users").all()
    ]);
    const rows = relationships || [];
    const usersMap = new Map((users || []).map((user) => [user.id, user]));
    const accepted = rows.filter((row) => row.status === "accepted");

    const incoming = rows
      .filter((row) => row.to_user === userId && (row.status === "pending" || row.status === "rejected"))
      .map((row) => publicFriendRequest(row, userId, usersMap));
    const outgoing = rows
      .filter((row) => row.from_user === userId && (row.status === "pending" || row.status === "rejected"))
      .map((row) => publicFriendRequest(row, userId, usersMap));

    const friendIds = Array.from(friendIdsFrom(rows, userId));
    const placeholders = friendIds.length ? friendIds.map(() => "?").join(",") : null;
    const presenceMap = new Map();
    if (placeholders) {
      const { results } = await env.DB.prepare(
        "SELECT user_id, last_seen_ms FROM presence WHERE user_id IN (" + placeholders + ")"
      ).bind(...friendIds).all();
      for (const row of results || []) presenceMap.set(row.user_id, Number(row.last_seen_ms));
    }
    const friends = friendIds.map((friendId) => {
      const user = usersMap.get(friendId);
      return {
        id: friendId,
        name: publicDisplayName(user, "Contact " + friendId.slice(-4)),
        unreadCount: unreadCounts.get(friendId) || 0,
        isOnline: presenceIsOnline(presenceMap.get(friendId) || 0),
        avatarVersion: (user && user.avatar_version) || null
      };
    });

    const relatedIds = new Set();
    for (const row of rows) {
      if (row.from_user === userId) relatedIds.add(row.to_user);
      else if (row.to_user === userId) relatedIds.add(row.from_user);
    }
    const requesterFriends = friendIdsFrom(rows, userId);

    const suggestions = Array.from(usersMap.values())
      .filter((user) =>
        user.id !== userId &&
        !relatedIds.has(user.id) &&
        user.onboarding_complete === 1 &&
        typeof user.name === "string" &&
        user.name.trim().length > 0
      )
      .map((user) => {
        let mutualFriends = 0;
        for (const relationship of accepted) {
          const involvesSuggested = relationship.from_user === user.id || relationship.to_user === user.id;
          if (!involvesSuggested) continue;
          const otherId = relationship.from_user === user.id ? relationship.to_user : relationship.from_user;
          if (requesterFriends.has(otherId)) mutualFriends += 1;
        }
        return {
          id: user.id,
          name: user.name,
          mutualFriends,
          createdAt: user.created_at || ""
        };
      })
      .sort((left, right) =>
        right.mutualFriends - left.mutualFriends ||
        right.createdAt.localeCompare(left.createdAt) ||
        left.id.localeCompare(right.id)
      )
      .map(({ id, name, mutualFriends }) => ({ id, name, mutualFriends }));

    return json({ incoming, outgoing, friends, suggestions });
  }

  if (request.method === "POST" && url.pathname === "/api/friend-requests") {
    const { userId: senderId } = await authenticate(request, env);
    const body = await readJson(request);
    if (typeof body.to !== "string" || !USER_ID_PATTERN.test(body.to)) {
      throw new HttpError(404, "Aucun compte ne correspond à cet identifiant.");
    }
    const target = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(body.to).first();
    if (!target) throw new HttpError(404, "Aucun compte ne correspond à cet identifiant.");
    if (body.to === senderId) throw new HttpError(400, "Vous ne pouvez pas vous ajouter vous-même.");

    const existing = await getRelationship(env.DB, senderId, body.to);
    if (existing) {
      if (existing.status === "rejected") {
        throw new HttpError(403, "Cette demande a été refusée. Vous ne pouvez pas en envoyer une autre.");
      }
      if (existing.status === "accepted") throw new HttpError(409, "Vous êtes déjà amis.");
      if (existing.from_user === senderId) throw new HttpError(409, "Une demande est déjà en attente.");
      throw new HttpError(409, "Cette personne vous a déjà envoyé une demande.");
    }

    const pair = pairFor(senderId, body.to);
    const row = {
      id: randomUUID(),
      from_user: senderId,
      to_user: body.to,
      pair_low: pair.low,
      pair_high: pair.high,
      status: "pending",
      created_at: nowIso(),
      updated_at: null
    };
    try {
      await env.DB.prepare(
        "INSERT INTO friend_requests (id, from_user, to_user, pair_low, pair_high, status, created_at, updated_at) " +
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(row.id, row.from_user, row.to_user, row.pair_low, row.pair_high, row.status, row.created_at, row.updated_at).run();
    } catch (error) {
      if (/UNIQUE/i.test(String(error && error.message))) throw new HttpError(409, "Une demande est déjà en attente.");
      throw error;
    }
    await notifyFriends(env, ctx, [senderId, body.to], "request");
    return json({ request: publicFriendRequest(row, senderId, new Map([[body.to, target]])) }, 201);
  }

  const cancelMatch = /^\/api\/friend-requests\/([0-9a-f-]{36})$/.exec(url.pathname);
  if (request.method === "DELETE" && cancelMatch) {
    const { userId } = await authenticate(request, env);
    const row = await env.DB.prepare("SELECT * FROM friend_requests WHERE id = ?").bind(cancelMatch[1]).first();
    if (!row || row.from_user !== userId) throw new HttpError(404, "Cette demande d’amitié est introuvable.");
    if (row.status === "accepted") throw new HttpError(409, "Cette demande a déjà été approuvée.");
    if (row.status !== "pending") throw new HttpError(409, "Cette demande a déjà reçu une réponse.");
    await env.DB.prepare("DELETE FROM friend_requests WHERE id = ?").bind(row.id).run();
    await notifyFriends(env, ctx, [row.from_user, row.to_user], "cancel");
    return json({ ok: true });
  }

  const actionMatch = /^\/api\/friend-requests\/([0-9a-f-]{36})\/(accept|reject)$/.exec(url.pathname);
  if (request.method === "POST" && actionMatch) {
    const { userId } = await authenticate(request, env);
    assertNoParameters(await readJson(request));
    const row = await env.DB.prepare("SELECT * FROM friend_requests WHERE id = ?").bind(actionMatch[1]).first();
    if (!row || row.to_user !== userId) throw new HttpError(404, "Cette demande d’amitié est introuvable.");
    const decision = actionMatch[2] === "accept" ? "accepted" : "rejected";
    if (row.status === decision) return json({ status: decision });
    if (row.status === "accepted") throw new HttpError(409, "Cette demande a déjà été approuvée.");
    if (row.status !== "pending" && row.status !== "rejected") {
      throw new HttpError(409, "Cette demande ne peut plus être modifiée.");
    }
    await env.DB.prepare("UPDATE friend_requests SET status = ?, updated_at = ? WHERE id = ?")
      .bind(decision, nowIso(), row.id)
      .run();
    await notifyFriends(env, ctx, [row.from_user, row.to_user], decision === "accepted" ? "accept" : "reject");
    return json({ status: decision });
  }

  if (request.method === "GET" && url.pathname === "/api/blocks") {
    const { userId } = await authenticate(request, env);
    const { results } = await env.DB.prepare(
      "SELECT b.target, b.created_at, u.name FROM blocks b LEFT JOIN users u ON u.id = b.target WHERE b.by_user = ?"
    ).bind(userId).all();
    const blocks = (results || []).map((row) => ({
      id: row.target,
      name: row.name || "Contact " + row.target.slice(-4),
      createdAt: row.created_at || null
    }));
    return json({ blocks });
  }

  if (request.method === "POST" && url.pathname === "/api/blocks") {
    const { userId } = await authenticate(request, env);
    const body = await readJson(request);
    const target = typeof body.userId === "string" ? body.userId : "";
    if (!USER_ID_PATTERN.test(target)) throw new HttpError(404, "Utilisateur introuvable.");
    const user = await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(target).first();
    if (!user) throw new HttpError(404, "Utilisateur introuvable.");
    if (target === userId) throw new HttpError(400, "Action invalide.");
    await env.DB.batch([
      env.DB.prepare("INSERT OR IGNORE INTO blocks (by_user, target, created_at) VALUES (?, ?, ?)")
        .bind(userId, target, nowIso()),
      env.DB.prepare("DELETE FROM friend_requests WHERE pair_low = ? AND pair_high = ?")
        .bind(pairFor(userId, target).low, pairFor(userId, target).high)
    ]);
    await notifyFriends(env, ctx, [userId, target], "block");
    return json({ ok: true });
  }

  const unblockMatch = /^\/api\/blocks\/(CH-[A-Z0-9]{6})$/.exec(url.pathname);
  if (request.method === "DELETE" && unblockMatch) {
    const { userId } = await authenticate(request, env);
    const target = unblockMatch[1];
    const result = await env.DB.prepare("DELETE FROM blocks WHERE by_user = ? AND target = ?")
      .bind(userId, target)
      .run();
    const unblocked = Number(result.meta && result.meta.changes) > 0;
    if (unblocked) {
      const targetUser = await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(target).first();
      if (targetUser && !await getRelationship(env.DB, userId, target) && !await isBlockedEitherWay(env.DB, userId, target)) {
        const pair = pairFor(userId, target);
        const now = nowIso();
        await env.DB.prepare(
          "INSERT OR IGNORE INTO friend_requests (id, from_user, to_user, pair_low, pair_high, status, created_at, updated_at) " +
          "VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)"
        ).bind(randomUUID(), userId, target, pair.low, pair.high, now, now).run();
      }
      await notifyFriends(env, ctx, [userId, target], "unblock");
    }
    return json({ ok: true, unblocked });
  }

  if (request.method === "POST" && url.pathname === "/api/reports") {
    const { userId } = await authenticate(request, env);
    const body = await readJson(request);
    const target = typeof body.userId === "string" ? body.userId : "";
    const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";
    if (!USER_ID_PATTERN.test(target)) throw new HttpError(404, "Utilisateur introuvable.");
    const targetUser = await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(target).first();
    if (!targetUser) throw new HttpError(404, "Utilisateur introuvable.");
    if (!reason) throw new HttpError(400, "Le motif est requis.");
    await env.DB.prepare(
      "INSERT INTO reports (id, from_user, target, reason, created_at) VALUES (?, ?, ?, ?, ?)"
    ).bind(randomUUID(), userId, target, reason, nowIso()).run();
    return json({ ok: true }, 201);
  }

  const removeFriendMatch = /^\/api\/friends\/(CH-[A-Z0-9]{6})$/.exec(url.pathname);
  if (request.method === "DELETE" && removeFriendMatch) {
    const { userId } = await authenticate(request, env);
    const target = removeFriendMatch[1];
    const pair = pairFor(userId, target);
    const result = await env.DB.prepare(
      "DELETE FROM friend_requests WHERE pair_low = ? AND pair_high = ? AND status = 'accepted'"
    ).bind(pair.low, pair.high).run();
    if (!Number(result.meta && result.meta.changes)) throw new HttpError(404, "Ami introuvable.");
    await notifyFriends(env, ctx, [userId, target], "remove");
    return json({ ok: true });
  }

  return null;
}
