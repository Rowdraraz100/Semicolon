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
    const wrap = document.createElement("span");
    wrap.className = "user-chip";
    wrap.dataset.auth = "user";

    const pic = document.createElement(u.photo ? "img" : "span");
    pic.className = "user-pic";
    if (u.photo) {
      pic.src = u.photo;
      pic.alt = "";
      pic.referrerPolicy = "no-referrer";
    } else {
      pic.textContent = initials(u.name);
    }

    const name = document.createElement("span");
    name.className = "user-name";
    name.textContent = (u.name || "Learner").split(" ")[0];

    const link = document.createElement("a");
    link.href = "profile.html";
    link.className = "user-link";
    link.title = "My profile";
    link.append(pic, name);

    const out = document.createElement("button");
    out.type = "button";
    out.className = "user-out";
    out.textContent = "Sign out";
    out.addEventListener("click", () => window.dispatchEvent(new Event("semicolon:signout")));

    wrap.append(link, out);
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
      const u = user ? { name: user.displayName || user.email || "Learner", photo: user.photoURL || "" } : null;
      const before = JSON.stringify(read());
      try { u ? localStorage.setItem(KEY, JSON.stringify(u)) : localStorage.removeItem(KEY); } catch (e) {}
      // Redraw only when something changed, so the avatar doesn't blink on every page.
      const hasChip = !!document.querySelector('[data-auth="user"]');
      if (JSON.stringify(u) !== before || hasChip !== !!u) draw(u);
    },
    remembered: read
  };

  draw(read());
})();
