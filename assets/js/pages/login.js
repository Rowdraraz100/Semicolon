// Login page. New learners first fill in a short "about you" form, then create their account with
// Google, Facebook or GitHub; returning learners just sign in. An account without details is asked
// for them before going on. Details are saved to users/{uid}/about (assets/js/core/about.js).
import { auth } from "../core/firebase.js";
import { ADMIN_PAGE, currentAccess, onAccessChanged } from "../core/access.js";
import { aboutForm, readAbout, readPending, writePending, loadAbout, saveAbout } from "../core/about.js";
import { withSiteFallback } from "../core/site-data.js";
import { publicCatalog, readCourses } from "../data/site-courses.js";
import {
  GoogleAuthProvider, FacebookAuthProvider, GithubAuthProvider,
  signInWithPopup, signInWithRedirect, getRedirectResult,
  signOut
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
const next = /^[a-z0-9-]+\.html(#[\w/-]*)?$/i.test(nextParam) ? nextParam : "profile.html";
const learnerNext = next.split("#")[0].toLowerCase() === ADMIN_PAGE ? "profile.html" : next;

// Sent here from a lesson or the profile: say why.
const memberPrompts = {
  "learn.html": "Sign in to start learning 🚀",
  "lab.html": "Sign in to open the Lab",
  "profile.html": "Sign in to see your profile",
  "admin.html": "Sign in to the admin dashboard",
  "certificate.html": "Sign in to view your certificate"
};
const memberPrompt = memberPrompts[next.split("#")[0]];
if (nextParam === next && memberPrompt) {
  document.querySelector("#loginChoose h1").textContent = memberPrompt;
  document.querySelector("#loginChoose .login-sub").textContent = next === "admin.html"
    ? "Use the account that has admin access."
    : "Sign in with a free account to continue.";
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
// Explicit links win so a Join Now click cannot be changed to sign-in by remembered details.
const requestedMode = new URLSearchParams(location.search).get("mode");
let mode = requestedMode === "signin" || requestedMode === "join"
  ? requestedMode
  : (next === ADMIN_PAGE || readAbout() ? "signin" : "join");
let joinReady = !!readPending();
function setMode(m) {
  mode = m;
  $("modeJoin").setAttribute("aria-selected", m === "join");
  $("modeSignin").setAttribute("aria-selected", m === "signin");
  const pending = readPending();
  const providerStep = m === "join" && joinReady && !!pending;
  $("joinStep1").hidden = m !== "join" || providerStep;
  $("joinProvider").hidden = !providerStep;
  $("joinBack").hidden = !providerStep;
  $("loginBtns").hidden = m === "join" && !providerStep;
  if (providerStep) $("joinName").textContent = pending.name;
  document.querySelector("#loginChoose .login-sub").hidden = m === "join";
  show("");
}
$("modeJoin").onclick = () => setMode("join");
$("modeSignin").onclick = () => setMode("signin");
$("joinBack").onclick = () => {
  joinReady = false;
  setMode("join");
  $("joinForm").querySelector(".login-step").focus();
};
aboutForm($("joinForm"), readPending() || {}, {
  submitLabel: "Next: choose how to sign in →", terms: true, stepCount: 3,
  onSubmit: details => {
    writePending(details);
    joinReady = true;
    setMode("join");
    $("loginBtns").querySelector("button").focus();
  }
});
setMode(mode);

// After signing in: make sure the account has its details, then go on.
let finishing = false, interactiveSignIn = false;
const isLearner = user => currentAccess().status === "user" && currentAccess().user === user;

async function showAccount(user, about, recommend = false) {
  $("loginWho").textContent = about?.name || user.displayName || user.email || "Learner";
  $("loginGo").href = learnerNext;
  $("loginGo").textContent = nextParam ? "Continue" : "Go to my profile";
  $("loginRecommendations").hidden = true;
  $("loginAccess").hidden = $("loginAbout").hidden = true;
  $("loginDone").hidden = false;
  if (!recommend) return;
  $("loginDone").querySelector("h1").focus();
  const catalog = publicCatalog(await withSiteFallback(readCourses(), null));
  if (!isLearner(user)) return;
  const matches = catalog.filter(world => about.interests.includes(world.id));
  const groups = matches.map(world => ({ ...world, programs: world.programs.filter(course => course[6]) }));
  const courses = [0, 1].flatMap(index => groups.flatMap(world => world.programs[index] ? [[world.name, world.programs[index]]] : [])).slice(0, 6);
  $("loginCourseList").replaceChildren(...courses.map(([category, [icon, name, , , count, , href]]) => {
    const row = document.createElement("li");
    const link = document.createElement("a");
    const title = document.createElement("b");
    const meta = document.createElement("small");
    link.href = href;
    title.textContent = `${icon} ${name}`;
    meta.textContent = `${category} · ${count} ${count === 1 ? "lesson" : "lessons"}`;
    link.append(title, meta);
    row.append(link);
    return row;
  }));
  $("loginRecommendations").hidden = !courses.length;
}

async function afterSignIn(user) {
  if (finishing || !$("loginAbout").hidden || !isLearner(user)) return;
  finishing = true;
  $("loginChoose").hidden = $("loginDone").hidden = true;
  $("loginAccess").hidden = false;
  $("loginAccessMsg").textContent = "Getting your account ready…";
  const pending = readPending();
  let saved = null, readFailed = false;
  try { saved = await loadAbout(user.uid); }
  catch (err) { readFailed = true; console.warn("Semicolon: couldn’t read account details", err); }
  if (!isLearner(user)) { finishing = false; return; }
  if (saved || (readFailed && !pending)) {
    writePending(null);
    location.replace(learnerNext);
    return;
  }
  if (pending) {
    try {
      if (readFailed) throw new Error("Couldn’t check the account details.");
      const about = await saveAbout(user.uid, pending, true);
      if (!isLearner(user)) return;
      writePending(null);
      void showAccount(user, about, true);
    } catch (error) {
      if (!isLearner(user)) return;
      $("loginAccessMsg").textContent = "Couldn’t save your details. Retry to finish setting up your account.";
      $("loginAccessRetry").hidden = false;
      $("loginAccessRetry").onclick = () => {
        $("loginAccessRetry").hidden = true;
        void afterSignIn(user);
      };
    } finally { finishing = false; }
    return;
  }
  // No details yet (an older account, or signed in without the form): ask for them now.
  $("loginAccess").hidden = true;
  $("loginAbout").hidden = false;
  aboutForm($("aboutForm"), { name: user.displayName || "" }, {
    submitLabel: "Save and see recommended courses →", terms: true, stepCount: 2,
    onSubmit: async details => {
      if (!isLearner(user)) return;
      const about = await saveAbout(user.uid, details, true);
      if (isLearner(user)) void showAccount(user, about, true);
    }
  });
  $("aboutForm").querySelector("input")?.focus();
  finishing = false;
}

buttons.forEach(btn => btn.addEventListener("click", async () => {
  const provider = providers[btn.dataset.provider]();
  show("");
  busy(true);
  interactiveSignIn = true;
  if (mode === "signin") { writePending(null); joinReady = false; }
  try {
    const res = await signInWithPopup(auth, provider);
    await afterSignIn(res.user);
  } catch (err) {
    if (err.code === "auth/popup-blocked") {
      // Popups blocked (common on phones): fall back to a full-page redirect.
      try { await signInWithRedirect(auth, provider); return; }
      catch (redirectError) { err = redirectError; }
    }
    interactiveSignIn = false;
    show(errors[err.code] ?? "Sign-in failed: " + (err.message || err.code));
    busy(false);
  }
}));

// Finish a redirect sign-in, if one was started.
getRedirectResult(auth)
  .then(res => {
    if (!res) return;
    interactiveSignIn = true;
    if ($("loginAbout").hidden) return afterSignIn(res.user);
  })
  .catch(err => show(errors[err.code] ?? "Sign-in failed: " + (err.message || err.code)));

// Admin routing is handled by auth.js. Only a verified learner sees learner buttons/forms.
onAccessChanged(async ({ status, user }) => {
  if (status === "user" && (finishing || !$("loginAbout").hidden)) return;
  $("loginChoose").hidden = status !== "guest";
  $("loginDone").hidden = $("loginAbout").hidden = true;
  $("loginAccess").hidden = status === "guest";
  $("loginAccessRetry").hidden = status !== "error";
  $("loginAccessSignOut").hidden = status !== "disabled";
  const notices = {
    error: "Couldn’t verify account access. Check your connection and retry.",
    disabled: "This account no longer has access to Semicolon. Sign out to use a different account.",
    admin: "Opening the admin dashboard…"
  };
  $("loginAccessMsg").textContent = notices[status] || "Checking account access…";
  if (status !== "user") return;
  if (interactiveSignIn) return afterSignIn(user);
  let about = readAbout();
  let failed = false;
  if (!about) { try { about = await loadAbout(user.uid); } catch { failed = true; } }
  if (!isLearner(user) || finishing || !$("loginAbout").hidden) return;
  if (!about && !failed) return afterSignIn(user);
  void showAccount(user, about);
});

$("loginAccessRetry").onclick = () => location.reload();
$("loginOut").onclick = $("loginAccessSignOut").onclick = () => {
  interactiveSignIn = false;
  busy(false);
  signOut(auth);
};
