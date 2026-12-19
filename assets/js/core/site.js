(() => {
  let desktop = document.getElementById("menu");
  let burger = document.getElementById("burger");
  if (!burger) {
    const right = document.querySelector("header.wrap nav .right");
    if (!right) return;
    burger = document.createElement("button"); burger.type = "button"; burger.id = "burger"; burger.className = "burger";
    burger.innerHTML = "<span></span><span></span><span></span>";
    right.append(burger);
  }

  const mobile = matchMedia(burger.dataset.mobileQuery || "(max-width: 980px)");
  const anchor = burger.closest("[data-menu-anchor], .learn-nav-row, nav");
  const path = location.pathname.split("/").pop() || "index.html";
  if (!desktop) {
    desktop = anchor.querySelector(".links");
    if (!desktop) {
      desktop = document.createElement("div"); desktop.className = "links";
      anchor.insertBefore(desktop, anchor.querySelector(".right"));
    }
    desktop.id = "menu";
  }
  if (path !== "learn.html") {
    anchor.classList.add("site-desktop-nav");
    const header = anchor.closest("header.wrap");
    if (header && "ResizeObserver" in window) {
      const resize = () => document.documentElement.style.setProperty("--site-navbar-height", Math.ceil(anchor.getBoundingClientRect().height) + 10 + "px");
      new ResizeObserver(resize).observe(anchor); resize();
    }
  }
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
      if (href === path || href === path + location.hash) item.setAttribute("aria-current", "page");
    }
    item.className = "site-menu-item";
    if (memberOnly) item.dataset.memberOnly = "";
    item.append(svg(icon, "site-menu-icon"), document.createTextNode(label));
    if (!localPicker) item.append(svg("next", "site-menu-arrow"));
    return item;
  }

  const primary = [
    ["Home", "home", "index.html"],
    ["Search", "compass", "study.html#search"],
    ["My Learning", "book", "learn.html", null, true],
    ["All courses", "compass", "learn.html#courses", "all", true],
    ["Completed", "cap", "learn.html#completed", "done", true],
    ["The Lab", "flask", "lab.html", null, true],
    ["Profile", "user", "profile.html", null, true],
    ["Learning Studio", "spark", "studio.html", null, true],
    ["Study centre", "book", "study.html#notes", null, true],
    ["Notifications", "talk", "study.html#notifications", null, true],
    ["Programs", "map", "programs.html"],
    ["Adventure", "spark", "play.html"]
  ];
  const additional = [
    ["About Us", "spark", "about.html"], ["How It Works", "play", "how-it-works.html"],
    ["Blog", "page", "blog.html"], ["Team", "talk", "team.html"],
    ["Contact", "keyboard", "contact.html"], ["Join the Team", "plus", "join-team.html"]
  ];
  const allPages = [...primary, ...additional];
  for (const args of allPages) panel.append(entry(...args));
  // Both presentations share the same destinations. Signed-in desktops keep
  // only the main learning links visible and use the menu for everything else.
  const desktopPrimary = new Set(["learn.html", "lab.html", "programs.html", "play.html"]);
  const sidebarPrimary = new Set(["index.html", "learn.html", "learn.html#courses", "learn.html#completed", "lab.html", "profile.html", "programs.html", "play.html"]);
  const desktopItems = allPages.map(args => {
    const item = entry(...args);
    if (path === "learn.html") {
      item.className = "side-link";
      item.querySelector(".site-menu-arrow")?.remove();
      item.querySelector(".site-menu-icon")?.classList.add("learn-icon");
    } else {
      item.className = "desktop-nav-link";
      if (desktopPrimary.has(args[2])) item.classList.add("desktop-primary");
      const shortLabels = { "My Learning": "Learn", "All courses": "Courses", "The Lab": "Lab", "Learning Studio": "Studio", "Study centre": "Study", "Notifications": "Alerts", "About Us": "About", "How It Works": "How it works", "Join the Team": "Join team" };
      const full = document.createElement("span"), short = document.createElement("span");
      full.className = "desktop-label-full"; full.textContent = args[0];
      short.className = "desktop-label-short"; short.textContent = shortLabels[args[0]] || args[0];
      item.setAttribute("title", args[0]); item.setAttribute("aria-label", args[0]); item.replaceChildren(full, short);
    }
    if (args[2] === "learn.html") item.dataset.learningNav = "";
    if (item.getAttribute("aria-current") === "page") item.classList.add("on");
    return item;
  });
  if (path === "learn.html") {
    const more = document.createElement("details");
    more.className = "side-more";
    const summary = document.createElement("summary");
    summary.textContent = "More pages";
    more.append(summary);
    desktopItems.forEach((item, i) => {
      if (!sidebarPrimary.has(allPages[i][2])) more.append(item);
    });
    desktop.replaceChildren(...desktopItems.filter((_, i) => sidebarPrimary.has(allPages[i][2])), more);
  } else desktop.replaceChildren(...desktopItems);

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
  const desktopOut = out.cloneNode(true); desktopOut.className = path === "learn.html" ? "side-link" : "desktop-nav-link desktop-signout"; desktopOut.onclick = out.onclick;
  desktop.append(desktopOut);

  desktop?.querySelector("a.on")?.setAttribute("aria-current", "page");
  burger.setAttribute("aria-controls", panel.id);

  function setMenu(open, restoreFocus = false) {
    panel.hidden = !open;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) {
      panel.scrollTop = 0;
      const first = [...panel.querySelectorAll("a,button")].find(el => el.getClientRects().length);
      first?.focus({ preventScroll: true });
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
  mobile.addEventListener("change", () => setMenu(false));
  new MutationObserver(() => {
    if (!burger.getClientRects().length) setMenu(false);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-signed-in"] });
})();
