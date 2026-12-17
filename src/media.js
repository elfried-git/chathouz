import { createHmac, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
import { HttpError } from "./http.js";

const MEDIA_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function mediaSecret(env) {
  const secret = env.MEDIA_SIGNING_SECRET;
  if (!secret) throw new Error("MEDIA_SIGNING_SECRET manquant.");
  return secret;
}

function signature(env, key, expiresSeconds) {
  return createHmac("sha256", mediaSecret(env))
    .update(key + "\n" + expiresSeconds)
    .digest("base64url");
}

function encodeKey(key) {
  return key.split("/").map((segment) => encodeURIComponent(segment)).join("/");
}

export function signMediaUrl(env, key, ttlMs = MEDIA_TTL_MS) {
  if (!key) return null;
  const expiresSeconds = Math.floor((Date.now() + ttlMs) / 1000);
  return "/media/" + encodeKey(key) + "?e=" + expiresSeconds + "&s=" + signature(env, key, expiresSeconds);
}

export async function putMedia(env, key, buffer, contentType) {
  await env.MEDIA.put(key, buffer, {
    httpMetadata: {
      contentType,
      cacheControl: "no-cache, no-store, must-revalidate"
    }
  });
  return key;
}

export async function deleteMedia(env, key) {
  if (!key) return;
  try {
    await env.MEDIA.delete(key);
  } catch (error) {
    console.error("Suppression R2 impossible.", error);
  }
}

function decodeMediaKey(url) {
  const prefix = "/media/";
  if (!url.pathname.startsWith(prefix)) return null;
  try {
    return decodeURIComponent(url.pathname.slice(prefix.length));
  } catch {
    return null;
  }
}

export function verifyMediaRequest(env, url) {
  const key = decodeMediaKey(url);
  if (!key || key.includes("..")) return null;
  const expires = Number(url.searchParams.get("e"));
  const received = url.searchParams.get("s") || "";
  if (!Number.isSafeInteger(expires) || expires * 1000 <= Date.now()) return null;
  const expected = signature(env, key, expires);
  const receivedBuffer = Buffer.from(received);
  const expectedBuffer = Buffer.from(expected);
  if (receivedBuffer.length !== expectedBuffer.length || !timingSafeEqual(receivedBuffer, expectedBuffer)) return null;
  return key;
}

function parseRange(rangeHeader, size) {
  if (!rangeHeader) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match) return { invalid: true };
  const [, startRaw, endRaw] = match;
  if (!startRaw && !endRaw) return { invalid: true };
  let start;
  let end;
  if (!startRaw) {
    const suffix = Number(endRaw);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return { invalid: true };
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(startRaw);
    end = endRaw ? Number(endRaw) : size - 1;
  }
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= size || end < start) {
    return { invalid: true };
  }
  return { start, end: Math.min(end, size - 1) };
}

export async function handleMediaRequest(request, env) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    throw new HttpError(405, "Méthode non autorisée.");
  }
  const url = new URL(request.url);
  const key = verifyMediaRequest(env, url);
  if (!key) throw new HttpError(403, "Lien média invalide ou expiré.");
  const object = await env.MEDIA.get(key);
  if (!object) throw new HttpError(404, "Média introuvable.");

  const contentType = object.httpMetadata?.contentType || "application/octet-stream";
  const isAudio = contentType.startsWith("audio/");
  const downloadRequested = url.searchParams.get("download") === "1";
  if (isAudio && downloadRequested) {
    throw new HttpError(403, "Le téléchargement des notes vocales est désactivé.");
  }
  const size = object.size;
  const range = parseRange(request.headers.get("range"), size);
  const download = !isAudio && downloadRequested;
  const keySegments = key.split("/");
  const fileName = keySegments[keySegments.length - 1] || "fichier";
  const commonHeaders = {
    "Content-Type": contentType,
    "Content-Disposition": download ? `attachment; filename="${fileName}"` : "inline",
    "Cache-Control": "no-cache, no-store, must-revalidate",
    "Accept-Ranges": "bytes"
  };

  if (range && range.invalid) {
    return new Response(null, {
      status: 416,
      headers: { ...commonHeaders, "Content-Range": "bytes */" + size }
    });
  }

  if (range) {
    const length = range.end - range.start + 1;
    let body = null;
    if (request.method !== "HEAD") {
      const partial = await env.MEDIA.get(key, { range: { offset: range.start, length } });
      if (!partial) throw new HttpError(404, "Média introuvable.");
      body = await partial.arrayBuffer();
    }
    return new Response(body, {
      status: 206,
      headers: {
        ...commonHeaders,
        "Content-Range": "bytes " + range.start + "-" + range.end + "/" + size,
        "Content-Length": String(length)
      }
    });
  }

  const body = request.method === "HEAD" ? null : await object.arrayBuffer();
  return new Response(body, {
    status: 200,
    headers: { ...commonHeaders, "Content-Length": String(size) }
  });
}
