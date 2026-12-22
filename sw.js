/* Service worker for sefkanarikan.dk.
   - Pages and data: network first, so visitors always get the newest events; a cached copy is used only offline.
   - Versioned css/js and images: cache first (their URL changes when the file changes).
   - Offline with nothing cached: offline.html.
   Event pages filter out anything that has already ended on the visitor's clock, so an old cached
   copy can never present an ended event as upcoming. */
const VERSION = "v4-2026-12-23";
const CORE = ["./", "./index.html", "./daily.html", "./offline.html", "./manifest.webmanifest", "./assets/favicon.svg", "./assets/icon-192.png"];
const PAGES = "pages-" + VERSION, STATIC = "static-" + VERSION;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(PAGES).then((c) => c.addAll(CORE)).catch(() => {}));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => !k.endsWith(VERSION)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("message", (e) => { if (e.data === "skipWaiting") self.skipWaiting(); });

self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  const isPage = req.mode === "navigate" || req.destination === "document";
  const isData = url.pathname.includes("/data/");
  if (isPage || isData) {
    e.respondWith(
      fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(PAGES).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: isPage }).then((hit) => hit || (isPage ? caches.match("./offline.html") : Response.error())))
    );
    return;
  }
  if (/\.(css|js|png|jpg|jpeg|svg|webp|woff2?)$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(STATIC).then((c) => c.put(req, copy)); }
      return res;
    })));
  }
});
