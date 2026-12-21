import { randomUUID } from "node:crypto";
import { authenticate, presenceIsOnline, replaceSession } from "../auth.js";
import { isFriend, lastBlockedAttempt, publicAvatar, publicDisplayName, setUserPublicKey } from "../db.js";
import { HttpError, json, readJson } from "../http.js";
import { deleteMedia, putMedia, signMediaUrl } from "../media.js";
import { publishEvent } from "../realtime.js";
import {
  createRecoveryKey,
  hashPassword,
  hashRecoveryKey,
  normalizeRecoveryKey,
  verifyPassword
} from "../security.js";
import { USER_ID_PATTERN, validateBio, validateMessage, validateName, validatePassword } from "../validation.js";

async function friendIdsFor(db, userId) {
  const { results } = await db.prepare(
    "SELECT from_user, to_user FROM friend_requests WHERE status = 'accepted' AND (from_user = ? OR to_user = ?)"
  ).bind(userId, userId).all();
  return (results || []).map((row) => row.from_user === userId ? row.to_user : row.from_user);
}

export async function handleMeRoute(request, env, ctx, url) {
  if (request.method === "GET" && url.pathname === "/api/me") {
    const { user } = await authenticate(request, env);
    return json({
      id: user.id,
      name: publicDisplayName(user, "Mon espace"),
      bio: user.bio || null,
      avatar: publicAvatar(env, user),
      avatarVersion: user.avatar_version || null,
      needsOnboarding: user.onboarding_complete !== 1,
      hasPassword: Boolean(user.password_hash),
      hasRecoveryKey: Boolean(user.recovery_key_hash),
      activeDevice: user.session_device || null,
      sessionCreatedAt: user.session_created_at || user.created_at || null,
      lastBlockedAttempt: lastBlockedAttempt(user),
      screenProtection: user.screen_protection === 1,
      dnd: user.dnd === 1,
      hideLastSeen: user.hide_last_seen === 1
    });
  }

  if (request.method === "PATCH" && url.pathname === "/api/me/dnd") {
    const { userId } = await authenticate(request, env);
    const body = await readJson(request);
    if (Object.keys(body).length !== 1 || typeof body.dnd !== "boolean") {
      throw new HttpError(400, "Indiquez un mode Ne pas déranger valide.");
    }
    await env.DB.prepare("UPDATE users SET dnd = ? WHERE id = ?")
      .bind(body.dnd ? 1 : 0, userId)
      .run();
    return json({ dnd: body.dnd });
  }

  if (request.method === "PATCH" && url.pathname === "/api/me/last-seen") {
    const { userId, user } = await authenticate(request, env);
    const body = await readJson(request);
    if (Object.keys(body).length !== 1 || typeof body.hideLastSeen !== "boolean") {
      throw new HttpError(400, "Indiquez un réglage de dernière connexion valide.");
    }
    if ((user.hide_last_seen === 1) !== body.hideLastSeen) {
      await env.DB.prepare("UPDATE users SET hide_last_seen = ? WHERE id = ?")
        .bind(body.hideLastSeen ? 1 : 0, userId)
        .run();
      const friends = await friendIdsFor(env.DB, userId);
      publishEvent(env, ctx, [userId, ...friends], {
        type: "friends:changed",
        reason: "privacy"
      });
    }
    return json({ hideLastSeen: body.hideLastSeen });
  }

  if (request.method === "PATCH" && url.pathname === "/api/me/privacy") {
    const { userId, user } = await authenticate(request, env);
    const body = await readJson(request);
    if (Object.keys(body).length !== 1 || typeof body.screenProtection !== "boolean") {
      throw new HttpError(400, "Indiquez un réglage de protection de l’écran valide.");
    }
    const enabled = body.screenProtection ? 1 : 0;
    if ((user.screen_protection === 1) !== (enabled === 1)) {
      await env.DB.prepare("UPDATE users SET screen_protection = ? WHERE id = ?")
        .bind(enabled, userId)
        .run();
      const friends = await friendIdsFor(env.DB, userId);
      publishEvent(env, ctx, [userId, ...friends], {
        type: "friends:changed",
        reason: "privacy"
      });
    }
    return json({ screenProtection: body.screenProtection });
  }

  if (request.method === "PATCH" && url.pathname === "/api/me/bio") {
    const { userId, user } = await authenticate(request, env);
    const body = await readJson(request);
    if (Object.keys(body).length !== 1 || !Object.hasOwn(body, "bio")) {
      throw new HttpError(400, "Indiquez une bio valide.");
    }
    const bio = validateBio(body.bio);
    if ((user.bio || null) !== bio) {
      await env.DB.prepare("UPDATE users SET bio = ? WHERE id = ?").bind(bio, userId).run();
      const friends = await friendIdsFor(env.DB, userId);
      publishEvent(env, ctx, [userId, ...friends], {
        type: "friends:changed",
        reason: "profile"
      });
    }
    return json({ bio });
  }

  if (request.method === "PATCH" && url.pathname === "/api/me") {
    const { userId, user } = await authenticate(request, env);
    const body = await readJson(request);
    if (Object.keys(body).length !== 1 || typeof body.name !== "string") {
      throw new HttpError(400, "Indiquez un nom affiché valide.");
    }
    const name = validateName(body.name);
    await env.DB.prepare("UPDATE users SET name = ?, onboarding_complete = 1 WHERE id = ?")
      .bind(name, userId)
      .run();
    if (user.name !== name) {
      const friends = await friendIdsFor(env.DB, userId);
      publishEvent(env, ctx, [userId, ...friends], {
        type: "friends:changed",
        reason: "profile"
      });
    }
    return json({ id: userId, name, needsOnboarding: false });
  }

  if ((request.method === "PATCH" || request.method === "POST") && url.pathname === "/api/me/password") {
    const { userId, tokenHash, user } = await authenticate(request, env);
    const body = await readJson(request);
    const keys = Object.keys(body);
    if (user.password_hash) {
      if (keys.length !== 2 || typeof body.currentPassword !== "string" || typeof body.newPassword !== "string") {
        throw new HttpError(400, "Indiquez votre mot de passe actuel et le nouveau mot de passe.");
      }
      if (!(await verifyPassword(body.currentPassword, user.password_hash))) {
        throw new HttpError(401, "Mot de passe actuel incorrect.");
      }
    } else if (keys.length !== 1 || !Object.hasOwn(body, "newPassword")) {
      throw new HttpError(400, "Indiquez un nouveau mot de passe.");
    }

    const newPassword = validatePassword(body.newPassword, "Le nouveau mot de passe");
    const newPasswordHash = await hashPassword(newPassword);
    let recoveryKey = null;
    let recoveryKeyHash = user.recovery_key_hash || null;
    if (!recoveryKeyHash) {
      recoveryKey = createRecoveryKey();
      recoveryKeyHash = hashRecoveryKey(normalizeRecoveryKey(recoveryKey));
    }
    await env.DB.prepare(
      "UPDATE users SET password_hash = ?, recovery_key_hash = ? WHERE id = ?"
    ).bind(newPasswordHash, recoveryKeyHash, userId).run();
    const session = await env.DB.prepare("SELECT 1 AS found FROM sessions WHERE user_id = ?").bind(userId).first();
    if (!session) await replaceSession(env, userId, tokenHash, "Appareil reconnecté");

    return json({
      hasPassword: true,
      hasRecoveryKey: true,
      ...(recoveryKey ? { recoveryKey } : {})
    });
  }

  if (request.method === "POST" && url.pathname === "/api/me/recovery-key") {
    const { userId, user } = await authenticate(request, env);
    if (!user.password_hash) throw new HttpError(400, "Définissez d’abord un mot de passe pour votre compte.");
    const body = await readJson(request);
    if (Object.keys(body).length !== 1 || typeof body.password !== "string") {
      throw new HttpError(400, "Confirmez votre mot de passe.");
    }
    if (!(await verifyPassword(body.password, user.password_hash))) {
      throw new HttpError(401, "Mot de passe incorrect.");
    }
    const recoveryKey = createRecoveryKey();
    await env.DB.prepare("UPDATE users SET recovery_key_hash = ? WHERE id = ?")
      .bind(hashRecoveryKey(normalizeRecoveryKey(recoveryKey)), userId)
      .run();
    return json({ recoveryKey });
  }

  if (request.method === "PATCH" && url.pathname === "/api/me/avatar") {
    const { userId, user } = await authenticate(request, env);
    const body = await readJson(request);
    if (Object.keys(body).length !== 1 || typeof body.avatar !== "string") {
      throw new HttpError(400, "Indiquez une photo de profil valide.");
    }
    const media = validateMessage("image", body.avatar);
    const version = randomUUID();
    const key = "avatars/" + userId + "/" + version + "." + media.extension;
    await putMedia(env, key, media.buffer, media.contentType);
    try {
      await env.DB.prepare("UPDATE users SET avatar_key = ?, avatar_version = ? WHERE id = ?")
        .bind(key, version, userId)
        .run();
    } catch (error) {
      await deleteMedia(env, key);
      throw error;
    }
    if (user.avatar_key && user.avatar_key !== key) {
      ctx.waitUntil(deleteMedia(env, user.avatar_key));
    }
    const friends = await friendIdsFor(env.DB, userId);
    publishEvent(env, ctx, [userId, ...friends], {
      type: "friends:changed",
      reason: "profile"
    });
    return json({ avatar: signMediaUrl(env, key), avatarVersion: version });
  }

  if (request.method === "GET" && url.pathname.startsWith("/api/users/")) {
    const { userId: requesterId } = await authenticate(request, env);
    const id = url.pathname.slice("/api/users/".length);
    if (!USER_ID_PATTERN.test(id)) throw new HttpError(404, "Aucun compte ne correspond à cet identifiant.");
    const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
    if (!user) throw new HttpError(404, "Aucun compte ne correspond à cet identifiant.");
    const requesterIsFriend = await isFriend(env.DB, requesterId, id);
    const presence = await env.DB.prepare("SELECT last_seen_ms FROM presence WHERE user_id = ?").bind(id).first();
    const hideLastSeen = requesterIsFriend && user.hide_last_seen === 1;
    return json({
      id,
      name: publicDisplayName(user, "Contact " + id.slice(-4)),
      bio: requesterIsFriend ? (user.bio || null) : null,
      isFriend: requesterIsFriend,
      hideLastSeen,
      isOnline: requesterIsFriend && !hideLastSeen && presenceIsOnline(presence ? Number(presence.last_seen_ms) : 0),
      avatar: requesterIsFriend ? publicAvatar(env, user) : null,
      avatarVersion: requesterIsFriend ? (user.avatar_version || null) : null,
      publicKey: requesterIsFriend ? (user.public_key || null) : null
    });
  }

  if (request.method === "PATCH" && url.pathname === "/api/me/public-key") {
    const { userId } = await authenticate(request, env);
    const body = await readJson(request);
    if (Object.keys(body).length !== 1 || typeof body.public_key !== "string") {
      throw new HttpError(400, "Indiquez une clé publique valide.");
    }
    await setUserPublicKey(env.DB, userId, body.public_key);
    return json({ ok: true });
  }

  return null;
}
