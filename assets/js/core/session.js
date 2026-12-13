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

  function chip(u) {
    const wrap = document.createElement("details");
    wrap.className = "user-chip";
    wrap.dataset.auth = "user";

    const trigger = document.createElement("summary");
    trigger.className = "user-trigger";
    trigger.setAttribute("aria-label", "Account options");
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

    const name = document.createElement("span");
    name.className = "user-name";
    name.textContent = (u.name || "Learner").trim().split(/\s+/)[0];
    trigger.append(pic, name);

    const link = document.createElement("a");
    link.href = "profile.html";
    link.textContent = "My profile";

    const out = document.createElement("button");
    out.type = "button";
    out.className = "user-out";
    out.textContent = "Sign out";
    out.addEventListener("click", () => {
      wrap.open = false;
      window.dispatchEvent(new Event("semicolon:signout"));
    });

    const menu = document.createElement("div");
    menu.className = "user-menu";
    menu.append(link, out);
    wrap.append(trigger, menu);
    wrap.addEventListener("keydown", e => {
      if (e.key === "Escape" && wrap.open) {
        e.preventDefault();
        wrap.open = false;
        trigger.focus();
      }
    });
    return wrap;
  }

  // Draw the page for this user (or for a signed-out visitor when u is null).
  function draw(u) {
    document.documentElement.classList.toggle("signed-in", !!u);
    document.querySelectorAll('[data-auth="user"]').forEach(el => el.remove());
    if (u) document.querySelectorAll('[data-auth="signin"]').forEach(el => el.after(chip(u)));
    const who = document.getElementById("loginWho"); // login page "You're signed in" panel
    if (who && u) who.textContent = u.name || "Learner";
  }

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  }

  window.SemicolonSession = {
    // Called with the Firebase user (or null) whenever sign-in state is known.
    set(user) {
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
    document.querySelectorAll(".user-chip[open]").forEach(chip => {
      if (!chip.contains(e.target)) chip.open = false;
    });
  });

  draw(read());
})();
