import { SELF, env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { ORIGIN, api, createAccount, makeFriends, raw } from "./helpers.js";

function base64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function makePushSubscription() {
  const keyPair = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const publicKey = await crypto.subtle.exportKey("raw", keyPair.publicKey);
  return {
    endpoint: "https://fcm.googleapis.com/fcm/send/" + crypto.randomUUID(),
    keys: {
      p256dh: base64url(new Uint8Array(publicKey)),
      auth: base64url(crypto.getRandomValues(new Uint8Array(16)))
    }
  };
}

async function waitFor(predicate, timeoutMs = 2000) {
  const startedAt = Date.now();
  while (!predicate()) {
    if (Date.now() - startedAt > timeoutMs) throw new Error("Condition attendue non satisfaite.");
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

function waitForMessage(socket, predicate, timeoutMs = 3000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.removeEventListener("message", listener);
      reject(new Error("Message WebSocket attendu non reçu."));
    }, timeoutMs);
    function listener(event) {
      let data;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      if (!predicate(data)) return;
      clearTimeout(timer);
      socket.removeEventListener("message", listener);
      resolve(data);
    }
    socket.addEventListener("message", listener);
  });
}

async function openSocket(user) {
  const issued = await api("/api/realtime-ticket", { method: "POST", user, body: {} });
  const response = await SELF.fetch(ORIGIN + "/ws?ticket=" + encodeURIComponent(issued.ticket), {
    headers: { Upgrade: "websocket", Origin: ORIGIN }
  });
  if (response.status !== 101 || !response.webSocket) {
    throw new Error("Échec de l'ouverture WebSocket : " + response.status);
  }
  const socket = response.webSocket;
  socket.accept();
  const hello = await waitForMessage(socket, (data) => data.type === "hello");
  return { socket, hello, issued };
}

