import { Buffer } from "node:buffer";
import { HttpError } from "./http.js";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH, normalizeRecoveryKey, RECOVERY_KEY_LENGTH, USER_ID_PATTERN } from "./security.js";

export { USER_ID_PATTERN };

export function validateName(rawName) {
  if (typeof rawName !== "string") throw new HttpError(400, "Indiquez un nom affiché valide.");
  if (/[\u0000-\u001f\u007f]/.test(rawName)) {
    throw new HttpError(400, "Le nom ne peut pas contenir de caractères de contrôle.");
  }
  const name = rawName.trim().replace(/\s+/g, " ");
  if (!name || Array.from(name).length > 24) {
    throw new HttpError(400, "Le nom doit contenir de 1 à 24 caractères.");
  }
  return name;
}

export function validateBio(rawBio) {
  if (typeof rawBio !== "string") throw new HttpError(400, "Indiquez une bio valide.");
  if (/[\u0000-\u001f\u007f]/.test(rawBio)) {
    throw new HttpError(400, "La bio ne peut pas contenir de caractères de contrôle.");
  }
  const bio = rawBio.trim().replace(/\s+/g, " ");
  if (!bio) return null;
  if (Array.from(bio).length > 160) {
    throw new HttpError(400, "La bio ne doit pas dépasser 160 caractères.");
  }
  return bio;
}

export function validatePassword(rawPassword, label = "Le mot de passe") {
  if (typeof rawPassword !== "string" || rawPassword.includes("\u0000")) {
    throw new HttpError(400, label + " est invalide.");
  }
  const length = Array.from(rawPassword).length;
  if (length < MIN_PASSWORD_LENGTH || length > MAX_PASSWORD_LENGTH) {
    throw new HttpError(400, label + " doit contenir entre " + MIN_PASSWORD_LENGTH + " et " + MAX_PASSWORD_LENGTH + " caractères.");
  }
  return rawPassword;
}

export function validateRecoveryKey(rawKey) {
  const normalized = normalizeRecoveryKey(rawKey);
  if (normalized.length !== RECOVERY_KEY_LENGTH) {
    throw new HttpError(400, "Indiquez un identifiant unique et une clé de récupération valides.");
  }
  return normalized;
}

export function validateReactionEmoji(value) {
  if (typeof value !== "string") return null;
  const emoji = value.trim();
  if (!emoji || Array.from(emoji).length > 8) return null;
  if (!/\p{Extended_Pictographic}|\p{Regional_Indicator}|[0-9#*]\uFE0F?\u20E3/u.test(emoji)) return null;
  return emoji;
}

export const MAX_ATTACHMENT_BYTES = 7 * 1024 * 1024;

const DATA_URI_PATTERNS = {
  image: /^data:image\/(jpeg|png|gif|webp|bmp);base64,([A-Za-z0-9+/]+={0,2})$/i,
  audio: /^data:audio\/(webm|ogg|mp4|mpeg|wav|x-m4a)(?:;codecs=[a-z0-9.,_-]+)?;base64,([A-Za-z0-9+/]+={0,2})$/i,
  file: /^data:(.+)\/(.+);base64,([A-Za-z0-9+/]+={0,2})$/i
};

const AUDIO_EXTENSIONS = {
  webm: "webm",
  ogg: "ogg",
  mp4: "m4a",
  mpeg: "mp3",
  wav: "wav",
  "x-m4a": "m4a"
};

const IMAGE_EXTENSIONS = {
  jpeg: "jpg",
  png: "png",
  gif: "gif",
  webp: "webp",
  bmp: "bmp"
};

export function validateMessage(type, content) {
  if (typeof content !== "string" || content.length === 0) {
    throw new HttpError(400, "Le message est vide ou invalide.");
  }
  if (type === "text") {
    if (content.length > 2000) throw new HttpError(400, "Le message dépasse 2 000 caractères.");
    return { kind: "text" };
  }
  if (type === "location") {
    let location;
    try {
      location = JSON.parse(content);
    } catch {
      throw new HttpError(400, "Position invalide.");
    }
    if (!location || typeof location.latitude !== "number" || typeof location.longitude !== "number") {
      throw new HttpError(400, "Position invalide : coordonnées requises.");
    }
    if (location.latitude < -90 || location.latitude > 90 || location.longitude < -180 || location.longitude > 180) {
      throw new HttpError(400, "Coordonnées hors limites.");
    }
    return {
      kind: "location",
      contentType: "application/json",
      extension: "json",
      buffer: Buffer.from(content),
      latitude: location.latitude,
      longitude: location.longitude,
      accuracy: location.accuracy || null,
      address: location.address || null,
      tracking: location.tracking || false
    };
  }
  if (!["image", "audio", "file"].includes(type)) {
    throw new HttpError(400, "Type de message non pris en charge.");
  }
  if (type === "text") {
    if (content.length > 2000) throw new HttpError(400, "Le message dépasse 2 000 caractères.");
    return { kind: "text" };
  }
  if (!["image", "audio", "file", "location"].includes(type)) {
    throw new HttpError(400, "Type de message non pris en charge.");
  }
  if (type === "location") {
    return { kind: "location" };
  }
  const match = DATA_URI_PATTERNS[type].exec(content);
  if (!match) throw new HttpError(400, "Fichier invalide.");
  const buffer = Buffer.from(match[type === "file" ? 3 : type === "image" ? 2 : 2], "base64");
  if (!buffer.length || buffer.byteLength > MAX_ATTACHMENT_BYTES) {
    throw new HttpError(413, "Le fichier ne doit pas dépasser 7 Mo.");
  }
  const mimeType = match[1].toLowerCase();
  const subtype = match[type === "file" ? 2 : 1].toLowerCase();

  if (type === "image") {
    return { kind: "image", contentType: "image/" + subtype, extension: IMAGE_EXTENSIONS[subtype] || "jpg", buffer };
  }
  if (type === "audio") {
    return {
      kind: "audio",
      contentType: "audio/" + subtype,
      extension: AUDIO_EXTENSIONS[subtype] || "bin",
      buffer
    };
  }
  return {
    kind: "file",
    contentType: mimeType + "/" + subtype,
    extension: subtype === "octet-stream" ? "bin" : subtype,
    buffer,
    originalName: null
  };
}

export function normalizeWaveform(values) {
  if (!Array.isArray(values)) return null;
  const waveform = values
    .filter((value) => Number.isFinite(Number(value)))
    .slice(0, 64)
    .map((value) => Math.max(0, Math.min(1, Math.round(Number(value) * 100) / 100)));
  return waveform.length ? waveform : null;
}

export function parseUserId(raw) {
  const id = typeof raw === "string" ? raw.trim().toUpperCase() : "";
  if (!USER_ID_PATTERN.test(id)) throw new HttpError(400, "Indiquez un identifiant unique (CH-XXXXXX).");
  return id;
}
