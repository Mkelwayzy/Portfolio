/* HTML: network first with a short timeout, then cache. Versioned assets and images: cache first. */
const CACHE = "mk-portfolio-v111";
const IMG_CACHE = "mk-portfolio-img-v1";
const SHELL = ["./Portfolio.html", "./offline.html", "./assets/favicon.svg", "./assets/icon-192.png", "./assets/css/styles.css", "./assets/css/upgrade.css", "./assets/css/tailwind.css"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith("mk-portfolio-") && key !== CACHE && key !== IMG_CACHE).map((key) => caches.delete(key))))
  );
  event.waitUntil(self.clients.claim().then(() => self.clients.matchAll({ type: "window" })).then((cs) => cs.forEach((c) => { try { c.navigate(c.url); } catch (e) {} })));
});

function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms)); }

async function cacheFirst(req, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === "opaque") cache.put(req, res.clone());
  return res;
}

async function staleWhileRevalidate(req, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(req);
  const net = fetch(req).then((res) => { if (res.ok || res.type === "opaque") cache.put(req, res.clone()); return res; }).catch(() => null);
  return hit || (await net) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  const isImg = req.destination === "image" || url.pathname.startsWith("/_vercel/image");
  if (same && (req.mode === "navigate" || req.destination === "document")) {
    event.respondWith(
      Promise.race([fetch(req, { cache: "no-cache" }), timeout(8000)])
        .then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; })
        .catch(() => {
          fetch(req, { cache: "no-cache" }).then((res) => { if (res.ok) caches.open(CACHE).then((c) => c.put(req, res)); }).catch(() => {});
          return caches.match(req).then((hit) => hit || caches.match("./Portfolio.html") || caches.match("./offline.html"));
        })
    );
    return;
  }
  if (same && (url.search.includes("v=") || url.pathname.startsWith("/assets/blog/") || url.pathname.startsWith("/assets/cdn/") || url.pathname.startsWith("/_vercel/image"))) {
    event.respondWith(cacheFirst(req, isImg ? IMG_CACHE : CACHE).catch(() => caches.match(req)));
    return;
  }
  if (isImg && url.hostname.endsWith("supabase.co")) {
    event.respondWith(cacheFirst(req, IMG_CACHE).catch(() => caches.match(req)));
    return;
  }
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com" || url.hostname === "cdn.jsdelivr.net") {
    event.respondWith(staleWhileRevalidate(req, CACHE));
    return;
  }
  if (same) event.respondWith(staleWhileRevalidate(req, CACHE));
});
