import assert from "node:assert/strict";
import WebSocket from "ws";

const base = (process.argv[2] || process.env.CHATHOUZ_URL || "http://127.0.0.1:8787").replace(/\/$/, "");
const wsBase = base.replace(/^http/, "ws");
const runId = Date.now().toString(36);

async function api(path, { method = "GET", body, user } = {}) {
  const headers = {};
  if (user) {
    headers["x-user-id"] = user.id;
    headers.authorization = "Bearer " + user.token;
  }
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetch(base + "/api" + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await response.text();
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }
  if (!response.ok) {
    throw new Error(method + " " + path + " -> " + response.status + " " + text);
  }
  return parsed;
}

function waitFor(client, predicate, label, timeoutMs = 6000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const index = client.waiters.indexOf(entry);
      if (index >= 0) client.waiters.splice(index, 1);
      reject(new Error("Délai dépassé en attendant : " + label));
    }, timeoutMs);
    const entry = {
      predicate,
      resolve: (event) => {
        clearTimeout(timer);
        resolve(event);
      }
    };
    const queuedIndex = client.queue.findIndex(predicate);
    if (queuedIndex >= 0) {
      const event = client.queue.splice(queuedIndex, 1)[0];
      clearTimeout(timer);
      resolve(event);
      return;
    }
    client.waiters.push(entry);
  });
}

async function openClient(user) {
  const issued = await api("/realtime-ticket", { method: "POST", user, body: {} });
  const socket = new WebSocket(wsBase + "/ws?ticket=" + encodeURIComponent(issued.ticket), {
    headers: { Origin: base }
  });
  const client = { socket, queue: [], waiters: [] };

  socket.on("message", (raw) => {
    let event;
    try {
      event = JSON.parse(raw.toString());
    } catch {
      return;
    }
    const index = client.waiters.findIndex((waiter) => waiter.predicate(event));
    if (index >= 0) {
      client.waiters.splice(index, 1)[0].resolve(event);
    } else {
      client.queue.push(event);
    }
  });

  await new Promise((resolve, reject) => {
    socket.once("open", resolve);
    socket.once("error", reject);
  });
  const hello = await waitFor(client, (event) => event.type === "hello", "hello");
  assert.equal(hello.userId, user.id, "hello doit porter l'identifiant courant");
  return client;
}

async function createUser(label) {
  const password = "smoke-pass-123";
  const account = await api("/users", {
    method: "POST",
    body: { name: label + " " + runId, password }
  });
  return { id: account.id, token: account.token, password };
}

async function main() {
  console.log("Cible :", base);
  const health = await api("/health");
  assert.equal(health.ok, true, "le Worker doit répondre sur /api/health");

  const alice = await createUser("Smoke Alice");
  const bob = await createUser("Smoke Bob");
  console.log("Comptes :", alice.id, bob.id);

  const request = await api("/friend-requests", {
    method: "POST",
    user: alice,
    body: { to: bob.id }
  });
  await api("/friend-requests/" + request.request.id + "/accept", {
    method: "POST",
    user: bob,
    body: {}
  });

  const aliceClient = await openClient(alice);
  const bobClient = await openClient(bob);
  console.log("WebSockets ouverts et hello reçus.");

  const incoming = waitFor(bobClient, (event) => event.type === "message:new", "message:new");
  const sent = await api("/messages", {
    method: "POST",
    user: alice,
    body: { to: bob.id, type: "text", content: "message du smoke test " + runId }
  });
  const messageEvent = await incoming;
  assert.equal(messageEvent.message.id, sent.message.id, "l'identifiant du message doit correspondre");
  console.log("Message instantané reçu.");

  const typing = waitFor(aliceClient, (event) => event.type === "typing", "typing");
  bobClient.socket.send(JSON.stringify({ type: "typing", to: alice.id, typing: true }));
  const typingEvent = await typing;
  assert.equal(typingEvent.from, bob.id);
  assert.equal(typingEvent.typing, true);
  console.log("Saisie instantanée reçue.");

  const receipt = waitFor(aliceClient, (event) => event.type === "messages:read", "messages:read");
  bobClient.socket.send(JSON.stringify({ type: "read", with: alice.id }));
  const receiptEvent = await receipt;
  assert.equal(receiptEvent.by, bob.id);
  assert.ok(receiptEvent.messageIds.includes(sent.message.id), "l'accusé doit viser le message envoyé");
  console.log("Accusé de lecture reçu.");

  const offline = waitFor(
    aliceClient,
    (event) => event.type === "presence" && event.userId === bob.id && event.online === false,
    "presence hors ligne"
  );
  bobClient.socket.close(1000, "smoke");
  await offline;
  console.log("Présence hors ligne reçue.");

  aliceClient.socket.close(1000, "smoke");
  console.log("Smoke test temps réel réussi.");
}

main().catch((error) => {
  console.error("Smoke test échoué :", error.message);
  if (/REALTIME_TICKET_SECRET|Ticket temps réel/.test(error.message)) {
    console.error("Vérifiez que .dev.vars contient REALTIME_TICKET_SECRET et MEDIA_SIGNING_SECRET.");
  }
  process.exitCode = 1;
});
