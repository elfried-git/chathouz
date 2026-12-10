import { describe, expect, it } from "vitest";
import { api, createAccount, makeFriends, raw } from "./helpers.js";

describe("demandes d'amitié", () => {
  it("envoie, accepte et affiche une demande", async () => {
    const alice = await createAccount({ name: "Alice" });
    const bob = await createAccount({ name: "Bob" });

    const created = await api("/api/friend-requests", {
      method: "POST",
      user: alice,
      body: { to: bob.id }
    });
    expect(created.request.status).toBe("pending");

    const duplicate = await raw("/api/friend-requests", {
      method: "POST",
      user: alice,
      body: { to: bob.id }
    });
    expect(duplicate.status).toBe(409);

    const pending = await api("/api/friend-requests", { user: bob });
    expect(pending.incoming.some((request) => request.id === created.request.id)).toBe(true);
    expect(pending.friends.some((friend) => friend.id === alice.id)).toBe(false);

    await api("/api/friend-requests/" + created.request.id + "/accept", {
      method: "POST",
      user: bob,
      body: {}
    });

    const accepted = await api("/api/friend-requests", { user: alice });
    expect(accepted.friends.some((friend) => friend.id === bob.id)).toBe(true);
    expect(accepted.outgoing.some((request) => request.id === created.request.id)).toBe(false);
  });

  it("annule une demande en attente", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    const created = await api("/api/friend-requests", {
      method: "POST",
      user: alice,
      body: { to: bob.id }
    });

    const cancelled = await raw("/api/friend-requests/" + created.request.id, {
      method: "DELETE",
      user: alice
    });
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.ok).toBe(true);

    const list = await api("/api/friend-requests", { user: alice });
    expect(list.outgoing.some((request) => request.id === created.request.id)).toBe(false);
  });

  it("propose les nouveaux comptes en suggestion", async () => {
    const alice = await createAccount();
    const candidate = await createAccount();
    const list = await api("/api/friend-requests", { user: alice });
    expect(list.suggestions.some((suggestion) => suggestion.id === candidate.id)).toBe(true);
  });

  it("bloque, coupe la conversation puis débloque", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);

    const blocked = await raw("/api/blocks", {
      method: "POST",
      user: alice,
      body: { userId: bob.id }
    });
    expect(blocked.status).toBe(200);

    const conversation = await raw("/api/messages?with=" + encodeURIComponent(bob.id), { user: alice });
    expect(conversation.status).toBe(403);

    const list = await api("/api/blocks", { user: alice });
    expect(list.blocks.some((entry) => entry.id === bob.id)).toBe(true);

    const unblocked = await api("/api/blocks/" + encodeURIComponent(bob.id), {
      method: "DELETE",
      user: alice
    });
    expect(unblocked.unblocked).toBe(true);

    const after = await api("/api/friend-requests", { user: alice });
    expect(after.outgoing.some((request) => request.userId === bob.id)).toBe(false);

    const bobList = await api("/api/friend-requests", { user: bob });
    expect(bobList.incoming.some((request) => request.userId === alice.id)).toBe(false);
  });

  it("retire un ami", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);

    const removed = await raw("/api/friends/" + encodeURIComponent(bob.id), {
      method: "DELETE",
      user: alice
    });
    expect(removed.status).toBe(200);

    const conversation = await raw("/api/messages?with=" + encodeURIComponent(bob.id), { user: alice });
    expect(conversation.status).toBe(403);
  });
});
