import { describe, expect, it } from "vitest";
import { api, createAccount, makeFriends, raw } from "./helpers.js";

describe("confidentialité de la dernière connexion", () => {
  it("est visible par défaut et se synchronise avec le compte", async () => {
    const alice = await createAccount();
    const initial = await api("/api/me", { user: alice });
    expect(initial.hideLastSeen).toBe(false);

    const hidden = await api("/api/me/last-seen", {
      method: "PATCH",
      user: alice,
      body: { hideLastSeen: true }
    });
    expect(hidden.hideLastSeen).toBe(true);
    expect((await api("/api/me", { user: alice })).hideLastSeen).toBe(true);

    await api("/api/auth/logout", { method: "POST", user: alice, body: {} });
    const login = await api("/api/auth/login", {
      method: "POST",
      body: { id: alice.id, password: alice.password }
    });
    expect(login.hideLastSeen).toBe(true);
    expect((await api("/api/me", { user: login })).hideLastSeen).toBe(true);
  });

  it("masque le statut en ligne aux amis et aux autres utilisateurs", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    const stranger = await createAccount();
    await makeFriends(alice, bob);
    await api("/api/presence", { method: "POST", user: alice, body: {} });

    const bobListBefore = await api("/api/friend-requests", { user: bob });
    const friendBefore = bobListBefore.friends.find((friend) => friend.id === alice.id);
    expect(friendBefore.hideLastSeen).toBe(false);
    expect(friendBefore.isOnline).toBe(true);
    const bobProfileBefore = await api("/api/users/" + encodeURIComponent(alice.id), { user: bob });
    expect(bobProfileBefore.hideLastSeen).toBe(false);
    expect(bobProfileBefore.isOnline).toBe(true);

    await api("/api/me/last-seen", {
      method: "PATCH",
      user: alice,
      body: { hideLastSeen: true }
    });

    const bobListHidden = await api("/api/friend-requests", { user: bob });
    const friendHidden = bobListHidden.friends.find((friend) => friend.id === alice.id);
    expect(friendHidden.hideLastSeen).toBe(true);
    expect(friendHidden.isOnline).toBe(false);
    const bobProfileHidden = await api("/api/users/" + encodeURIComponent(alice.id), { user: bob });
    expect(bobProfileHidden.hideLastSeen).toBe(true);
    expect(bobProfileHidden.isOnline).toBe(false);

    const strangerProfile = await api("/api/users/" + encodeURIComponent(alice.id), { user: stranger });
    expect(strangerProfile.isOnline).toBe(false);
    expect(strangerProfile.hideLastSeen).toBe(false);

    await api("/api/presence", { method: "POST", user: alice, body: {} });
    const afterHeartbeat = await api("/api/friend-requests", { user: bob });
    expect(afterHeartbeat.friends.find((friend) => friend.id === alice.id).isOnline).toBe(false);

    await api("/api/me/last-seen", {
      method: "PATCH",
      user: alice,
      body: { hideLastSeen: false }
    });
    const bobListVisible = await api("/api/friend-requests", { user: bob });
    const friendVisible = bobListVisible.friends.find((friend) => friend.id === alice.id);
    expect(friendVisible.hideLastSeen).toBe(false);
    expect(friendVisible.isOnline).toBe(true);
  });

  it("refuse une valeur invalide", async () => {
    const alice = await createAccount();
    for (const body of [{ hideLastSeen: "oui" }, {}, { hideLastSeen: true, extra: 1 }]) {
      const invalid = await raw("/api/me/last-seen", {
        method: "PATCH",
        user: alice,
        body
      });
      expect(invalid.status).toBe(400);
    }
    const unauthenticated = await raw("/api/me/last-seen", {
      method: "PATCH",
      body: { hideLastSeen: true }
    });
    expect(unauthenticated.status).toBe(401);
  });
});
