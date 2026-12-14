// The signed-in user's chip in the nav, drawn straight away from the last known user,
// so a signed-in visitor never sees "Sign In" flash while Firebase is still loading.
//
// - A one-line inline script in every page's <head> adds .signed-in to <html> when a user is
//   remembered; CSS then hides [data-auth="signin"] and [data-auth="guest"] from the first paint.
// - This file (a plain script, loaded before the modules) draws the chip from that memory.
// - assets/js/core/auth.js calls SemicolonSession.set(user) once Firebase answers, which updates
//   or clears the memory and redraws. Sign out asks auth.js via the "semicolon:signout" event.
(function () {
  const KEY = "semicolon-user";

  function initials(name) {
    return (name || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  }

  function avatar(u) {
    const pic = document.createElement("span");
    pic.className = "user-pic";
    pic.textContent = initials(u.name);
    pic.setAttribute("aria-hidden", "true");
    const photos = [u.photo, u.fallbackPhoto].filter(Boolean);
    if (photos.length) {
      const img = document.createElement("img");
      img.alt = "";
      img.referrerPolicy = "no-referrer";
      let attempt = 0;
      img.onerror = () => {
        if (++attempt < photos.length) img.src = photos[attempt];
        else img.remove();
      };
      img.src = photos[0];
      pic.append(img);
    }
    return pic;
  }

  function profileLink() {
    const link = document.createElement("a");
    link.href = "profile.html";
    link.textContent = "My profile";
    if (location.pathname.endsWith("/profile.html")) link.setAttribute("aria-current", "page");
    return link;
  }

  function learningLink() {
    const link = document.createElement("a");
    link.href = "learn.html";
    link.textContent = "My Learning";
    link.setAttribute("data-member-only", "");
    if (location.pathname.endsWith("/learn.html")) link.setAttribute("aria-current", "page");
    return link;
  }

  function profileShortcut(u) {
    const link = profileLink();
    link.className = "user-shortcut";
    link.dataset.auth = "user";
    link.setAttribute("aria-label", "My profile");
    link.replaceChildren(avatar(u));
    return link;
  }

  function signOutButton(onClick) {
    const out = document.createElement("button");
    out.type = "button";
    out.className = "user-out";
    out.textContent = "Sign out";
    out.addEventListener("click", () => {
      onClick?.();
      window.dispatchEvent(new Event("semicolon:signout"));
    });
    return out;
  }

  function chip(u) {
    const wrap = document.createElement("div");
    wrap.className = "user-chip";
    wrap.dataset.auth = "user";
    const details = document.createElement("details");
    details.className = "user-disclosure";
    const trigger = document.createElement("summary");
    trigger.className = "user-trigger";
    trigger.setAttribute("aria-label", "Account options");
    const link = profileLink();
    link.className = "user-link";
    link.setAttribute("aria-label", "My profile");
    const name = document.createElement("span");
    name.className = "user-name";
    name.textContent = (u.name || "Learner").trim().split(/\s+/)[0];
    link.replaceChildren(avatar(u), name);
    const menu = document.createElement("div");
    menu.className = "user-menu";
    menu.append(profileLink(), learningLink(), signOutButton(() => { details.open = false; }));
    details.append(trigger, menu);
    wrap.append(link, details);
    details.addEventListener("keydown", e => {
      if (e.key === "Escape" && details.open) {
        e.preventDefault();
        details.open = false;
        trigger.focus();
      }
    });
    return wrap;
  }

  function mobileAccount(u, hasProfileLink) {
    const group = document.createElement("div");
    group.className = "mobile-account";
    group.dataset.auth = "user";
    if (!hasProfileLink) {
      const profile = profileLink();
      const name = document.createElement("small");
      name.textContent = u.name;
      profile.append(name);
      group.append(profile);
    }
    group.append(signOutButton());
    return group;
  }

  // Draw the page for this user (or for a signed-out visitor when u is null).
  function draw(u) {
    document.documentElement.classList.toggle("signed-in", !!u);
    document.querySelectorAll('[data-auth="user"]').forEach(el => el.remove());
    if (u) {
      const menu = document.getElementById("menu");
      if (menu) {
        if (!menu.querySelector("[data-learning-nav]")) {
          const learning = learningLink();
          learning.className = "learning-nav-link";
          learning.dataset.auth = "user";
          menu.prepend(learning);
        }
        menu.append(mobileAccount(u, !!menu.querySelector('a[href="profile.html"]')));
      }
      const shortcutSlot = document.querySelector("[data-profile-shortcut]");
      if (shortcutSlot) shortcutSlot.prepend(profileShortcut(u));
      document.querySelectorAll('[data-auth="signin"]').forEach(el => {
        const account = chip(u);
        el.after(account);
        if (menu && el.closest("header .right")) account.after(profileShortcut(u));
      });
    }
    const who = document.getElementById("loginWho"); // login page "You're signed in" panel
    if (who && u) who.textContent = u.name || "Learner";
  }

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  }

  window.SemicolonSession = {
    // Called with the Firebase user (or null) whenever sign-in state is known.
    set(user) {
      document.documentElement.dataset.signedIn = user ? "yes" : "no";
      const u = user ? {
        name: user.displayName || user.email || "Learner",
        photo: user.photoURL || "",
        fallbackPhoto: user.providerData?.find(provider => provider.photoURL && provider.photoURL !== user.photoURL)?.photoURL || ""
      } : null;
      const before = JSON.stringify(read());
      try { u ? localStorage.setItem(KEY, JSON.stringify(u)) : localStorage.removeItem(KEY); } catch (e) {}
      // Redraw only when something changed, so the avatar doesn't blink on every page.
      const hasChip = !!document.querySelector('[data-auth="user"]');
      if (JSON.stringify(u) !== before || hasChip !== !!u) draw(u);
    },
    remembered: read
  };

  document.addEventListener("click", e => {
    document.querySelectorAll(".user-disclosure[open]").forEach(details => {
      if (!details.contains(e.target)) details.open = false;
    });
  });

  draw(read());
})();
