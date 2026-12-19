// Lightweight navigation feedback. No click is intercepted and no transition
// delays an actual page change; the progress indicator is purely visual.
(() => {
  const root = document.documentElement, key = "semicolon-navigation-pending";
  const style = document.createElement("style");
  style.textContent = "html.semicolon-nav-loading::after{content:'';position:fixed;top:0;left:0;right:0;height:3px;z-index:2147483646;pointer-events:none;background:linear-gradient(90deg,#f9a912,#f47b20,#ec2a5c);transform-origin:left center;transform:scaleX(var(--semicolon-nav-pct,.04));opacity:1;box-shadow:0 0 8px #f9a91266;transition:transform .18s ease,opacity .18s ease}html.semicolon-nav-finish::after{opacity:0}@media(prefers-reduced-motion:reduce){html.semicolon-nav-loading::after{transition:none}}";
  document.head.appendChild(style);
  let interval, hide, safety, running = false, progress = .07;
  function show() {
    if (running) return;
    running = true; progress = .07;
    clearTimeout(hide); root.classList.remove("semicolon-nav-finish");
    root.style.setProperty("--semicolon-nav-pct",progress);
    root.classList.add("semicolon-nav-loading");
    interval = setInterval(() => {
      progress += (.92 - progress) * .12;
      root.style.setProperty("--semicolon-nav-pct",progress.toFixed(3));
    }, 160);
    clearTimeout(safety); safety = setTimeout(finish, 12000);
  }
  function finish() {
    clearInterval(interval); clearTimeout(safety);
    if (!running) return;
    running = false; root.style.setProperty("--semicolon-nav-pct","1");
    hide = setTimeout(() => {
      root.classList.add("semicolon-nav-finish");
      hide = setTimeout(() => { root.classList.remove("semicolon-nav-loading","semicolon-nav-finish"); root.style.removeProperty("--semicolon-nav-pct"); }, 190);
    }, 150);
  }
  let pending = false;
  try { pending = !!sessionStorage.getItem(key); sessionStorage.removeItem(key); } catch {}
  if (pending) show();
  else setTimeout(() => { if (document.readyState !== "complete") show(); }, 150);
  window.addEventListener("load",finish,{once:true});
  window.addEventListener("pageshow",event => { if(event.persisted)finish(); });
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.("a[href]");
    if (!link || link.hasAttribute("download") || link.target && link.target !== "_self") return;
    let url;
    try { url = new URL(link.href); } catch { return; }
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    if (url.pathname === location.pathname && url.search === location.search && url.hash !== location.hash) return;
    if (url.href === location.href) return;
    queueMicrotask(() => {
      if(event.defaultPrevented)return;
      try { sessionStorage.setItem(key,"1"); } catch {}
      show();
    });
  });
})();
