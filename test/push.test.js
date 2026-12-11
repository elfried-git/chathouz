import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { getVapidConfig, normalizePayload, sendPushToUser } from "../src/push.js";
import { api, createAccount, raw } from "./helpers.js";

function base64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function makeSubscription(endpoint = "https://fcm.googleapis.com/fcm/send/" + crypto.randomUUID()) {
  const keyPair = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const publicKey = await crypto.subtle.exportKey("raw", keyPair.publicKey);
  return {
    endpoint,
    keys: {
      p256dh: base64url(new Uint8Array(publicKey)),
      auth: base64url(crypto.getRandomValues(new Uint8Array(16)))
    }
  };
}

async function storeSubscription(userId, subscription, updatedAt = new Date().toISOString()) {
  await env.DB.prepare(
    "INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)"
  )
    .bind(userId, subscription.endpoint, subscription.keys.p256dh, subscription.keys.auth, updatedAt, updatedAt)
    .run();
}

async function subscriptionRow(userId) {
  return env.DB.prepare("SELECT * FROM push_subscriptions WHERE user_id = ?").bind(userId).first();
}

async function withFetch(handler, run) {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (input, init) => {
    calls.push({ url: String(input), init });
    return handler(input, init);
  };
  try {
    return { result: await run(), calls };
  } finally {
    globalThis.fetch = originalFetch;
  }
}

describe("configuration VAPID", () => {
  it("refuse une configuration incomplète ou invalide", () => {
    expect(getVapidConfig({})).toBeNull();
    expect(getVapidConfig({ VAPID_PUBLIC_KEY: "abc", VAPID_PRIVATE_KEY: "def", VAPID_SUBJECT: "mailto:a@b.c" })).toBeNull();
    expect(
      getVapidConfig({
        VAPID_PUBLIC_KEY: "A".repeat(87),
        VAPID_PRIVATE_KEY: "B".repeat(43),
        VAPID_SUBJECT: "ftp://example.com"
      })
    ).toBeNull();
  });

  it("expose la clé publique sans authentification", async () => {
    const result = await raw("/api/push/public-key");
    expect(result.status).toBe(200);
    expect(result.body.publicKey).toBe(env.VAPID_PUBLIC_KEY);
    expect(result.response.headers.get("Cache-Control")).toContain("max-age=300");
  });
});

describe("abonnements push", () => {
  it("refuse une requête non authentifiée", async () => {
    const subscription = await makeSubscription();
    const result = await raw("/api/push/subscription", { method: "POST", body: subscription });
    expect(result.status).toBe(401);
  });

  it("refuse les endpoints et les clés invalides", async () => {
    const user = await createAccount();
    const subscription = await makeSubscription();

    const badHost = await raw("/api/push/subscription", {
      method: "POST",
      user,
      body: { ...subscription, endpoint: "https://example.com/push" }
    });
    expect(badHost.status).toBe(400);

    const plainHttp = await raw("/api/push/subscription", {
      method: "POST",
      user,
      body: { ...subscription, endpoint: subscription.endpoint.replace("https:", "http:") }
    });
    expect(plainHttp.status).toBe(400);

    const badKeys = await raw("/api/push/subscription", {
      method: "POST",
      user,
      body: { ...subscription, keys: { p256dh: "abc", auth: "def" } }
    });
    expect(badKeys.status).toBe(400);

    const extraField = await raw("/api/push/subscription", {
      method: "POST",
      user,
      body: { ...subscription, extra: true }
    });
    expect(extraField.status).toBe(400);
  });

  it("enregistre un abonnement puis le remplace", async () => {
    const user = await createAccount();
    const first = await makeSubscription();
    const created = await raw("/api/push/subscription", { method: "POST", user, body: first });
    expect(created.status).toBe(200);
    expect(created.body).toEqual({ ok: true });
    expect((await subscriptionRow(user.id)).endpoint).toBe(first.endpoint);

    const second = await makeSubscription();
    await api("/api/push/subscription", { method: "POST", user, body: second });
    const rows = await env.DB.prepare("SELECT endpoint FROM push_subscriptions WHERE user_id = ?")
      .bind(user.id)
      .all();
    expect(rows.results).toHaveLength(1);
    expect(rows.results[0].endpoint).toBe(second.endpoint);
  });

  it("réattribue un endpoint à un seul utilisateur", async () => {
    const first = await createAccount();
    const second = await createAccount();
    const subscription = await makeSubscription();

    await api("/api/push/subscription", { method: "POST", user: first, body: subscription });
    await api("/api/push/subscription", { method: "POST", user: second, body: subscription });

    expect(await subscriptionRow(first.id)).toBeNull();
    expect((await subscriptionRow(second.id)).endpoint).toBe(subscription.endpoint);
    const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM push_subscriptions WHERE endpoint = ?")
      .bind(subscription.endpoint)
      .first();
    expect(count.total).toBe(1);
  });

  it("supprime uniquement l’abonnement de l’appelant", async () => {
    const first = await createAccount();
    const second = await createAccount();
    const firstSubscription = await makeSubscription();
    const secondSubscription = await makeSubscription();
    await api("/api/push/subscription", { method: "POST", user: first, body: firstSubscription });
    await api("/api/push/subscription", { method: "POST", user: second, body: secondSubscription });

    const wrongEndpoint = await raw("/api/push/subscription", {
      method: "DELETE",
      user: first,
      body: { endpoint: secondSubscription.endpoint }
    });
    expect(wrongEndpoint.status).toBe(204);
    expect(await subscriptionRow(second.id)).not.toBeNull();

    const deleted = await raw("/api/push/subscription", {
      method: "DELETE",
      user: first,
      body: { endpoint: firstSubscription.endpoint }
    });
    expect(deleted.status).toBe(204);
    expect(await subscriptionRow(first.id)).toBeNull();

    const again = await raw("/api/push/subscription", {
      method: "DELETE",
      user: first,
      body: { endpoint: firstSubscription.endpoint }
    });
    expect(again.status).toBe(204);
  });

  it("nettoie l’abonnement à la déconnexion et à la reconnexion", async () => {
    const user = await createAccount();
    const onLogout = await makeSubscription();
    await storeSubscription(user.id, onLogout);

    await api("/api/auth/logout", { method: "POST", user, body: {} });
    expect(await subscriptionRow(user.id)).toBeNull();

    const onLogin = await makeSubscription();
    await storeSubscription(user.id, onLogin);
    const login = await api("/api/auth/login", {
      method: "POST",
      body: { id: user.id, password: user.password }
    });
    expect(await subscriptionRow(user.id)).toBeNull();

    const stillValid = await raw("/api/me", { user: { id: user.id, token: login.token } });
    expect(stillValid.status).toBe(200);
  });

  it("conserve l’abonnement lors d’une déconnexion des autres appareils", async () => {
    const user = await createAccount();
    const subscription = await makeSubscription();
    await storeSubscription(user.id, subscription);

    await api("/api/auth/logout-others", { method: "POST", user, body: {} });
    expect((await subscriptionRow(user.id)).endpoint).toBe(subscription.endpoint);
  });
});

