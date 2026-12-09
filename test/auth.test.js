import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { api, createAccount, createAnonymousAccount, raw } from "./helpers.js";

describe("comptes", () => {
  it("crée un compte anonyme puis le configure", async () => {
    const anonymous = await createAnonymousAccount();
    expect(anonymous.id).toMatch(/^CH-[A-Z0-9]{6}$/);
    expect(anonymous.needsOnboarding).toBe(true);
    expect(anonymous.hasPassword).toBe(false);

    const me = await api("/api/me", { user: { id: anonymous.id, token: anonymous.token } });
    expect(me.needsOnboarding).toBe(true);

    const updated = await api("/api/me", {
      method: "PATCH",
      user: { id: anonymous.id, token: anonymous.token },
      body: { name: "Ada" }
    });
    expect(updated.name).toBe("Ada");
    expect(updated.needsOnboarding).toBe(false);
  });

  it("crée un compte complet avec clé de récupération", async () => {
    const user = await createAccount({ name: "Grace Hopper" });
    expect(user.id).toMatch(/^CH-[A-Z0-9]{6}$/);
    expect(user.recoveryKey).toMatch(/^[A-Z0-9]{4}(-[A-Z0-9]{4}){3}$/);

    const me = await api("/api/me", { user });
    expect(me.name).toBe("Grace Hopper");
    expect(me.hasPassword).toBe(true);
    expect(me.hasRecoveryKey).toBe(true);
  });

  it("bloque une seconde connexion quand la session est active", async () => {
    const user = await createAccount();
    const blocked = await raw("/api/auth/login", {
      method: "POST",
      body: { id: user.id, password: user.password }
    });
    expect(blocked.status).toBe(409);
    expect(blocked.body.error).toContain("déjà connecté");
  });

  it("autorise une nouvelle connexion après déconnexion", async () => {
    const user = await createAccount();
    await api("/api/auth/logout", { method: "POST", user, body: {} });
    const login = await api("/api/auth/login", {
      method: "POST",
      body: { id: user.id, password: user.password }
    });
    expect(login.token).not.toBe(user.token);

    const oldSession = await raw("/api/me", { user });
    expect(oldSession.status).toBe(401);
    const fresh = await api("/api/me", { user: { id: user.id, token: login.token } });
    expect(fresh.id).toBe(user.id);
  });

  it("refuse un mauvais mot de passe", async () => {
    const user = await createAccount();
    const failed = await raw("/api/auth/login", {
      method: "POST",
      body: { id: user.id, password: "mauvais-mot-de-passe" }
    });
    expect(failed.status).toBe(401);
  });

  it("oriente vers la clé de récupération quand le mot de passe legacy est désactivé", async () => {
    const user = await createAccount();
    await env.DB.prepare("UPDATE users SET password_hash = NULL WHERE id = ?").bind(user.id).run();
    const failed = await raw("/api/auth/login", {
      method: "POST",
      body: { id: user.id, password: user.password }
    });
    expect(failed.status).toBe(403);
    expect(failed.body.error).toContain("clé de récupération");
  });

  it("récupère un compte avec la clé de récupération", async () => {
    const user = await createAccount();
    const recovered = await api("/api/auth/recover", {
      method: "POST",
      body: {
        id: user.id,
        recoveryKey: user.recoveryKey,
        newPassword: "nouveau-mot-de-passe"
      }
    });
    expect(recovered.token).not.toBe(user.token);
    expect(recovered.recoveryKey).not.toBe(user.recoveryKey);

    const oldSession = await raw("/api/me", { user });
    expect(oldSession.status).toBe(401);
    const session = await api("/api/me", { user: { id: user.id, token: recovered.token } });
    expect(session.id).toBe(user.id);
  });
});
