(() => {
  const desktop = document.getElementById("menu");
  const burger = document.getElementById("burger");
  if (!burger) return;

  const mobile = matchMedia(burger.dataset.mobileQuery || "(max-width: 980px)");
  const anchor = burger.closest("[data-menu-anchor], .learn-nav-row, nav");
  const path = location.pathname.split("/").pop() || "index.html";
  const panel = document.createElement("nav");
  panel.id = "mobileMenu";
  panel.className = "site-mobile-menu";
  panel.hidden = true;
  panel.setAttribute("aria-label", "Main menu");
  anchor.append(panel);

  const svg = (name, className) => {
    const ns = "http://www.w3.org/2000/svg";
    const icon = document.createElementNS(ns, "svg");
    icon.setAttribute("class", className);
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("focusable", "false");
    const use = document.createElementNS(ns, "use");
    use.setAttribute("href", "assets/images/lesson-icons.svg#" + name);
    icon.append(use);
    return icon;
  };

  function entry(label, icon, href, pickerMode, memberOnly = false) {
    const localPicker = pickerMode && path === "learn.html";
    const item = document.createElement(localPicker ? "button" : "a");
    if (localPicker) {
      item.type = "button";
      item.dataset.open = pickerMode;
      item.setAttribute("aria-haspopup", "dialog");
    } else {
      item.href = href;
      if (href === path) item.setAttribute("aria-current", "page");
    }
    item.className = "site-menu-item";
    if (memberOnly) item.dataset.memberOnly = "";
    item.append(svg(icon, "site-menu-icon"), document.createTextNode(label));
    if (!localPicker) item.append(svg("next", "site-menu-arrow"));
    return item;
  }

  const primary = [
    ["My Learning", "book", "learn.html", null, true],
    ["All courses", "compass", "learn.html#courses", "all", true],
    ["Completed", "cap", "learn.html#completed", "done", true],
    ["The Lab", "flask", "lab.html", null, true],
    ["Profile", "user", "profile.html", null, true],
    ["Learning Studio", "spark", "studio.html", null, true],
    ["Programs", "map", "programs.html"],
    ["Home", "home", "index.html"]
  ];
  const additional = [
    ["About Us", "spark", "about.html"], ["How It Works", "play", "how-it-works.html"],
    ["Blog", "page", "blog.html"], ["Team", "talk", "team.html"],
    ["Contact", "keyboard", "contact.html"], ["Join the Team", "plus", "join-team.html"],
    ["Privacy Policy", "lock", "privacy.html"], ["Terms of Use", "check", "terms.html"]
  ];
  for (const args of primary) panel.append(entry(...args));

  const more = document.createElement("details");
  more.className = "site-menu-more";
  const summary = document.createElement("summary");
  summary.className = "site-menu-item";
  summary.append(svg("compass", "site-menu-icon"), document.createTextNode("More pages"), svg("next", "site-menu-arrow"));
  more.append(summary, ...additional.map(args => entry(...args)));
  panel.append(more);

  const account = document.createElement("div");
  account.className = "site-menu-account";
  const login = entry("Sign in / Join", "user", "login.html?mode=join");
  login.dataset.auth = "guest";
  const out = document.createElement("button");
  out.type = "button";
  out.className = "site-menu-item";
  out.dataset.memberOnly = "";
  out.textContent = "Sign out";
  out.onclick = () => window.dispatchEvent(new Event("semicolon:signout"));
  account.append(login, out);
  panel.append(account);

  desktop?.querySelector("a.on")?.setAttribute("aria-current", "page");
  burger.setAttribute("aria-controls", panel.id);

  function setMenu(open, restoreFocus = false) {
    panel.hidden = !open;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) {
      const current = panel.querySelector('[aria-current="page"]');
      more.open = !!current?.closest("details");
      panel.scrollTop = 0;
      const focus = current?.getClientRects().length ? current : [...panel.children].find(el => el.getClientRects().length);
      if (!focus) return;
      focus.focus({ preventScroll: true });
      const clipped = focus.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom + 8;
      if (clipped > 0) panel.scrollTop = clipped;
    } else if (restoreFocus) burger.focus({ preventScroll: true });
  }
  setMenu(false);

  burger.addEventListener("click", () => setMenu(panel.hidden));
  panel.addEventListener("click", event => {
    if (event.target.closest("a,button")) setMenu(false, !!event.target.closest("[data-open], [data-member-only]"));
  });
  document.addEventListener("click", event => {
    if (!panel.hidden && !burger.contains(event.target) && !panel.contains(event.target)) setMenu(false);
  });
  document.addEventListener("focusin", event => {
    if (!panel.hidden && !burger.contains(event.target) && !panel.contains(event.target)) setMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !panel.hidden) { event.preventDefault(); setMenu(false, true); }
  });
  mobile.addEventListener("change", event => { if (!event.matches) setMenu(false); });
})();
