import { AI_MODEL, AI_TASKS, buildAssistantRequest, sanitizeAssistantResult } from "../ai.js";
import { authenticate } from "../auth.js";
import { isBlockedEitherWay, isFriend } from "../db.js";
import { HttpError, json, readJson } from "../http.js";
import { USER_ID_PATTERN } from "../validation.js";

const AI_WINDOW_MS = 10 * 60 * 1000;
const AI_MAX_REQUESTS = 24;

function assertKeys(body, allowed) {
  const keys = Object.keys(body);
  if (keys.length !== allowed.length || keys.some((key) => !allowed.includes(key))) {
    throw new HttpError(400, "Paramètres de l’assistant invalides.");
  }
}

async function consumeAiQuota(env, userId) {
  const now = Date.now();
  const windowStart = now - AI_WINDOW_MS;
  const row = await env.DB.prepare(
    "INSERT INTO ai_usage (user_id, window_start_ms, count) VALUES (?, ?, 1) " +
    "ON CONFLICT(user_id) DO UPDATE SET " +
    "count = CASE WHEN ai_usage.window_start_ms <= ? THEN 1 ELSE ai_usage.count + 1 END, " +
    "window_start_ms = CASE WHEN ai_usage.window_start_ms <= ? THEN excluded.window_start_ms ELSE ai_usage.window_start_ms END " +
    "RETURNING count"
  ).bind(userId, now, windowStart, windowStart).first();
  if (Number(row && row.count) > AI_MAX_REQUESTS) {
    throw new HttpError(429, "Trop de demandes à l’assistant. Réessayez dans quelques minutes.");
  }
}

async function readSuggestionContext(env, userId, contactId) {
  if (!USER_ID_PATTERN.test(contactId)) throw new HttpError(404, "Le contact est introuvable.");
  const contact = await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(contactId).first();
  if (!contact) throw new HttpError(404, "Le contact est introuvable.");
  if (await isBlockedEitherWay(env.DB, userId, contactId) || !await isFriend(env.DB, userId, contactId)) {
    throw new HttpError(403, "Vous devez être amis pour utiliser l’assistant dans cette conversation.");
  }

  const { results } = await env.DB.prepare(
    "SELECT from_user, type, content FROM messages " +
    "WHERE ((from_user = ? AND to_user = ?) OR (from_user = ? AND to_user = ?)) AND deleted_at IS NULL " +
    "ORDER BY created_at DESC LIMIT 12"
  ).bind(userId, contactId, contactId, userId).all();
  const rows = results || [];
  if (!rows.length) throw new HttpError(400, "Aucun message récent à utiliser pour une suggestion.");
  return rows.reverse().map((row) => ({
    author: row.from_user === userId ? "Moi" : "Contact",
    text: row.type === "image" ? "[photo]" : row.type === "audio" ? "[note vocale]" : String(row.content || "")
  }));
}

export async function handleAiRoute(request, env, ctx, url) {
  if (request.method !== "POST" || url.pathname !== "/api/ai/assist") return null;

  const { userId } = await authenticate(request, env);
  const body = await readJson(request);
  if (!AI_TASKS.includes(body.task)) throw new HttpError(400, "Action de l’assistant invalide.");

  let options;
  if (body.task === "suggest") {
    assertKeys(body, ["task", "contactId"]);
    if (typeof body.contactId !== "string") throw new HttpError(400, "Le contact est introuvable.");
    options = {
      task: body.task,
      context: await readSuggestionContext(env, userId, body.contactId)
    };
  } else if (body.task === "translate") {
    assertKeys(body, ["task", "text", "target"]);
    options = { task: body.task, text: body.text, target: body.target };
  } else {
    assertKeys(body, ["task", "text"]);
    options = { task: body.task, text: body.text };
  }

  const aiRequest = buildAssistantRequest(options);
  await consumeAiQuota(env, userId);

  if (!env.AI || typeof env.AI.run !== "function") {
    throw new HttpError(503, "L’assistant est momentanément indisponible. Réessayez plus tard.");
  }

  let result;
  try {
    result = await env.AI.run(AI_MODEL, aiRequest);
  } catch (error) {
    console.error("Échec de l’assistant IA :", error instanceof Error ? error.message : "erreur inconnue");
    throw new HttpError(502, "L’assistant n’a pas pu répondre. Réessayez.");
  }

  return json({ text: sanitizeAssistantResult(result) });
}
