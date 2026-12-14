// Login page. New learners first fill in a short "about you" form, then create their account with
// Google, Facebook or GitHub; returning learners just sign in. An account without details is asked
// for them before going on. Details are saved to users/{uid}/about (assets/js/core/about.js).
import { auth } from "../core/firebase.js";
import { aboutForm, readAbout, readPending, writePending, loadAbout, saveAbout } from "../core/about.js";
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
const next = /^[a-z0-9-]+\.html(#[\w-]*)?$/i.test(nextParam) ? nextParam : "profile.html";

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

// ---- Create account (details first) or sign in ----
let mode = new URLSearchParams(location.search).get("mode") === "signin" || readAbout() ? "signin" : "join";
function setMode(m) {
  mode = m;
  $("modeJoin").setAttribute("aria-selected", m === "join");
  $("modeSignin").setAttribute("aria-selected", m === "signin");
  const pending = readPending();
  const step2 = m === "join" && !!pending;
  $("joinStep1").hidden = m !== "join" || step2;
  $("joinStep2").hidden = !step2;
  $("joinBack").hidden = !step2;
  $("loginBtns").hidden = m === "join" && !step2;
  if (step2) $("joinName").textContent = pending.name;
  document.querySelector("#loginChoose .login-sub").hidden = m === "join";
  show("");
}
$("modeJoin").onclick = () => setMode("join");
$("modeSignin").onclick = () => setMode("signin");
$("joinBack").onclick = () => { $("joinStep1").hidden = false; $("joinStep2").hidden = $("joinBack").hidden = $("loginBtns").hidden = true; $("joinForm").querySelector("input")?.focus(); };
aboutForm($("joinForm"), readPending() || {}, {
  submitLabel: "Next: create my account →", terms: true,
  onSubmit: details => { writePending(details); setMode("join"); $("loginBtns").querySelector("button").focus(); }
});
setMode(mode);

// After signing in: make sure the account has its details, then go on.
let finishing = false;
async function afterSignIn(user) {
  if (finishing) return;
  finishing = true;
  window.SemicolonSession?.set(user); // the next page shows the chip at once
  const pending = readPending();
  let saved = null, readFailed = false;
  try { saved = await loadAbout(user.uid); }
  catch (err) { readFailed = true; console.warn("Semicolon: couldn’t read account details", err); }
  try {
    if (!saved && pending) { await saveAbout(user.uid, pending, true); writePending(null); saved = pending; }
  } catch (err) { console.warn("Semicolon: couldn’t save account details", err); saved = pending; }
  // Saved, or the database couldn't be reached (don't lock the learner out; profile can add details later).
  if (saved || readFailed) { location.href = next; return; }
  // No details yet (an older account, or signed in without the form): ask for them now.
  $("loginChoose").hidden = $("loginDone").hidden = true;
  $("loginAbout").hidden = false;
  aboutForm($("aboutForm"), { name: user.displayName || "" }, {
    submitLabel: "Save and continue →", terms: true,
    onSubmit: async details => { await saveAbout(user.uid, details, true); location.href = next; }
  });
  $("aboutForm").querySelector("input")?.focus();
  finishing = false;
}

buttons.forEach(btn => btn.addEventListener("click", async () => {
  const provider = providers[btn.dataset.provider]();
  show("");
  busy(true);
  try {
    const res = await signInWithPopup(auth, provider);
    await afterSignIn(res.user);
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
  .then(res => { if (res) return afterSignIn(res.user); })
  .catch(err => show(errors[err.code] ?? "Sign-in failed: " + (err.message || err.code)));

// Already signed in? Show a friendly panel instead of the buttons.
onAuthStateChanged(auth, async user => {
  window.SemicolonSession?.set(user);
  if (finishing || !$("loginAbout").hidden) return;
  if (user) {
    // Signed in but no details yet: ask for them first.
    let about = readAbout();
    let failed = false;
    if (!about) { try { about = await loadAbout(user.uid); } catch { failed = true; } }
    if (!about && !failed) return afterSignIn(user);
    $("loginWho").textContent = about?.name || user.displayName || user.email || "Learner";
    $("loginGo").href = next;
  }
  $("loginChoose").hidden = !!user;
  $("loginDone").hidden = !user;
});

$("loginOut").addEventListener("click", () => signOut(auth));
window.addEventListener("semicolon:signout", () => signOut(auth));
