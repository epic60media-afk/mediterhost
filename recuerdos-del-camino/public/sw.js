/* Recuerdos del Camino — service worker.
   Coverage on the Camino is patchy: the interface, the cards and any image
   already seen are kept so the album still opens without signal. */
const VERSION = "v1";
const STATIC = "rdc-static-" + VERSION;
const PAGES = "rdc-pages-" + VERSION;
const IMAGES = "rdc-images-" + VERSION;
const PRECACHE = [
  "/offline.html",
  "/brand/logo.svg",
  "/brand/logo-dark.svg",
  "/brand/shell.svg",
  "/icons/icon-192.png",
  "/icons/favicon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("rdc-") && !k.endsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  // Sent on logout / on the login screen: forget pages cached for the previous user.
  if (event.data === "clear-user-cache") event.waitUntil(caches.delete(PAGES));
});

function isPageOrData(req, url) {
  return req.mode === "navigate" || req.headers.get("RSC") === "1" || url.searchParams.has("_rsc");
}

async function networkFirst(req, cacheName, fallbackUrl) {
  try {
    const res = await fetch(req);
    const url = new URL(res.url || req.url);
    if (res.ok && !res.redirected && url.pathname !== "/login") {
      const cache = await caches.open(cacheName);
      cache.put(req, res.clone());
    }
    return res;
  } catch (err) {
    const cached = await caches.match(req, { ignoreVary: true });
    if (cached) return cached;
    if (fallbackUrl) return (await caches.match(fallbackUrl)) || Response.error();
    throw err;
  }
}

async function cacheFirst(req, cacheName) {
  const cached = await caches.match(req);
  if (cached) return cached;
  const res = await fetch(req);
  if (res.ok && !res.redirected) (await caches.open(cacheName)).put(req, res.clone());
  return res;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const p = url.pathname;
  // Never cache the API, the back office, exports or the login screen.
  if (p.startsWith("/api/") || p.startsWith("/admin") || p.startsWith("/login") || p === "/sw.js") return;

  if (p.startsWith("/_next/static/") || p.startsWith("/brand/") || p.startsWith("/icons/") || p.startsWith("/illustrations/")) {
    event.respondWith(cacheFirst(req, STATIC));
    return;
  }
  if (p.startsWith("/photos/") || p.startsWith("/uploads/")) {
    event.respondWith(cacheFirst(req, IMAGES));
    return;
  }
  if (isPageOrData(req, url)) {
    event.respondWith(networkFirst(req, PAGES, req.mode === "navigate" ? "/offline.html" : null));
  }
});
