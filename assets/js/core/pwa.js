// Offline page + "new version" notice, loaded on every page.
//  1. Registers sw.js, which shows offline.html when a page can't load without a network.
//  2. Notices when Semicolon is re-deployed while this tab is open and offers a one-click update.
//     No version number to bump: it compares the server's ETag (or Last-Modified + size) of the files
//     this page actually loaded with the copy the page started with. HEAD requests only, a few times an hour.
//  3. Shows a small notice when the connection drops while a page is open (the page keeps working).
(function () {
  "use strict";
  var CHECK_EVERY = 10 * 60 * 1000; // while the tab is visible
  var MIN_GAP = 2 * 60 * 1000;      // between checks triggered by coming back to the tab
  var MAX_FILES = 60;

  // ---------- Service worker ----------
  var swOK = "serviceWorker" in navigator &&
    (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1");
  var registration = null;
  if (swOK) {
    var hadController = !!navigator.serviceWorker.controller;
    addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").then(function (r) { registration = r; }).catch(function (e) {
        console.warn("Semicolon: offline support unavailable", e);
      });
    });
    // A new sw.js only arrives with a new deploy. On the first install there was no controller: say nothing.
    navigator.serviceWorker.addEventListener("controllerchange", function () { if (hadController) showUpdate(); hadController = true; });
  }

  // ---------- Toasts ----------
  var css = "" +
    ".sc-toasts{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:1000;display:grid;gap:10px;width:min(440px,calc(100vw - 24px));pointer-events:none}" +
    ".sc-toast{pointer-events:auto;display:flex;align-items:center;gap:12px;padding:12px 12px 12px 14px;background:var(--surface,#fff);color:var(--ink,#23232b);border:2.5px solid var(--line,#23232b);border-radius:20px;box-shadow:5px 5px 0 var(--line,#23232b);font:600 14.5px/1.4 Nunito,system-ui,sans-serif;animation:sc-toast-in .35s cubic-bezier(.2,1.4,.4,1) both}" +
    ".sc-toast.out{animation:sc-toast-out .2s ease-in both}" +
    ".sc-toast .sc-ico{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:12px;font-size:20px;background:var(--sc-tint,#f9a912);border:2px solid var(--line,#23232b)}" +
    ".sc-toast .sc-txt{flex:1;min-width:0}" +
    ".sc-toast b{display:block;font:800 16px/1.25 'Baloo 2',Nunito,system-ui,sans-serif}" +
    ".sc-toast small{display:block;color:var(--muted,#5f5f6b);font-size:13px}" +
    ".sc-toast .sc-go{flex:none;padding:8px 16px;font:800 15px/1.2 'Baloo 2',Nunito,sans-serif;color:#23232b;background:#f9a912;border:2px solid var(--line,#23232b);border-radius:99px;box-shadow:3px 3px 0 var(--line,#23232b);cursor:pointer}" +
    ".sc-toast .sc-go:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--line,#23232b)}" +
    ".sc-toast .sc-x{flex:none;width:30px;height:30px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--muted,#5f5f6b);font:700 20px/1 system-ui,sans-serif;cursor:pointer}" +
    ".sc-toast .sc-x:hover{background:color-mix(in srgb,currentColor 12%,transparent)}" +
    ".sc-toast button:focus-visible{outline:3px solid #7b4fd6;outline-offset:2px}" +
    "@keyframes sc-toast-in{from{opacity:0;transform:translateY(16px) scale(.96)}}" +
    "@keyframes sc-toast-out{to{opacity:0;transform:translateY(10px)}}" +
    "@media (max-width:760px){body.in-ws:not(.ws-done) .sc-toasts{bottom:calc(92px + env(safe-area-inset-bottom,0px))}}" +
    "@media (max-width:420px){.sc-toast{flex-wrap:wrap}.sc-toast .sc-txt{flex-basis:calc(100% - 94px)}.sc-toast .sc-go{flex:1 1 100%;order:5}}" +
    "@media (prefers-reduced-motion:reduce){.sc-toast,.sc-toast.out{animation:none}}";
  var box = null, toasts = {};

  function host() {
    if (box) return box;
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);
    box = document.createElement("div");
    box.className = "sc-toasts";
    box.setAttribute("role", "status");
    box.setAttribute("aria-live", "polite");
    document.body.appendChild(box);
    return box;
  }

  function hide(id) {
    var t = toasts[id];
    if (!t) return;
    delete toasts[id];
    clearTimeout(t._timer);
    t.classList.add("out");
    setTimeout(function () { t.remove(); }, 220);
  }

  // opts: { icon, tint, title, text, action, onAction, timeout }
  function show(id, opts) {
    hide(id);
    var t = document.createElement("div");
    t.className = "sc-toast";
    t.style.setProperty("--sc-tint", opts.tint);
    var ico = document.createElement("span"); ico.className = "sc-ico"; ico.setAttribute("aria-hidden", "true"); ico.textContent = opts.icon;
    var txt = document.createElement("div"); txt.className = "sc-txt";
    var b = document.createElement("b"); b.textContent = opts.title; txt.appendChild(b);
    if (opts.text) { var s = document.createElement("small"); s.textContent = opts.text; txt.appendChild(s); }
    t.appendChild(ico); t.appendChild(txt);
    if (opts.action) {
      var go = document.createElement("button"); go.type = "button"; go.className = "sc-go"; go.textContent = opts.action;
      go.addEventListener("click", opts.onAction);
      t.appendChild(go);
    }
    var x = document.createElement("button"); x.type = "button"; x.className = "sc-x"; x.setAttribute("aria-label", "Dismiss"); x.textContent = "×";
    x.addEventListener("click", function () { hide(id); if (id === "update") updateDismissed = true; });
    t.appendChild(x);
    host().appendChild(t);
    toasts[id] = t;
    if (opts.timeout) t._timer = setTimeout(function () { hide(id); }, opts.timeout);
  }

  // ---------- New version ----------
  var updateShown = false, updateDismissed = false, changedFiles = [];
  function showUpdate() {
    if (updateShown || updateDismissed) return;
    updateShown = true;
    show("update", {
      icon: "✨", tint: "#f9a912",
      title: "Semicolon just got an update",
      text: "Reload to get the newest version. Your progress stays saved.",
      action: "Update",
      onAction: function () {
        this.disabled = true; this.textContent = "Updating…";
        // A plain reload may reuse cached scripts and styles: download the changed ones first.
        var done = function () { location.reload(); };
        Promise.all(changedFiles.map(function (u) { return fetch(u, { cache: "reload" }).catch(function () {}); })).then(done, done);
        setTimeout(done, 8000);
      }
    });
  }

  var baseline = {}, lastCheck = 0, checking = false;

  function fingerprint(res) {
    if (!res || !res.ok) return "";
    var etag = res.headers.get("etag");
    if (etag) return etag.replace(/^W\//, "");
    var lm = res.headers.get("last-modified"), len = res.headers.get("content-length");
    return lm ? lm + "|" + (len || "") : "";
  }

  // The page itself and every same-origin script, stylesheet and data file it loaded (module imports included).
  function ownFiles() {
    var urls = [location.origin + location.pathname];
    performance.getEntriesByType("resource").forEach(function (e) {
      try {
        var u = new URL(e.name);
        if (u.origin !== location.origin || !/\.(js|mjs|css|html|json)$/.test(u.pathname) || /\/sw\.js$/.test(u.pathname)) return;
        var key = u.origin + u.pathname + u.search;
        if (urls.indexOf(key) < 0) urls.push(key);
      } catch (_) {}
    });
    return urls.slice(0, MAX_FILES);
  }

  // What this page started with: read the browser's own cached copy (no network), else ask the server once.
  function remember(url) {
    return fetch(url, { cache: "only-if-cached", mode: "same-origin" })
      .then(function (r) { if (r.body) r.body.cancel(); var f = fingerprint(r); if (!f) throw 0; return f; })
      .catch(function () { return fetch(url, { method: "HEAD", cache: "no-store" }).then(fingerprint); })
      .then(function (f) { baseline[url] = f; })
      .catch(function () { baseline[url] = ""; });
  }

  function check() {
    if (checking || updateShown || updateDismissed || !navigator.onLine) return Promise.resolve();
    checking = true;
    lastCheck = Date.now();
    if (registration) registration.update().catch(function () {});
    var urls = ownFiles();
    var fresh = urls.filter(function (u) { return !(u in baseline); });
    var known = urls.filter(function (u) { return baseline[u]; });
    return Promise.all(known.map(function (url) {
      return fetch(url, { method: "HEAD", cache: "no-store" }).then(function (r) {
        var now = fingerprint(r);
        return !!now && now !== baseline[url];
      }).catch(function () { return false; });
    })).then(function (changed) {
      changedFiles = known.filter(function (u, i) { return changed[i]; });
      if (changedFiles.length) showUpdate();
      return Promise.all(fresh.map(remember));
    }).then(function () { checking = false; }, function () { checking = false; });
  }

  function start() {
    Promise.all(ownFiles().map(remember)).then(function () { lastCheck = Date.now(); });
    setInterval(function () { if (!document.hidden) check(); }, CHECK_EVERY);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && Date.now() - lastCheck > MIN_GAP) check();
    });
  }
  // Take the starting fingerprints after the page has settled, off the critical path.
  addEventListener("load", function () {
    (window.requestIdleCallback || function (f) { setTimeout(f, 1500); })(start, { timeout: 5000 });
  });

  // ---------- Install as an app ----------
  // Any element with [data-install-app] (the footer's "Get the app" card) becomes an install button.
  // Chrome / Edge / Samsung Internet: their own install dialog. iPhone / iPad Safari and others: short steps.
  var installPrompt = null;
  var ua = navigator.userAgent;
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  function standalone() { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; }

  function installState() {
    var state = standalone() ? "installed" : installPrompt ? "ready" : "manual";
    document.querySelectorAll("[data-install-app]").forEach(function (el) {
      el.dataset.state = state;
      el.hidden = state === "installed"; // already running as the app
    });
  }

  function installSteps() {
    var steps;
    if (isIOS) steps = "Tap Share (the square with an arrow ⬆️), then “Add to Home Screen”.";
    else if (/Android/.test(ua) && /Firefox/.test(ua)) steps = "Open the browser menu ⋮ and tap “Install”.";
    else if (/Android/.test(ua)) steps = "Open the browser menu ⋮ and tap “Install app” or “Add to Home screen”.";
    else if (/Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua)) steps = "In Safari choose File → “Add to Dock”.";
    else if (/Firefox/.test(ua)) steps = "Firefox on computers can't install web apps. Open Semicolon in Chrome or Edge to install it.";
    else steps = "Use the install icon in the address bar, or the browser menu → “Install Semicolon”.";
    show("install", { icon: "📲", tint: "#b9a3ff", title: "Add Semicolon to your home screen", text: steps, timeout: 15000 });
  }

  function install() {
    if (standalone()) return;
    if (!installPrompt) { installSteps(); return; }
    var p = installPrompt;
    installPrompt = null; // a prompt can only be used once
    p.prompt();
    p.userChoice.then(function (choice) {
      if (choice.outcome !== "accepted") installState();
    }).catch(installState);
  }

  addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); // no browser banner: the footer offers it instead
    installPrompt = e;
    installState();
  });
  addEventListener("appinstalled", function () {
    installPrompt = null;
    installState();
    show("install", { icon: "🎉", tint: "#d7f5df", title: "Semicolon is installed", text: "Open it from your home screen or app list.", timeout: 6000 });
  });
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-install-app] button, button[data-install-app]");
    if (btn) install();
  });
  // footer.js draws the footer before this script runs (this one is deferred).
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", installState); else installState();

  // ---------- Connection lost / back ----------
  function offline() {
    hide("online");
    show("offline", {
      icon: "📡", tint: "#ffdde2",
      title: "You're offline",
      text: "You can keep going on this page. Opening another page needs a connection."
    });
  }
  addEventListener("offline", offline);
  addEventListener("online", function () {
    if (!toasts.offline) { check(); return; }
    hide("offline");
    show("online", { icon: "✅", tint: "#d7f5df", title: "Back online", timeout: 3500 });
    check();
  });
  if (!navigator.onLine) addEventListener("DOMContentLoaded", offline);
})();
