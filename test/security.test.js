import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import {
  createRecoveryKey,
  hashPassword,
  hashRecoveryKey,
  hashToken,
  normalizeRecoveryKey,
  signRealtimeTicket,
  verifyPassword,
  verifyRecoveryKey,
  verifyRealtimeTicket
} from "../src/security.js";
import { normalizeWaveform, validateBio, validateMessage, validateName, validateReactionEmoji } from "../src/validation.js";

describe("mots de passe et clés", () => {
  it("hache et vérifie un mot de passe", async () => {
    const hash = await hashPassword("secret-du-tests");
    expect(hash.startsWith("pbkdf2-sha256$")).toBe(true);
    expect(await verifyPassword("secret-du-tests", hash)).toBe(true);
    expect(await verifyPassword("mauvais", hash)).toBe(false);
    expect(await verifyPassword("secret-du-tests", "invalide")).toBe(false);
  });

  it("refuse les anciens hashes scrypt et les paramètres invalides", async () => {
    expect(await verifyPassword("secret-du-tests", "scrypt$aa$bb")).toBe(false);
    expect(await verifyPassword("secret-du-tests", "pbkdf2-sha256$999999$aa$bb")).toBe(false);
  });

  it("génère une clé de récupération normalisable", () => {
    const key = createRecoveryKey();
    expect(key).toMatch(/^[A-Z0-9]{4}(-[A-Z0-9]{4}){3}$/);
    const normalized = normalizeRecoveryKey(key.toLowerCase());
    expect(normalized).toHaveLength(16);
    expect(verifyRecoveryKey(key, hashRecoveryKey(normalized))).toBe(true);
    expect(verifyRecoveryKey("AAAA-BBBB-CCCC-DDDD", hashRecoveryKey(normalized))).toBe(false);
  });

  it("hache le jeton de session de façon stable", () => {
    expect(hashToken("abc")).toBe(hashToken("abc"));
    expect(hashToken("abc")).not.toBe(hashToken("abd"));
  });
});

describe("ticket temps réel", () => {
  const tokenHash = "a".repeat(64);

  it("signe et vérifie un ticket", () => {
    const issued = signRealtimeTicket(env, "CH-ABC123", tokenHash);
    const verified = verifyRealtimeTicket(env, issued.ticket);
    expect(verified).toMatchObject({ uid: "CH-ABC123", sid: tokenHash, jti: issued.jti });
  });

  it("refuse un ticket falsifié ou expiré", () => {
    const issued = signRealtimeTicket(env, "CH-ABC123", tokenHash);
    expect(verifyRealtimeTicket(env, issued.ticket.slice(0, -2) + "xx")).toBeNull();
    const expired = signRealtimeTicket(env, "CH-ABC123", tokenHash, -1000);
    expect(verifyRealtimeTicket(env, expired.ticket)).toBeNull();
  });
});

describe("validation", () => {
  it("normalise les noms affichés", () => {
    expect(validateName("  Ada   Lovelace ")).toBe("Ada Lovelace");
    expect(() => validateName("   ")).toThrow();
    expect(() => validateName("a".repeat(25))).toThrow();
  });

  it("normalise et limite les bios", () => {
    expect(validateBio("  Une   bio ")).toBe("Une bio");
    expect(validateBio("   ")).toBeNull();
    expect(validateBio("a".repeat(160))).toHaveLength(160);
    expect(() => validateBio("a".repeat(161))).toThrow();
    expect(() => validateBio("deux\nlignes")).toThrow();
    expect(() => validateBio(12)).toThrow();
  });

  it("décode les images et refuse les fichiers invalides", () => {
    const media = validateMessage("image", "data:image/jpeg;base64,/9j/2Q==");
    expect(media.kind).toBe("image");
    expect(media.extension).toBe("jpg");
    expect(media.buffer.byteLength).toBe(4);
    expect(() => validateMessage("image", "data:text/plain;base64,QQ==")).toThrow();
  });

  it("valide les emojis de réaction et les formes d'onde", () => {
    expect(validateReactionEmoji("❤️")).toBe("❤️");
    expect(validateReactionEmoji("abc")).toBeNull();
    expect(normalizeWaveform([0, 0.333, 2])).toEqual([0, 0.33, 1]);
    expect(normalizeWaveform("nope")).toBeNull();
  });
});
