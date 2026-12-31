const SHELL_CACHE = "m4dj-zbirka-shell-v3";
const API_CACHE = "m4dj-zbirka-api-v1";

const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./pwa-192x192.png",
  "./pwa-512x512.png",
  "./pwa-maskable-512x512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== API_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function networkFirstApi(request) {
  const cache = await caches.open(API_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw new Error("Network unavailable and no cached API response");
  }
}

async function staleWhileRevalidateShell(request, fallbackUrl, event) {
  const cache = await caches.open(SHELL_CACHE);
  const cached = (await cache.match(request)) || (fallbackUrl ? await cache.match(fallbackUrl) : undefined);

  const networkPromise = fetch(request)
    .then((response) => {
      if (response.ok) {
        const clone = response.clone();
        cache.put(request, clone);
        if (fallbackUrl) {
          cache.put(fallbackUrl, response.clone());
        }
      }
      return response;
    })
    .catch(() => undefined);

  if (cached) {
    event.waitUntil(networkPromise);
    return cached;
  }

  const fresh = await networkPromise;
  if (fresh) return fresh;

  return new Response("Brez povezave", {
    status: 503,
    headers: { "Content-Type": "text/plain; charset=utf-8" }
  });
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.hostname === "api.github.com") {
    event.respondWith(networkFirstApi(request));
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (url.pathname.endsWith("/sw.js")) return;

  if (request.mode === "navigate") {
    event.respondWith(staleWhileRevalidateShell(request, "./index.html", event));
    return;
  }

  event.respondWith(staleWhileRevalidateShell(request, null, event));
});
