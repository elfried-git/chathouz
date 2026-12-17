import { subtle } from "node:crypto";

const ECDH_ALGO = { name: "ECDH", namedCurve: "P-256" };
const AES_ALGO = { name: "AES-GCM", length: 256 };
const IV_BYTES = 12;

function b64(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

function fromB64(str) {
  return Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
}

/**
 * Génère une paire de clés ECDH P-256 (privé + public).
 * La clé privée ne doit JAMAIS quitter l'appareil.
 */
export async function generateKeyPair() {
  return subtle.generateKey(ECDH_ALGO, true, ["deriveBits"]);
}

/**
 * Exporte la clé publique au format base64 (raw, uncompressed).
 * À partager avec les contacts pour le chiffrement.
 */
export async function exportPublicKey(cryptoKey) {
  const raw = await subtle.exportKey("raw", cryptoKey.publicKey);
  return b64(raw);
}

/**
 * Importe une clé publique depuis du base64.
 */
export async function importPublicKey(base64Key) {
  const raw = fromB64(base64Key);
  return subtle.importKey("raw", raw, ECDH_ALGO, false, []);
}

/**
 * Importe une clé privée depuis du base64 (stockage local).
 */
export async function importPrivateKey(base64Key) {
  const raw = fromB64(base64Key);
  return subtle.importKey("raw", raw, ECDH_ALGO, true, ["deriveBits"]);
}

/**
 * Chiffre un texte pour un destinataire (chiffrement hybride ECDH + AES-GCM).
 * Retourne { iv, ephemeralPublicKey, ciphertext } en base64.
 */
export async function encryptFor(plaintext, recipientPublicKey) {
  const ephemeral = await subtle.generateKey(ECDH_ALGO, true, ["deriveBits"]);

  const sharedSecret = await subtle.deriveBits(
    { name: "ECDH", public: recipientPublicKey },
    ephemeral.privateKey,
    256
  );

  const derivedKey = await subtle.importKey(
    "raw", sharedSecret,
    { name: "AES-GCM", length: 256 },
    false, ["encrypt", "decrypt"]
  );

  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const ciphertext = await subtle.encrypt(
    { name: "AES-GCM", iv },
    derivedKey,
    new TextEncoder().encode(plaintext)
  );

  const ephemeralRaw = await subtle.exportKey("raw", ephemeral.publicKey);

  return {
    iv: b64(iv),
    ephemeralPublicKey: b64(ephemeralRaw),
    ciphertext: b64(ciphertext)
  };
}

/**
 * Déchiffre un message reçu avec notre clé privée.
 */
export async function decryptFrom(encrypted, privateKey) {
  const iv = fromB64(encrypted.iv);
  const ephemeralPublicKey = await importPublicKey(encrypted.ephemeralPublicKey);
  const ciphertext = fromB64(encrypted.ciphertext);

  const sharedSecret = await subtle.deriveBits(
    { name: "ECDH", public: ephemeralPublicKey },
    privateKey,
    256
  );

  const derivedKey = await subtle.importKey(
    "raw", sharedSecret,
    { name: "AES-GCM", length: 256 },
    false, ["decrypt"]
  );

  const plaintext = await subtle.decrypt(
    { name: "AES-GCM", iv },
    derivedKey,
    ciphertext
  );

  return new TextDecoder().decode(plaintext);
}