describe("temps réel", () => {
  it("refuse une origine ou un ticket invalides", async () => {
    const user = await createAccount();
    const issued = await api("/api/realtime-ticket", { method: "POST", user, body: {} });

    const badOrigin = await SELF.fetch(ORIGIN + "/ws?ticket=" + encodeURIComponent(issued.ticket), {
      headers: { Upgrade: "websocket", Origin: "https://exemple.test" }
    });
    expect(badOrigin.status).toBe(403);

    const missingTicket = await SELF.fetch(ORIGIN + "/ws", {
      headers: { Upgrade: "websocket", Origin: ORIGIN }
    });
    expect(missingTicket.status).toBe(401);
  });

  it("diffuse messages, saisie et accusés entre deux utilisateurs", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);

    const aliceSocket = await openSocket(alice);
    const bobSocket = await openSocket(bob);
    expect(aliceSocket.hello.userId).toBe(alice.id);
    expect(typeof aliceSocket.hello.cursor).toBe("number");

    const incoming = waitForMessage(bobSocket.socket, (data) => data.type === "message:new");
    const sent = await api("/api/messages", {
      method: "POST",
      user: alice,
      body: { to: bob.id, type: "text", content: "salut temps réel" }
    });
    const event = await incoming;
    expect(event.message.id).toBe(sent.message.id);

    const typing = waitForMessage(aliceSocket.socket, (data) => data.type === "typing");
    bobSocket.socket.send(JSON.stringify({ type: "typing", to: alice.id, typing: true }));
    const typingEvent = await typing;
    expect(typingEvent).toMatchObject({ from: bob.id, to: alice.id, typing: true });

    const read = waitForMessage(aliceSocket.socket, (data) => data.type === "messages:read");
    bobSocket.socket.send(JSON.stringify({ type: "read", with: alice.id }));
    const readEvent = await read;
    expect(readEvent.by).toBe(bob.id);
    expect(readEvent.messageIds).toContain(sent.message.id);

    const offline = waitForMessage(aliceSocket.socket, (data) => data.type === "presence" && data.online === false);
    bobSocket.socket.close(1000, "test");
    const presence = await offline;
    expect(presence.userId).toBe(bob.id);

    aliceSocket.socket.close(1000, "test");
  });

  it("n'envoie un push que si l'application n'est plus au premier plan", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);
    const subscription = await makePushSubscription();
    const now = new Date().toISOString();
    await env.DB.prepare(
      "INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)"
    )
      .bind(bob.id, subscription.endpoint, subscription.keys.p256dh, subscription.keys.auth, now, now)
      .run();

    const bobSocket = await openSocket(bob);
    const originalFetch = globalThis.fetch;
    const pushCalls = [];
    globalThis.fetch = async (input, init) => {
      pushCalls.push({ url: String(input), init });
      return new Response(null, { status: 201 });
    };

    try {
      const firstIncoming = waitForMessage(bobSocket.socket, (data) => data.type === "message:new");
      await api("/api/messages", {
        method: "POST",
        user: alice,
        body: { to: bob.id, type: "text", content: "premier plan" }
      });
      await firstIncoming;
      await new Promise((resolve) => setTimeout(resolve, 150));
      expect(pushCalls).toHaveLength(0);

      bobSocket.socket.send(JSON.stringify({ type: "visibility", visible: false }));
      await new Promise((resolve) => setTimeout(resolve, 100));

      const secondIncoming = waitForMessage(bobSocket.socket, (data) => data.type === "message:new");
      const sent2 = await api("/api/messages", {
        method: "POST",
        user: alice,
        body: { to: bob.id, type: "text", content: "arriere plan" }
      });
      const secondEvent = await secondIncoming;
      expect(secondEvent.message.id).toBe(sent2.message.id);
      await waitFor(() => pushCalls.length > 0);
      expect(pushCalls).toHaveLength(1);
      expect(pushCalls[0].url).toBe(subscription.endpoint);
    } finally {
      globalThis.fetch = originalFetch;
      bobSocket.socket.close(1000, "test");
    }
  });

  it("ne diffuse pas la présence d'un utilisateur qui masque sa dernière connexion", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);
    await api("/api/me/last-seen", {
      method: "PATCH",
      user: bob,
      body: { hideLastSeen: true }
    });

    const aliceSocket = await openSocket(alice);
    const presenceEvents = [];
    const onMessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "presence" && data.userId === bob.id) presenceEvents.push(data);
      } catch {
        // Message non JSON ignoré.
      }
    };
    aliceSocket.socket.addEventListener("message", onMessage);
    let bobSocket = null;
    try {
      bobSocket = await openSocket(bob);
      await new Promise((resolve) => setTimeout(resolve, 150));
      expect(presenceEvents).toHaveLength(0);

      const changed = waitForMessage(
        aliceSocket.socket,
        (data) => data.type === "friends:changed" && data.reason === "privacy"
      );
      await api("/api/me/last-seen", {
        method: "PATCH",
        user: bob,
        body: { hideLastSeen: false }
      });
      await changed;
      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(presenceEvents).toHaveLength(0);

      const offline = waitForMessage(
        aliceSocket.socket,
        (data) => data.type === "presence" && data.userId === bob.id && data.online === false
      );
      bobSocket.socket.close(1000, "test");
      await offline;
    } finally {
      aliceSocket.socket.removeEventListener("message", onMessage);
      if (bobSocket) {
        try {
          bobSocket.socket.close(1000, "test");
        } catch {
          // Déjà fermé.
        }
      }
      aliceSocket.socket.close(1000, "test");
    }
  });

  it("consomme un ticket une seule fois", async () => {
    const user = await createAccount();
    const issued = await api("/api/realtime-ticket", { method: "POST", user, body: {} });
    const first = await SELF.fetch(ORIGIN + "/ws?ticket=" + encodeURIComponent(issued.ticket), {
      headers: { Upgrade: "websocket", Origin: ORIGIN }
    });
    expect(first.status).toBe(101);
    first.webSocket.accept();
    first.webSocket.close(1000, "test");

    const second = await raw("/ws?ticket=" + encodeURIComponent(issued.ticket), {
      headers: { Upgrade: "websocket", Origin: ORIGIN }
    });
    expect(second.status).toBe(401);
  });

  it("relaie le clientId sur message:new pour réconcilier les messages optimistes", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);

    const aliceSocket = await openSocket(alice);
    const senderEcho = waitForMessage(aliceSocket.socket, (data) => data.type === "message:new");
    const sent = await api("/api/messages", {
      method: "POST",
      user: alice,
      body: {
        to: bob.id,
        type: "text",
        content: "message avec clientId",
        clientId: "temp-12345-abc"
      }
    });
    const event = await senderEcho;
    expect(event.message.id).toBe(sent.message.id);
    expect(event.clientId).toBe("temp-12345-abc");

    aliceSocket.socket.close(1000, "test");
  });
});
