const VERSION = "20261222-pwa63";
const CACHE_NAME = "chathouz-shell-" + VERSION;
const SHELL_URL = "/";
const PRECACHE = [
  SHELL_URL,
  "/styles.css?v=" + VERSION,
  "/app.js?v=" + VERSION,
  "/logo.svg",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-512-maskable.png",
  "/icons/apple-touch-icon-180.png",
  "/icons/badge-96.png",
  "/sounds/notification.wav"
];
const BYPASS_PREFIXES = ["/api/", "/media/", "/ws"];
const CHAT_ID_PATTERN = /^CH-[A-Z0-9]{6}$/;

function isBypassed(pathname) {
  return BYPASS_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix));
}

function safeNotificationUrl(value) {
  if (typeof value !== "string" || !value) return "/";
  try {
    const url = new URL(value, self.location.origin);
    if (url.origin !== self.location.origin || url.pathname !== "/") return "/";
    const chatId = url.searchParams.get("chat");
    if (chatId && !CHAT_ID_PATTERN.test(chatId)) return "/";
    return url.pathname + url.search;
  } catch {
    return "/";
  }
}

function chatIdFromUrl(value) {
  try {
    const chatId = new URL(value, self.location.origin).searchParams.get("chat");
    return chatId && CHAT_ID_PATTERN.test(chatId) ? chatId : null;
  } catch {
    return null;
  }
}

function withUnreadSuffix(body, unread) {
  if (!Number.isInteger(unread) || unread < 2) return body;
  const suffix = " · " + unread + " non lus";
  return (body.slice(0, Math.max(1, 120 - suffix.length)) + suffix).trim();
}

async function updateAppBadge(count) {
  const value = Math.floor(Number(count));
  if (!Number.isFinite(value) || value < 0) return;
  const target = self.navigator && typeof self.navigator.setAppBadge === "function"
    ? self.navigator
    : self.registration && typeof self.registration.setAppBadge === "function"
      ? self.registration
      : null;
  if (!target) return;
  try {
    if (value > 0) await target.setAppBadge(value);
    else if (typeof target.clearAppBadge === "function") await target.clearAppBadge();
    else await target.setAppBadge(0);
  } catch {
    // Le badge d'icône peut être refusé ou absent selon la plateforme.
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") await cache.put(request, response.clone());
    return response;
  } catch {
    return new Response("", { status: 504, statusText: "Hors ligne" });
  }
}

async function handleNavigation(request) {
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(SHELL_URL, response.clone());
    }
    return response;
  } catch {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(SHELL_URL);
    if (cached) return cached;
    return new Response(
      "<!doctype html><html lang=\"fr\"><meta charset=\"utf-8\"><title>Chathouz hors ligne</title>" +
      "<body style=\"background:#07090b;color:#e8f1e4;font-family:system-ui;padding:2rem\">" +
      "<h1>Chathouz est hors ligne</h1><p>Reconnectez-vous à Internet puis rechargez la page.</p></body></html>",
      { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
    );
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(PRECACHE);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith("chathouz-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || isBypassed(url.pathname)) return;
  if (request.mode === "navigate") {
    if (url.pathname === "/" || url.pathname === "/index.html") {
      event.respondWith(handleNavigation(request));
    }
    return;
  }
  event.respondWith(cacheFirst(request));
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {};
  }
  const title = typeof data.title === "string" && data.title.trim()
    ? data.title.trim().slice(0, 60)
    : "Chathouz";
  const body = typeof data.body === "string" ? data.body.trim().slice(0, 120) : "Nouveau message";
  const url = safeNotificationUrl(data.url);
  const tag = typeof data.tag === "string" && data.tag.trim()
    ? data.tag.trim().slice(0, 64)
    : "chathouz-message";
  const unread = Number(data.unread);
  const silent = data.silent === true;
  event.waitUntil((async () => {
    await self.registration.showNotification(title, {
      body: withUnreadSuffix(body || "Nouveau message", unread),
      tag,
      renotify: !silent,
      silent,
      vibrate: silent ? [] : [180, 80, 180],
      icon: "/icons/icon-192.png",
      badge: "/icons/badge-96.png",
      lang: "fr",
      timestamp: Date.now(),
      data: { url, chatId: chatIdFromUrl(url) }
    });
    if (Number.isInteger(unread) && unread >= 0) await updateAppBadge(unread);
  })());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const url = safeNotificationUrl(data.url);
  const chatId = data.chatId && CHAT_ID_PATTERN.test(data.chatId)
    ? data.chatId
    : chatIdFromUrl(url);

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if (new URL(client.url).origin !== self.location.origin) continue;
      try {
        await client.focus();
      } catch {
        // Le client peut refuser le focus ; on lui transmet quand même la navigation.
      }
      client.postMessage({ type: "push:navigate", chatId, url });
      return;
    }
    await self.clients.openWindow(new URL(url, self.location.origin).href);
  })());
});
