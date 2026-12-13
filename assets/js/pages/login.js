// Login page: sign in with Google, Facebook or GitHub.
import { auth } from "../core/firebase.js";
import {
  GoogleAuthProvider, FacebookAuthProvider, GithubAuthProvider,
  signInWithPopup, signInWithRedirect, getRedirectResult,
  onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

const providers = {
  google: () => new GoogleAuthProvider(),
  facebook: () => { const p = new FacebookAuthProvider(); p.addScope("email"); return p; },
  github: () => { const p = new GithubAuthProvider(); p.addScope("read:user"); p.addScope("user:email"); return p; }
};

const $ = id => document.getElementById(id);
const msg = $("loginMsg");
const buttons = document.querySelectorAll("[data-provider]");

// Where to go after signing in. Only same-site pages are allowed.
const nextParam = new URLSearchParams(location.search).get("next") || "";
const next = /^[a-z0-9-]+\.html(#[\w-]*)?$/i.test(nextParam) ? nextParam : "learn.html";

// Sent here from a lesson or the profile: say why.
const memberPrompts = {
  "learn.html": "Sign in to start learning 🚀",
  "profile.html": "Sign in to see your profile",
  "certificate.html": "Sign in to view your certificate"
};
const memberPrompt = memberPrompts[next.split("#")[0]];
if (nextParam === next && memberPrompt) {
  document.querySelector("#loginChoose h1").textContent = memberPrompt;
  document.querySelector("#loginChoose .login-sub").textContent = "Courses and practice are for members. It’s free: pick an account below and you’re in.";
}

const errors = {
  "auth/popup-closed-by-user": "The sign-in window was closed. Try again when you're ready.",
  "auth/cancelled-popup-request": "",
  "auth/account-exists-with-different-credential":
    "This email is already used with a different sign-in method. Please sign in with the one you used before (Google, Facebook or GitHub).",
  "auth/operation-not-allowed": "This sign-in method isn't turned on yet in the Firebase Console.",
  "auth/unauthorized-domain": "This website's domain isn't on Firebase's list of authorized domains yet.",
  "auth/network-request-failed": "Network problem. Check your connection and try again."
};

function show(text, kind = "error") {
  msg.textContent = text;
  msg.className = "login-msg " + kind;
  msg.hidden = !text;
}

function busy(on) {
  buttons.forEach(b => { b.disabled = on; });
}

buttons.forEach(btn => btn.addEventListener("click", async () => {
  const provider = providers[btn.dataset.provider]();
  show("");
  busy(true);
  try {
    const res = await signInWithPopup(auth, provider);
    window.SemicolonSession?.set(res.user); // the next page shows the chip at once
    location.href = next;
  } catch (err) {
    if (err.code === "auth/popup-blocked") {
      // Popups blocked (common on phones): fall back to a full-page redirect.
      await signInWithRedirect(auth, provider);
      return;
    }
    show(errors[err.code] ?? "Sign-in failed: " + (err.message || err.code));
    busy(false);
  }
}));

// Finish a redirect sign-in, if one was started.
getRedirectResult(auth)
  .then(res => { if (res) { window.SemicolonSession?.set(res.user); location.href = next; } })
  .catch(err => show(errors[err.code] ?? "Sign-in failed: " + (err.message || err.code)));

// Already signed in? Show a friendly panel instead of the buttons.
onAuthStateChanged(auth, user => {
  window.SemicolonSession?.set(user);
  $("loginChoose").hidden = !!user;
  $("loginDone").hidden = !user;
  if (user) {
    $("loginWho").textContent = user.displayName || user.email || "Learner";
    $("loginGo").href = next;
  }
});

$("loginOut").addEventListener("click", () => signOut(auth));
window.addEventListener("semicolon:signout", () => signOut(auth));
