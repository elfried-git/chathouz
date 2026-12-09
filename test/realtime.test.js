import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { ORIGIN, api, createAccount, makeFriends, raw } from "./helpers.js";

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
    expect(event.message.content).toBe("salut temps réel");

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
});