describe("contenu des notifications", () => {
  it("normalise le compteur de messages non lus", () => {
    expect(normalizePayload({ title: "Test", unread: 4 })).toMatchObject({ unread: 4 });
    expect(normalizePayload({ title: "Test", unread: "4" })).toMatchObject({ unread: 4 });
    expect(normalizePayload({ title: "Test", unread: 100000 })).toMatchObject({ unread: 9999 });
    expect(normalizePayload({ title: "Test", unread: 0 })).not.toHaveProperty("unread");
    expect(normalizePayload({ title: "Test", unread: -1 })).not.toHaveProperty("unread");
    expect(normalizePayload({ title: "Test", unread: 1.5 })).not.toHaveProperty("unread");
    expect(normalizePayload({ title: "Test", unread: "beaucoup" })).not.toHaveProperty("unread");
    expect(normalizePayload({ title: "Test", silent: true })).toMatchObject({ silent: true });
    expect(normalizePayload({ title: "Test", silent: false })).not.toHaveProperty("silent");
  });
});

describe("envoi des notifications", () => {
  it("ignore un utilisateur sans abonnement", async () => {
    const user = await createAccount();
    const { result, calls } = await withFetch(
      () => new Response(null, { status: 201 }),
      () => sendPushToUser(env, user.id, { title: "Test" })
    );
    expect(result).toBe(false);
    expect(calls).toHaveLength(0);
  });

  it("refuse un contenu inexploitable sans appeler le service push", async () => {
    const user = await createAccount();
    const subscription = await makeSubscription();
    await storeSubscription(user.id, subscription);

    const { result, calls } = await withFetch(
      () => new Response(null, { status: 201 }),
      () => sendPushToUser(env, user.id, { title: "   " })
    );
    expect(result).toBe(false);
    expect(calls).toHaveLength(0);
  });

  it("envoie la notification avec un contenu normalisé", async () => {
    const user = await createAccount();
    const subscription = await makeSubscription();
    await storeSubscription(user.id, subscription);

    const { result, calls } = await withFetch(
      () => new Response(null, { status: 201 }),
      () =>
        sendPushToUser(env, user.id, {
          title: "  Ada   Lovelace ",
          body: "message",
          url: "https://evil.example/?chat=CH-ABC123",
          tag: "chathouz-CH-ABC123"
        })
    );

    expect(result).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(subscription.endpoint);
    expect(calls[0].init.headers["TTL"]).toBe("3600");
    expect(calls[0].init.headers["Urgency"]).toBe("high");
  });

  it("supprime un abonnement définitivement expiré", async () => {
    const user = await createAccount();
    const subscription = await makeSubscription();
    await storeSubscription(user.id, subscription, new Date(Date.now() - 10 * 60 * 1000).toISOString());

    const { result } = await withFetch(
      () => new Response(null, { status: 410 }),
      () => sendPushToUser(env, user.id, { title: "Test" })
    );

    expect(result).toBe(false);
    expect(await subscriptionRow(user.id)).toBeNull();
  });

  it("conserve temporairement un abonnement tout juste créé", async () => {
    const user = await createAccount();
    const subscription = await makeSubscription();
    await storeSubscription(user.id, subscription);

    const { result } = await withFetch(
      () => new Response(null, { status: 410 }),
      () => sendPushToUser(env, user.id, { title: "Test" })
    );

    expect(result).toBe(false);
    expect((await subscriptionRow(user.id)).endpoint).toBe(subscription.endpoint);
  });
});
