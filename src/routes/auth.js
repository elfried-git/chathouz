import {
  assertAuthAllowed,
  authenticate,
  clearAuthFailures,
  clearPendingSecurityAlert,
  deleteSession,
  isSessionLive,
  lastActiveMs,
  recordAuthFailure,
  replaceSession,
  setPendingSecurityAlert
} from "../auth.js";
import { generateKeyPair, exportPublicKey } from "../crypto.js";
import { publicAvatar, publicDisplayName, nowIso } from "../db.js";
import { HttpError, assertNoParameters, json, readJson } from "../http.js";
import { revokeUserSockets } from "../realtime.js";
import {
  createId,
  createRecoveryKey,
  createToken,
  describeDevice,
  hashPassword,
  hashRecoveryKey,
  hashToken,
  normalizeRecoveryKey,
  verifyPassword,
  verifyRecoveryKey
} from "../security.js";
import { USER_ID_PATTERN, validateName, validatePassword, validateRecoveryKey } from "../validation.js";

const USER_MISSING = "Indiquez un identifiant unique et un mot de passe valides.";

async function sessionResponse(env, user, token, extra = {}) {
  return {
    id: user.id,
    token,
    name: publicDisplayName(user, "Mon espace"),
    bio: user.bio || null,
    avatar: publicAvatar(env, user),
    avatarVersion: user.avatar_version || null,
    needsOnboarding: user.onboarding_complete !== 1,
    hasPassword: Boolean(user.password_hash),
    hasRecoveryKey: Boolean(user.recovery_key_hash),
    activeDevice: extra.activeDevice || null,
    sessionCreatedAt: extra.sessionCreatedAt || user.created_at || null,
    screenProtection: user.screen_protection === 1,
    dnd: user.dnd === 1,
    hideLastSeen: user.hide_last_seen === 1,
    ...extra
  };
}

