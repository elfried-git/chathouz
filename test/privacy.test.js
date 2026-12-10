import { describe, expect, it } from "vitest";
import { api, createAccount, makeFriends, raw } from "./helpers.js";

describe("protection de l’écran", () => {
  it("est désactivée par défaut et se synchronise sur le compte", async () => {
    const alice = await createAccount();
    const initial = await api("/api/me", { user: alice });
    expect(initial.screenProtection).toBe(false);

    const enabled = await api("/api/me/privacy", {
      method: "PATCH",
      user: alice,
      body: { screenProtection: true }
    });
    expect(enabled.screenProtection).toBe(true);

    const updated = await api("/api/me", { user: alice });
    expect(updated.screenProtection).toBe(true);
  });

  it("protège la conversation pour les deux participants", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);

    await api("/api/me/privacy", {
      method: "PATCH",
      user: alice,
      body: { screenProtection: true }
    });

    const bobFriends = await api("/api/friend-requests", { user: bob });
    expect(bobFriends.friends.find((friend) => friend.id === alice.id).screenProtection).toBe(true);

    const bobConversation = await api("/api/messages?with=" + encodeURIComponent(alice.id), { user: bob });
    expect(bobConversation.screenProtection).toBe(true);

    const aliceConversation = await api("/api/messages?with=" + encodeURIComponent(bob.id), { user: alice });
    expect(aliceConversation.screenProtection).toBe(true);

    await api("/api/me/privacy", {
      method: "PATCH",
      user: alice,
      body: { screenProtection: false }
    });
    const afterDisable = await api("/api/messages?with=" + encodeURIComponent(alice.id), { user: bob });
    expect(afterDisable.screenProtection).toBe(false);
  });

  it("refuse une valeur invalide", async () => {
    const alice = await createAccount();
    const invalid = await raw("/api/me/privacy", {
      method: "PATCH",
      user: alice,
      body: { screenProtection: "oui" }
    });
    expect(invalid.status).toBe(400);
  });
});
