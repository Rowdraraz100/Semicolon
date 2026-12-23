// Public learning shell and lesson assets. Never cache authenticated API or database responses.
const CACHE = "semicolon-v1.0.2";
const urls = [
  "index.html",
  "programs.html",
  "learn.html",
  "lab.html",
  "profile.html",
  "studio.html",
  "content-viewer.html",
  "certificate.html",
  "offline.html",
  "verify-certificate.html",
  "manifest.webmanifest",
  "assets/css/account.css",
  "assets/css/admin.css",
  "assets/css/article.css",
  "assets/css/brand.css",
  "assets/css/certificate.css",
  "assets/css/home.css",
  "assets/css/lab-demo.css",
  "assets/css/lab.css",
  "assets/css/learn.css",
  "assets/css/learning-upgrades.css",
  "assets/css/main.css",
  "assets/css/mobile-nav.css",
  "assets/css/pages.css",
  "assets/css/preloader.css",
  "assets/css/profile.css",
  "assets/css/site-content.css",
  "assets/images/app/icon-192.png",
  "assets/images/app/icon-512.png",
  "assets/images/app/icon-maskable-192.png",
  "assets/images/app/icon-maskable-512.png",
  "assets/images/favicon.svg",
  "assets/images/lesson-icons.svg",
  "assets/images/semicolon-mark.svg",
  "assets/js/core/about.js",
  "assets/js/core/access.js",
  "assets/js/core/article.js",
  "assets/js/core/auth.js",
  "assets/js/core/certificates.js",
  "assets/js/core/code-editor.js",
  "assets/js/core/content-progress.js",
  "assets/js/core/firebase.js",
  "assets/js/core/footer.js",
  "assets/js/core/guard.js",
  "assets/js/core/hearts.js",
  "assets/js/core/i18n.js",
  "assets/js/core/progress.js",
  "assets/js/core/pwa.js",
  "assets/js/core/sandbox.js",
  "assets/js/core/session.js",
  "assets/js/core/site-copy.js",
  "assets/js/core/site-data.js",
  "assets/js/core/site.js",
  "assets/js/core/sync.js",
  "assets/js/core/tutor.js",
  "assets/js/data/catalog.js",
  "assets/js/data/curriculum.js",
  "assets/js/data/i18n-bn-pages.js",
  "assets/js/data/i18n-bn.js",
  "assets/js/data/lab-modes.js",
  "assets/js/data/lab/bug-cases.js",
  "assets/js/data/lab/content.js",
  "assets/js/data/lab/demo.js",
  "assets/js/data/lab/mysteries.js",
  "assets/js/data/lab/reverse.js",
  "assets/js/data/lab/spots.js",
  "assets/js/data/lessons/basic-skills.js",
  "assets/js/data/lessons/bn/python-beginner.js",
  "assets/js/data/lessons/soft-skills.js",
  "assets/js/data/lessons/subjects.js",
  "assets/js/data/lessons/technology.js",
  "assets/js/data/module-intros.js",
  "assets/js/data/site-blog.js",
  "assets/js/data/site-courses.js",
  "assets/js/data/site-pages.js",
  "assets/js/pages/adventure.js",
  "assets/js/pages/article-editor.js",
  "assets/js/pages/blog.js",
  "assets/js/pages/certificate-pdf.js",
  "assets/js/pages/certificate.js",
  "assets/js/pages/content-viewer.js",
  "assets/js/pages/founder-story.js",
  "assets/js/pages/home.js",
  "assets/js/pages/how-it-works.js",
  "assets/js/pages/lab.js",
  "assets/js/pages/lab/bug-hunter.js",
  "assets/js/pages/lab/content.js",
  "assets/js/pages/lab/daily.js",
  "assets/js/pages/lab/demo.js",
  "assets/js/pages/lab/reverse.js",
  "assets/js/pages/lab/sprint.js",
  "assets/js/pages/lab/state.js",
  "assets/js/pages/lab/ui.js",
  "assets/js/pages/leaderboard.js",
  "assets/js/pages/learn.js",
  "assets/js/pages/learning-dashboard.js",
  "assets/js/pages/login.js",
  "assets/js/pages/profile.js",
  "assets/js/pages/programs.js",
  "assets/js/pages/sound.js",
  "assets/js/pages/studio.js",
  "assets/js/pages/verify-certificate.js",
  "assets/sandbox/runner.html",
  "assets/sandbox/runner.js",
  "assessment.html",
  "placement.html",
  "assets/css/placement.css",
  "assets/js/data/placement-questions.js",
  "assets/js/pages/placement.js",
  "study.html",
  "public-portfolio.html",
  "assets/js/core/learning-api.js",
  "assets/js/core/study-items.js",
  "assets/js/core/media.js",
  "assets/js/core/learning-translation.js",
  "assets/js/core/verified-progress.js",
  "assets/js/pages/assessment.js",
  "assets/js/pages/public-portfolio.js",
  "assets/js/pages/study.js",
  "play.html",
  "assets/css/adventure-hub.css",
  "assets/css/motion.css",
  "assets/js/core/game-engine.js",
  "assets/js/core/game-rules.js",
  "assets/js/core/bit-avatar.js",
  "assets/js/core/voice-learning.js",
  "assets/js/data/play-games.js",
  "assets/js/pages/play-arena.js",
  "assets/js/pages/play-labs.js",
  "assets/js/pages/play-hub.js",
  "assets/js/core/navigation-progress.js"
];
const absolute = path => new URL(path, self.location).href;
const staticURLs = new Set(urls.map(absolute));
const firebaseModules = ["firebase-app.js", "firebase-auth.js", "firebase-database.js", "firebase-analytics.js", "firebase-functions.js", "firebase-storage.js"].map(file => "https://www.gstatic.com/firebasejs/13.5.0/" + file);
const offlinePage = absolute("offline.html");

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Require the offline fallback and learning shell before replacing a working cache.
    const required = ["offline.html", "learn.html", "assets/js/pages/learn.js", "assets/js/data/catalog.js", "assets/js/core/progress.js", "assets/js/core/sync.js"];
    await cache.addAll(required);
    // Optional pages/assets should not block the core lesson shell from installing.
    const requiredSet = new Set(required);
    await Promise.allSettled(urls.filter(url => !requiredSet.has(url)).map(url => cache.add(url)));
    await Promise.allSettled(firebaseModules.map(url => cache.add(url)));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(name => name.startsWith("semicolon-") && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url), sameOrigin = url.origin === self.location.origin;
  const canonical = url.origin + url.pathname;
  const page = request.mode === "navigate" && sameOrigin;
  const listed = staticURLs.has(canonical);
  const localAsset = sameOrigin && /^.*\/assets\/(?:css|js|images|sandbox)\//.test(url.pathname);
  const publicCDN = (url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/")) ||
    url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com" ||
    (url.hostname === "cdn.jsdelivr.net" && /\/(?:pyodide|jspdf)@/.test(url.pathname));
  if (!page && !listed && !localAsset && !publicCDN) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = page && canonical === new URL("./", self.location).href ? absolute("index.html") : listed ? canonical : request;
    try {
      const response = await fetch(request);
      if ((listed || localAsset || publicCDN) && (response.ok || response.type === "opaque")) {
        try { await cache.put(key, response.clone()); } catch {}
      }
      return response;
    } catch {
      const cached = await cache.match(key);
      if (cached) return cached;
      if (page) return (await cache.match(offlinePage)) || new Response("Offline. Reconnect to open this page.", { status: 503 });
      return Response.error();
    }
  })());
});
