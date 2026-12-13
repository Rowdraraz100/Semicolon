// Cloud save, Duolingo-style: a signed-in learner's progress lives in the Firebase Realtime Database
// at users/{uid} (progress, profile, updatedAt),
// so XP, finished lessons, streaks and daily activity follow them to any device.
//
// - On sign-in, this device's progress and the cloud copy are merged (nothing is lost) and saved to both.
// - Whenever the lesson app saves (event "semicolon:progress"), the new progress is pushed to the cloud.
// - On sign-out, progress is removed from this device so the next person starts fresh.
// Pages listen for "semicolon:synced" to redraw with the merged progress.
import { app, auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { getDatabase, ref, get, update, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-database.js";

const KEY = "coding-py";        // progress, shared with assets/js/pages/learn.js and assets/js/pages/profile.js
const OWNER = "coding-py-uid";  // which account this device's progress belongs to
const db = getDatabase(app);

const blank = () => ({ xp: 0, done: { b: 0, a: 0 }, streak: 0, best: 0, last: "", days: {}, enrolled: {} });

function clean(p) {
  const b = blank(), s = Object.assign(b, p || {});
  s.done = { b: +s.done?.b || 0, a: +s.done?.a || 0 };
  s.days = s.days && typeof s.days === "object" ? s.days : {};
  s.enrolled = s.enrolled && typeof s.enrolled === "object" ? s.enrolled : {};
  s.xp = +s.xp || 0; s.streak = +s.streak || 0; s.best = +s.best || 0; s.last = s.last || "";
  return s;
}

function readLocal() {
  try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return blank(); }
}

function writeLocal(p) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {}
}

// Keep the best of both copies.
function merge(a, b) {
  const days = { ...b.days };
  for (const [k, v] of Object.entries(a.days)) days[k] = Math.max(days[k] || 0, v);
  // Enrolled anywhere counts; keep the earliest enrolment date.
  const enrolled = { ...b.enrolled };
  for (const [k, v] of Object.entries(a.enrolled)) if (v && (!enrolled[k] || v < enrolled[k])) enrolled[k] = v;
  const newer = a.last >= b.last ? a : b;
  const streak = a.last === b.last ? Math.max(a.streak, b.streak) : newer.streak;
  return {
    xp: Math.max(a.xp, b.xp),
    done: { b: Math.max(a.done.b, b.done.b), a: Math.max(a.done.a, b.done.a) },
    streak,
    best: Math.max(a.best, b.best, streak),
    last: newer.last,
    days,
    enrolled
  };
}

let user = null;
let status = "local";

function announce(next, reason = "") {
  status = next;
  window.dispatchEvent(new CustomEvent("semicolon:synced", { detail: { status, reason, signedIn: !!user } }));
}

// Explain a failed cloud save: a short reason for the page, setup hints for the developer console.
function explain(err) {
  const text = `${err?.code || ""} ${err?.message || ""}`;
  if (/permission/i.test(text)) {
    console.warn("Semicolon cloud save: the Realtime Database refused access. Publish the rules in database.rules.json (Firebase Console → Realtime Database → Rules).", err);
    return "setup";
  }
  console.warn("Semicolon cloud save failed:", err);
  return navigator.onLine ? "error" : "offline";
}

async function push(progress) {
  if (!user) return;
  await update(ref(db, `users/${user.uid}`), {
    progress,
    profile: {
      name: user.displayName || "",
      photo: user.photoURL || "",
      provider: user.providerData[0]?.providerId || ""
    },
    updatedAt: serverTimestamp()
  });
}

async function pull(u) {
  announce("syncing");
  try {
    const snap = await get(ref(db, `users/${u.uid}/progress`));
    const cloud = clean(snap.exists() ? snap.val() : null);
    // Progress already on this device that belongs to a different account is not mixed in.
    const owner = localStorage.getItem(OWNER);
    const local = owner && owner !== u.uid ? blank() : readLocal();
    const merged = merge(local, cloud);
    writeLocal(merged);
    localStorage.setItem(OWNER, u.uid);
    await push(merged);
    announce("synced");
  } catch (err) {
    announce("error", explain(err));
  }
}

onAuthStateChanged(auth, u => {
  const wasSignedIn = !!localStorage.getItem(OWNER);
  user = u;
  if (u) { pull(u); return; }
  if (wasSignedIn) {
    // Signed out: this device's copy belonged to the account, so clear it.
    localStorage.removeItem(KEY);
    localStorage.removeItem(OWNER);
  }
  announce("local");
});

// The lesson app saved new progress: send it up.
let timer;
window.addEventListener("semicolon:progress", () => {
  if (!user) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    announce("syncing");
    push(readLocal()).then(() => announce("synced")).catch(err => announce("error", explain(err)));
  }, 400);
});

// Try again when asked (profile page button) or when the connection comes back.
const retry = () => { if (user && status === "error") pull(user); };
window.addEventListener("semicolon:retry-sync", retry);
window.addEventListener("online", retry);

export const syncStatus = () => status;
