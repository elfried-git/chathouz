import { HttpError, json, withSecurity } from "./http.js";
import { handleMediaRequest } from "./media.js";
import { handleAuthRoute } from "./routes/auth.js";
import { handleAiRoute } from "./routes/ai.js";
import { handleFriendsRoute } from "./routes/friends.js";
import { handleMeRoute } from "./routes/me.js";
import { handleMessagesRoute } from "./routes/messages.js";
import { handleMiscRoute } from "./routes/misc.js";
import { handlePushRoute } from "./routes/push.js";
import { verifyRealtimeTicket } from "./security.js";

export { RealtimeHub } from "./realtime-hub.js";

const ROUTES = [handleAuthRoute, handleMeRoute, handleFriendsRoute, handleMessagesRoute, handleAiRoute, handlePushRoute, handleMiscRoute];

function apiNotFound() {
  return json({ error: "Ressource introuvable." }, 404);
}

function rejected(message, status = 401) {
  return withSecurity(json({ error: message }, status));
}

async function handleWebSocket(request, env) {
  if (request.method !== "GET") return rejected("Méthode non autorisée.", 405);

  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (!origin || origin !== url.origin) return rejected("Origine de connexion refusée.", 403);

  const ticket = verifyRealtimeTicket(env, url.searchParams.get("ticket") || "");
  if (!ticket) return rejected("Ticket temps réel invalide ou expiré.");

  const now = Date.now();
  const consumed = await env.DB.prepare(
    "UPDATE realtime_tickets SET used_ms = ? WHERE jti = ? AND user_id = ? AND used_ms IS NULL AND expires_ms > ?"
  ).bind(now, ticket.jti, ticket.uid, now).run();
  if (!Number(consumed.meta && consumed.meta.changes)) {
    return rejected("Ticket temps réel déjà utilisé.");
  }

  const session = await env.DB.prepare("SELECT token_hash FROM sessions WHERE user_id = ?")
    .bind(ticket.uid)
    .first();
  if (!session || session.token_hash !== ticket.sid) {
    return rejected("Session révoquée.", 401);
  }

  const headers = new Headers(request.headers);
  headers.set("x-chathouz-ws-user", ticket.uid);
  headers.set("x-chathouz-ws-session", ticket.sid);
  return env.REALTIME.getByName("global").fetch(new Request("https://realtime.internal/ws", {
    method: "GET",
    headers
  }));
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    try {
      if (url.pathname === "/ws") {
        return await handleWebSocket(request, env);
      }

      if (url.pathname.startsWith("/media/")) {
        return withSecurity(await handleMediaRequest(request, env));
      }

      if (url.pathname.startsWith("/api/")) {
        for (const handler of ROUTES) {
          const response = await handler(request, env, ctx, url);
          if (response) return withSecurity(response);
        }
        return withSecurity(apiNotFound());
      }

      return await env.ASSETS.fetch(request);
    } catch (error) {
      if (error instanceof HttpError) {
        return withSecurity(json({ error: error.message }, error.status));
      }
      console.error("Erreur du Worker Chathouz :", error);
      return withSecurity(json({ error: "Erreur interne du serveur." }, 500));
    }
  }
};
