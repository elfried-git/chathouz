import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { getUnreadTotal } from "../src/db.js";
import { api, createAccount, makeFriends, raw, sendMessage } from "./helpers.js";

function conversation(user, contact) {
  return api("/api/messages?with=" + encodeURIComponent(contact.id), { user });
}

describe("messages", () => {
  it("envoie, synchronise et accuse réception", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);

    const first = await sendMessage(alice, bob, "bonjour");
    const second = await sendMessage(alice, bob, "ça va ?");
    expect(first.id).toBeTruthy();

    const bobInitial = await conversation(bob, alice);
    expect(bobInitial.messages).toHaveLength(2);
    expect(bobInitial.messages.every((m) => m.type === "text" && m.id)).toBe(true);
    expect(bobInitial.cursor).toBeGreaterThanOrEqual(2);

    const third = await sendMessage(alice, bob, "troisième");
    const incremental = await api(
      "/api/messages?with=" + encodeURIComponent(alice.id) + "&afterRevision=" + bobInitial.cursor,
      { user: bob }
    );
    expect(incremental.messages.some((message) => message.id === third.id)).toBe(true);

    const receipts = await api(
      "/api/messages?with=" + encodeURIComponent(bob.id) + "&afterRevision=0",
      { user: alice }
    );
    const firstSeen = receipts.messages.find((message) => message.id === first.id);
    expect(firstSeen.readAt).toBeTruthy();
    const secondSeen = receipts.messages.find((message) => message.id === second.id);
    expect(secondSeen.readAt).toBeTruthy();
  });

  it("compte les messages non lus du destinataire", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);

    await sendMessage(alice, bob, "premier non lu");
    await sendMessage(alice, bob, "deuxième non lu");
    expect(await getUnreadTotal(env.DB, bob.id)).toBe(2);

    const friends = await api("/api/friend-requests", { user: bob });
    expect(friends.friends.find((friend) => friend.id === alice.id).unreadCount).toBe(2);

    await conversation(bob, alice);
    expect(await getUnreadTotal(env.DB, bob.id)).toBe(0);
  });

  it("ignore les non-lus d’un ami retiré", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);
    await sendMessage(alice, bob, "message orphelin");

    expect(await getUnreadTotal(env.DB, bob.id)).toBe(1);
    await api("/api/friends/" + encodeURIComponent(alice.id), { method: "DELETE", user: bob });
    expect(await getUnreadTotal(env.DB, bob.id)).toBe(0);
  });

  it("modifie un message texte récent puis refuse au-delà de 20 minutes", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);
    const message = await sendMessage(alice, bob, "version 1");

    const edited = await api("/api/messages/" + message.id, {
      method: "PATCH",
      user: alice,
      body: { content: "version 2" }
    });
    expect(edited.message.content).toBe("version 2");
    expect(edited.message.updatedAt).toBeTruthy();

    await env.DB.prepare("UPDATE messages SET created_at = ? WHERE id = ?")
      .bind(new Date(Date.now() - 25 * 60 * 1000).toISOString(), message.id)
      .run();
    const tooLate = await raw("/api/messages/" + message.id, {
      method: "PATCH",
      user: alice,
      body: { content: "version 3" }
    });
    expect(tooLate.status).toBe(409);
  });

  it("supprime un message et renvoie un tombstone en synchronisation", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);
    const message = await sendMessage(alice, bob, "à supprimer");

    const before = await conversation(bob, alice);
    const deleted = await api("/api/messages/" + message.id, { method: "DELETE", user: alice });
    expect(deleted.deleted).toBe(true);

    const initial = await conversation(bob, alice);
    expect(initial.messages.some((entry) => entry.id === message.id)).toBe(false);

    const sync = await api(
      "/api/messages?with=" + encodeURIComponent(alice.id) + "&afterRevision=" + before.cursor,
      { user: bob }
    );
    expect(sync.messages).toContainEqual({ id: message.id, deleted: true });
  });

  it("bascule une réaction unique par utilisateur", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);
    const message = await sendMessage(alice, bob, "réagis");

    const added = await api("/api/messages/" + message.id + "/reactions", {
      method: "POST",
      user: bob,
      body: { emoji: "❤️" }
    });
    expect(added.message.reactions["❤️"]).toContain(bob.id);

    const replacement = await api("/api/messages/" + message.id + "/reactions", {
      method: "POST",
      user: bob,
      body: { emoji: "🔥" }
    });
    expect(replacement.message.reactions["🔥"]).toContain(bob.id);
    expect(replacement.message.reactions["❤️"]).toBeUndefined();

    const otherUser = await api("/api/messages/" + message.id + "/reactions", {
      method: "POST",
      user: alice,
      body: { emoji: "❤️" }
    });
    expect(otherUser.message.reactions["❤️"]).toContain(alice.id);
    expect(otherUser.message.reactions["🔥"]).toContain(bob.id);

    const removed = await api("/api/messages/" + message.id + "/reactions", {
      method: "POST",
      user: bob,
      body: { emoji: "🔥" }
    });
    expect(removed.message.reactions["❤️"]).toContain(alice.id);
    expect(removed.message.reactions["🔥"]).toBeUndefined();
  });

  it("partage l'état de saisie entre amis", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);

    await api("/api/typing", { method: "POST", user: alice, body: { to: bob.id, typing: true } });
    const typing = await api("/api/typing?with=" + encodeURIComponent(alice.id), { user: bob });
    expect(typing.typing).toBe(true);

    await api("/api/typing", { method: "POST", user: alice, body: { to: bob.id, typing: false } });
    const stopped = await api("/api/typing?with=" + encodeURIComponent(alice.id), { user: bob });
    expect(stopped.typing).toBe(false);
  });

  it("refuse les conversations sans amitié", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    const stranger = await createAccount();

    const receive = await raw("/api/messages?with=" + encodeURIComponent(bob.id), { user: alice });
    expect(receive.status).toBe(403);

    const send = await raw("/api/messages", {
      method: "POST",
      user: alice,
      body: { to: bob.id, type: "text", content: "coucou" }
    });
    expect(send.status).toBe(403);

    const self = await raw("/api/messages", {
      method: "POST",
      user: alice,
      body: { to: alice.id, type: "text", content: "moi" }
    });
    expect(self.status).toBe(400);

    await makeFriends(alice, bob);
    const intruder = await raw("/api/messages?with=" + encodeURIComponent(bob.id), { user: stranger });
    expect(intruder.status).toBe(403);
  });
});
