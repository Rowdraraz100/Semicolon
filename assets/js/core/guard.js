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
  onAccessChanged(({ status }) => {
    clearTimeout(revealTimer);
    if (status === "guest" || status === "disabled") {
      root.classList.add("auth-wait");
      location.replace(signInPage(currentPage()));
    } else if (status === "admin" || status === "checking") {
      // auth.js handles the admin redirect on both protected and public pages.
      root.classList.add("auth-wait");
    } else if (status === "error") {
      fail();
    } else if (root.matches(".auth-wait, .auth-fail")) {
      const wait = Math.max(0, MIN_SHOW_MS - performance.now());
      revealTimer = setTimeout(() => {
        if (currentAccess().status !== "user") return;
        root.classList.remove("auth-wait", "auth-fail");
        root.classList.add("auth-leave");
        setTimeout(() => root.classList.remove("auth-leave"), 450);
      }, wait);
    }
  });
} catch (err) {
  console.warn("Semicolon: could not check learner access", err);
  fail();
}
