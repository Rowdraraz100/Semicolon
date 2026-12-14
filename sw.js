// Semicolon service worker: one job, show offline.html when a page can't load because there is no network.
// Pages always come from the network first, so learners never get a stale copy of the site, and nothing
// except the offline page is cached. Scripts, styles, Firebase and the Lab sandbox are left alone.
const CACHE = "semicolon-offline-v1";
const OFFLINE_URL = new URL("offline.html", self.location).href;
const SANDBOX = new URL("assets/sandbox/", self.location).href;
const REFRESH_EVERY = 6 * 60 * 60 * 1000; // re-download offline.html at most every 6 hours
let lastRefresh = 0;

async function cacheOfflinePage() {
  const res = await fetch(OFFLINE_URL, { cache: "no-cache" });
  if (!res.ok) throw new Error(`offline.html: HTTP ${res.status}`);
  await (await caches.open(CACHE)).put(OFFLINE_URL, res);
  lastRefresh = Date.now();
}

self.addEventListener("install", event => {
  event.waitUntil(cacheOfflinePage().then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith("semicolon-") && n !== CACHE).map(n => caches.delete(n)));
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.mode !== "navigate" || req.method !== "GET") return;
  if (new URL(req.url).origin !== self.location.origin || req.url.startsWith(SANDBOX)) return;

  event.respondWith((async () => {
    try {
      const res = (await event.preloadResponse) || (await fetch(req));
      // Online: keep the saved offline page fresh after a deploy (in the background, rate-limited).
      if (Date.now() - lastRefresh > REFRESH_EVERY) event.waitUntil(cacheOfflinePage().catch(() => {}));
      return res;
    } catch {
      // Only a network failure gets here. A 404 or 500 from the server is passed through above.
      const page = await caches.match(OFFLINE_URL);
      return page || new Response("<!DOCTYPE html><meta charset=utf-8><title>Offline</title><p>You're offline. Reconnect and reload the page.</p>",
        { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
    }
  })());
});
