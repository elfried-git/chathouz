import { describe, expect, it } from "vitest";
import { api, createAccount, makeFriends, raw } from "./helpers.js";

describe("profil", () => {
  it("enregistre, normalise et efface une bio", async () => {
    const alice = await createAccount();

    const initial = await api("/api/me", { user: alice });
    expect(initial.bio).toBeNull();

    const saved = await api("/api/me/bio", {
      method: "PATCH",
      user: alice,
      body: { bio: "  J’aime   les longues promenades.  " }
    });
    expect(saved.bio).toBe("J’aime les longues promenades.");

    const me = await api("/api/me", { user: alice });
    expect(me.bio).toBe("J’aime les longues promenades.");

    const cleared = await api("/api/me/bio", {
      method: "PATCH",
      user: alice,
      body: { bio: "   " }
    });
    expect(cleared.bio).toBeNull();
    expect((await api("/api/me", { user: alice })).bio).toBeNull();
  });

  it("limite la bio à 160 caractères et refuse les corps invalides", async () => {
    const alice = await createAccount();
    const max = "a".repeat(160);
    expect((await api("/api/me/bio", { method: "PATCH", user: alice, body: { bio: max } })).bio).toBe(max);

    const tooLong = await raw("/api/me/bio", {
      method: "PATCH",
      user: alice,
      body: { bio: "a".repeat(161) }
    });
    expect(tooLong.status).toBe(400);

    for (const body of [{ bio: 42 }, { bio: "ligne\nsuivante" }, { bio: "ok", extra: true }, {}]) {
      const rejected = await raw("/api/me/bio", { method: "PATCH", user: alice, body });
      expect(rejected.status).toBe(400);
    }
  });

  it("réserve la bio aux amis et la retire après suppression de l’amitié", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    const stranger = await createAccount();
    await makeFriends(alice, bob);
    await api("/api/me/bio", {
      method: "PATCH",
      user: alice,
      body: { bio: "Visible uniquement par mes amis." }
    });

    const friendView = await api("/api/users/" + encodeURIComponent(alice.id), { user: bob });
    expect(friendView.isFriend).toBe(true);
    expect(friendView.bio).toBe("Visible uniquement par mes amis.");

    const strangerView = await api("/api/users/" + encodeURIComponent(alice.id), { user: stranger });
    expect(strangerView.isFriend).toBe(false);
    expect(strangerView.bio).toBeNull();

    await api("/api/friends/" + encodeURIComponent(alice.id), { method: "DELETE", user: bob });
    const removedView = await api("/api/users/" + encodeURIComponent(alice.id), { user: bob });
    expect(removedView.isFriend).toBe(false);
    expect(removedView.bio).toBeNull();
  });

  it("renvoie la bio à la connexion sans l’exposer dans les demandes d’amis", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await api("/api/me/bio", {
      method: "PATCH",
      user: alice,
      body: { bio: "Bio privée" }
    });

    const friendRequests = await api("/api/friend-requests", { user: bob });
    expect(JSON.stringify(friendRequests)).not.toContain("Bio privée");

    await api("/api/auth/logout", { method: "POST", user: alice, body: {} });
    const login = await api("/api/auth/login", {
      method: "POST",
      body: { id: alice.id, password: alice.password }
    });
    expect(login.bio).toBe("Bio privée");
  });
});
