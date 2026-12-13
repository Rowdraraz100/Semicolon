// Members-only pages (lessons, profile). Load in <head> together with the inline
// "auth-wait" snippet, which hides the page until we know who is signed in.
// Signed out → go to the login page, then come straight back here after signing in.
const here = (location.pathname.split("/").pop() || "learn.html") + location.hash;
const root = document.documentElement;

function fail() {
  root.classList.remove("auth-wait");
  root.classList.add("auth-fail");
}

try {
  const { auth } = await import("./firebase.js");
  const { onAuthStateChanged } = await import("https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js");
  onAuthStateChanged(auth, user => {
    if (!user) {
      location.replace("login.html?next=" + encodeURIComponent(here));
      return;
    }
    root.classList.remove("auth-wait");
  });
} catch (err) {
  console.warn("Semicolon: could not check sign-in", err);
  fail();
}