export async function handleAuthRoute(request, env, ctx, url) {
  if (request.method === "POST" && url.pathname === "/api/users") {
    const body = await readJson(request);
    const keys = Object.keys(body);
    const id = await createId(env.DB);
    const token = createToken();
    const tokenHash = hashToken(token);
    const device = describeDevice(request);
    const createdAt = nowIso();

    if (keys.length === 0) {
      const keyPair = await generateKeyPair();
      const publicKeyB64 = await exportPublicKey(keyPair);
      await env.DB.batch([
        env.DB.prepare(
          "INSERT INTO users (id, created_at, onboarding_complete, public_key) VALUES (?, ?, 0, ?)"
        ).bind(id, createdAt, publicKeyB64),
        env.DB.prepare(
          "INSERT INTO sessions (user_id, token_hash, created_at, last_seen_at, device) VALUES (?, ?, ?, ?, ?)"
        ).bind(id, tokenHash, createdAt, createdAt, device)
      ]);
      return json({ id, token, needsOnboarding: true, hasPassword: false }, 201);
    }

    if (keys.length !== 2 || !Object.hasOwn(body, "name") || !Object.hasOwn(body, "password")) {
      throw new HttpError(400, "Indiquez votre prénom et votre mot de passe.");
    }
    const name = validateName(body.name);
    const password = validatePassword(body.password);
    const passwordHash = await hashPassword(password);
    const recoveryKey = createRecoveryKey();
    const recoveryKeyHash = hashRecoveryKey(normalizeRecoveryKey(recoveryKey));
    const keyPair = await generateKeyPair();
    const publicKeyB64 = await exportPublicKey(keyPair);

    await env.DB.batch([
      env.DB.prepare(
        "INSERT INTO users (id, created_at, name, onboarding_complete, password_hash, recovery_key_hash, public_key) VALUES (?, ?, ?, 1, ?, ?, ?)"
      ).bind(id, createdAt, name, passwordHash, recoveryKeyHash, publicKeyB64),
      env.DB.prepare(
        "INSERT INTO sessions (user_id, token_hash, created_at, last_seen_at, device) VALUES (?, ?, ?, ?, ?)"
      ).bind(id, tokenHash, createdAt, createdAt, device)
    ]);

    return json({
      id,
      token,
      name,
      needsOnboarding: false,
      hasPassword: true,
      hasRecoveryKey: true,
      recoveryKey,
      activeDevice: device
    }, 201);
  }

  if (request.method === "POST" && url.pathname === "/api/auth/login") {
    const body = await readJson(request);
    const keys = Object.keys(body);
    if (keys.length !== 2 || typeof body.id !== "string" || typeof body.password !== "string") {
      throw new HttpError(400, "Indiquez votre identifiant unique et votre mot de passe.");
    }
    const id = body.id.trim().toUpperCase();
    if (!USER_ID_PATTERN.test(id) || !body.password.length) throw new HttpError(400, USER_MISSING);

    await assertAuthAllowed(env, id);
    const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
    if (user && !user.password_hash && user.recovery_key_hash) {
      throw new HttpError(
        403,
        "Ce compte utilise encore un ancien mot de passe. Utilisez votre clé de récupération pour en définir un nouveau, ou faites-le depuis votre profil si vous êtes déjà connecté."
      );
    }
    const valid = user && user.password_hash ? await verifyPassword(body.password, user.password_hash) : false;
    if (!valid) {
      await recordAuthFailure(env, id);
      throw new HttpError(401, "Identifiant ou mot de passe incorrect.");
    }

    const session = await env.DB.prepare("SELECT * FROM sessions WHERE user_id = ?").bind(id).first();
    const active = await lastActiveMs(env, user, session);
    if (session && isSessionLive(active)) {
      const device = describeDevice(request);
      await setPendingSecurityAlert(env, id, device);
      await recordAuthFailure(env, id);
      throw new HttpError(
        409,
        "Connexion bloquée : ce compte est déjà connecté sur " + (session.device || "un autre appareil") +
        ". Déconnectez d’abord cette session."
      );
    }

    await clearAuthFailures(env, id);
    const previousDevice = session ? session.device : null;
    const token = createToken();
    const tokenHash = hashToken(token);
    const device = describeDevice(request);
    const current = await replaceSession(env, id, tokenHash, device);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM presence WHERE user_id = ?").bind(id),
      env.DB.prepare("DELETE FROM push_subscriptions WHERE user_id = ?").bind(id),
      env.DB.prepare("UPDATE users SET pending_alert_at = NULL, pending_alert_device = NULL WHERE id = ?").bind(id)
    ]);
    revokeUserSockets(env, ctx, id, "login");

    return json(await sessionResponse(env, user, token, {
      activeDevice: current.device,
      sessionCreatedAt: current.createdAt,
      replacedInactiveSession: Boolean(previousDevice)
    }));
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
    if (!USER_ID_PATTERN.test(id)) throw new HttpError(400, "Indiquez un identifiant unique et une clé de récupération valides.");
    validateRecoveryKey(body.recoveryKey);
    const newPassword = validatePassword(body.newPassword, "Le nouveau mot de passe");

    await assertAuthAllowed(env, id);
    const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
    if (!user || !verifyRecoveryKey(body.recoveryKey, user.recovery_key_hash)) {
      await recordAuthFailure(env, id);
      throw new HttpError(401, "Identifiant ou clé de récupération invalide.");
    }

    await clearAuthFailures(env, id);
    const passwordHash = await hashPassword(newPassword);
    const recoveryKey = createRecoveryKey();
    const recoveryKeyHash = hashRecoveryKey(normalizeRecoveryKey(recoveryKey));
    const token = createToken();
    const tokenHash = hashToken(token);
    const device = describeDevice(request);
    const current = await replaceSession(env, id, tokenHash, device);
    await env.DB.batch([
      env.DB.prepare(
        "UPDATE users SET password_hash = ?, recovery_key_hash = ?, pending_alert_at = NULL, pending_alert_device = NULL WHERE id = ?"
      ).bind(passwordHash, recoveryKeyHash, id),
      env.DB.prepare("DELETE FROM presence WHERE user_id = ?").bind(id),
      env.DB.prepare("DELETE FROM typing_state WHERE from_user = ? OR to_user = ?").bind(id, id),
      env.DB.prepare("DELETE FROM push_subscriptions WHERE user_id = ?").bind(id)
    ]);
    revokeUserSockets(env, ctx, id, "recover");
    const refreshed = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();

    return json(await sessionResponse(env, refreshed, token, {
      recoveryKey,
      activeDevice: current.device,
      sessionCreatedAt: current.createdAt
    }));
  }

  if (request.method === "POST" && url.pathname === "/api/auth/logout") {
    const { userId } = await authenticate(request, env);
    assertNoParameters(await readJson(request));
    await deleteSession(env, userId);
    await clearAuthFailures(env, userId);
    await clearPendingSecurityAlert(env, userId);
    revokeUserSockets(env, ctx, userId, "logout");
    return json({ ok: true });
  }

  if (request.method === "POST" && url.pathname === "/api/auth/logout-others") {
    const { userId } = await authenticate(request, env);
    assertNoParameters(await readJson(request));
    const now = nowIso();
    await env.DB.prepare(
      "UPDATE sessions SET created_at = ?, last_seen_at = ?, device = ? WHERE user_id = ?"
    ).bind(now, now, describeDevice(request), userId).run();
    return json({ ok: true });
  }

  return null;
}
