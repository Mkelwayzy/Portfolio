/* Tools hub service worker. Scope /en/tools/ only. Cache 1795961025. */
const CACHE = "mk-tools-en-1795961025";
const PRE = ["/en/tools/","/en/tools/manifest.webmanifest","/assets/css/pages.css?v=1795961025","/assets/favicon.svg","/assets/marketing-logo.svg","/assets/icon-192.png","/assets/icon-512.png","/assets/icon-maskable-512.png","/assets/vendor/pdf-lib.min.js","/assets/vendor/fontkit.umd.min.js","/assets/cv/fonts/IBMPlexSansArabic-Regular.ttf","/assets/cv/fonts/IBMPlexSansArabic-Bold.ttf","/assets/js/tools-hub.js?v=1795961025","/assets/js/portfolio-ranker.js?v=1795961025","/assets/js/quote-link.js?v=1795961025","/assets/js/focus-timer.js?v=1795961025","/assets/js/pricing.js?v=1795961025","/assets/js/installments-tracker.js?v=1795961025","/assets/js/brand-handover.js?v=1795961025","/assets/js/feedback-board.js?v=1795961025","/assets/js/cv-builder.js?v=1795961025"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(PRE.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("mk-tools-en-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request; if (r.method !== "GET") return; const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (r.mode === "navigate") { e.respondWith(fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then((ch) => ch.put("/en/tools/", c)); } return res; }).catch(() => caches.match("/en/tools/").then((m) => m || Response.error()))); return; }
  if (u.pathname.startsWith("/assets/") || u.pathname.startsWith("/en/tools/")) e.respondWith(caches.match(r).then((m) => m || fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then((ch) => ch.put(r, c)); } return res; })));
});
