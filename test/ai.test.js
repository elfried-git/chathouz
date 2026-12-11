import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { buildAssistantRequest, sanitizeAssistantResult } from "../src/ai.js";
import { createAccount, makeFriends, raw } from "./helpers.js";

describe("assistant IA", () => {
  it("construit les consignes de correction et de traduction", () => {
    const correction = buildAssistantRequest({ task: "correct", text: "bonjour  sa va" });
    expect(correction.messages[0].content).toContain("assistant d’écriture");
    expect(correction.messages[1].content).toContain('"bonjour  sa va"');
    expect(correction.messages[1].content).toContain("Conserve exactement le sens");

    const translation = buildAssistantRequest({ task: "translate", text: "Bonjour", target: "es" });
    expect(translation.messages[1].content).toContain("l’espagnol");
    expect(translation.messages[1].content).toContain('"Bonjour"');
  });

  it("prépare une suggestion à partir des derniers messages", () => {
    const request = buildAssistantRequest({
      task: "suggest",
      context: [
        { author: "Moi", text: "Tu es disponible ce soir ?" },
        { author: "Contact", text: "Oui, après 19 h." }
      ]
    });
    expect(request.messages[1].content).toContain("Oui, après 19 h.");
    expect(request.messages[1].content).toContain("même langue");
  });

  it("ajuste la longueur maximale de réponse au texte fourni", () => {
    const short = buildAssistantRequest({ task: "correct", text: "Salut" });
    const long = buildAssistantRequest({ task: "translate", text: "a".repeat(400), target: "en" });
    expect(short.max_tokens).toBe(160);
    expect(long.max_tokens).toBe(800);
  });

  it("nettoie la réponse du modèle", () => {
    expect(sanitizeAssistantResult({ response: "```text\nBonjour, ça va ?\n```" })).toBe("Bonjour, ça va ?");
    expect(sanitizeAssistantResult({ response: "« Bonjour. »" })).toBe("Bonjour.");
    expect(sanitizeAssistantResult({ response: "Traduction : Hello." })).toBe("Hello.");
    expect(() => sanitizeAssistantResult({ response: "   " })).toThrow();
    expect(Array.from(sanitizeAssistantResult({ response: "a".repeat(2500) }))).toHaveLength(2000);
  });

  it("exige une session et des paramètres valides", async () => {
    const anonymous = await raw("/api/ai/assist", { method: "POST", body: { task: "correct", text: "Salut" } });
    expect(anonymous.status).toBe(401);

    const alice = await createAccount();
    expect((await raw("/api/ai/assist", { method: "POST", user: alice, body: { task: "inconnu" } })).status).toBe(400);
    expect((await raw("/api/ai/assist", {
      method: "POST",
      user: alice,
      body: { task: "correct", text: "   " }
    })).status).toBe(400);
    expect((await raw("/api/ai/assist", {
      method: "POST",
      user: alice,
      body: { task: "translate", text: "Salut", target: "ln" }
    })).status).toBe(400);
    expect((await raw("/api/ai/assist", {
      method: "POST",
      user: alice,
      body: { task: "translate", text: "Salut", target: "en", extra: true }
    })).status).toBe(400);
  });

  it("limite les suggestions aux amis et aux conversations existantes", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    const stranger = await createAccount();

    const notFriend = await raw("/api/ai/assist", {
      method: "POST",
      user: alice,
      body: { task: "suggest", contactId: stranger.id }
    });
    expect(notFriend.status).toBe(403);

    await makeFriends(alice, bob);
    const empty = await raw("/api/ai/assist", {
      method: "POST",
      user: alice,
      body: { task: "suggest", contactId: bob.id }
    });
    expect(empty.status).toBe(400);
  });

  it("refuse une nouvelle demande au-delà du quota", async () => {
    const alice = await createAccount();
    await env.DB.prepare("INSERT INTO ai_usage (user_id, window_start_ms, count) VALUES (?, ?, ?)")
      .bind(alice.id, Date.now(), 24)
      .run();
    const limited = await raw("/api/ai/assist", {
      method: "POST",
      user: alice,
      body: { task: "correct", text: "Bonjour" }
    });
    expect(limited.status).toBe(429);
  });
});
