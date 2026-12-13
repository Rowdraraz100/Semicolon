// Members-only pages (lessons, profile). Load in <head> together with the inline
// "auth-wait" snippet and assets/css/preloader.css, which show the semicolon preloader
// until we know who is signed in.
// Signed out → go to the login page, then come straight back here after signing in.
const root = document.documentElement;
const MIN_SHOW_MS = 800;

function fail() {
  root.classList.remove("auth-wait");
  root.classList.add("auth-fail");
}

try {
  const { auth } = await import("./firebase.js");
  const { onAuthStateChanged } = await import("https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js");
  onAuthStateChanged(auth, user => {
    if (!user) {
      const here = (location.pathname.split("/").pop() || "learn.html") + location.hash;
      location.replace("login.html?next=" + encodeURIComponent(here));
      return;
    }
    // Let the preloader finish at least one hop, then fade it out.
    const wait = Math.max(0, MIN_SHOW_MS - performance.now());
    setTimeout(() => {
      root.classList.replace("auth-wait", "auth-leave");
      setTimeout(() => root.classList.remove("auth-leave"), 450);
    }, wait);
  });
} catch (err) {
  console.warn("Semicolon: could not check sign-in", err);
  fail();
}
