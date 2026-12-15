// Keep the branded preloader up until the learner's Firebase role is confirmed.
const root = document.documentElement;
const MIN_SHOW_MS = 800;
let revealTimer;

function fail() {
  root.classList.remove("auth-wait", "auth-leave");
  root.classList.add("auth-fail");
}

try {
  const { currentAccess, currentPage, onAccessChanged, signInPage } = await import("./access.js");
  const guestDemo = () => root.hasAttribute("data-guest-demo") && (!location.hash || location.hash === "#demo");
  const canShow = status => status === "user" || ((status === "guest" || status === "error") && guestDemo());
  function check({ status }) {
    clearTimeout(revealTimer);
    if ((status === "guest" && !guestDemo()) || status === "disabled") {
      root.classList.add("auth-wait");
      location.replace(signInPage(currentPage()));
    } else if (status === "admin" || status === "checking") {
      // auth.js handles the admin redirect on both protected and public pages.
      root.classList.add("auth-wait");
    } else if (status === "error" && !guestDemo()) {
      fail();
    } else if (root.matches(".auth-wait, .auth-fail")) {
      const wait = Math.max(0, MIN_SHOW_MS - performance.now());
      revealTimer = setTimeout(() => {
        if (!canShow(currentAccess().status)) return;
        root.classList.remove("auth-wait", "auth-fail");
        root.classList.add("auth-leave");
        setTimeout(() => root.classList.remove("auth-leave"), 450);
      }, wait);
    }
  }
  onAccessChanged(check);
  if (root.hasAttribute("data-guest-demo")) window.addEventListener("hashchange", () => check(currentAccess()));
} catch (err) {
  console.warn("Semicolon: could not check learner access", err);
  if (root.hasAttribute("data-guest-demo") && (!location.hash || location.hash === "#demo")) {
    root.classList.remove("auth-wait", "signed-in");
  } else fail();
}
