import { describe, expect, it } from "vitest";
import { api, createAccount, raw } from "./helpers.js";

describe("mode Ne pas déranger", () => {
  it("est désactivé par défaut et se synchronise sur le compte", async () => {
    const alice = await createAccount();
    const initial = await api("/api/me", { user: alice });
    expect(initial.dnd).toBe(false);

    const enabled = await api("/api/me/dnd", {
      method: "PATCH",
      user: alice,
      body: { dnd: true }
    });
    expect(enabled.dnd).toBe(true);

    const updated = await api("/api/me", { user: alice });
    expect(updated.dnd).toBe(true);
  });

  it("peut être désactivé", async () => {
    const alice = await createAccount();
    await api("/api/me/dnd", { method: "PATCH", user: alice, body: { dnd: true } });
    const disabled = await api("/api/me/dnd", {
      method: "PATCH",
      user: alice,
      body: { dnd: false }
    });
    expect(disabled.dnd).toBe(false);
    expect((await api("/api/me", { user: alice })).dnd).toBe(false);
  });

  it("refuse une valeur invalide", async () => {
    const alice = await createAccount();
    const invalid = await raw("/api/me/dnd", {
      method: "PATCH",
      user: alice,
      body: { dnd: "oui" }
    });
    expect(invalid.status).toBe(400);
  });
});
