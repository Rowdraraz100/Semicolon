// Cloud save, Duolingo-style: a signed-in learner's progress lives in Firestore at users/{uid},
// so XP, finished lessons, streaks and daily activity follow them to any device.
//
// - On sign-in, this device's progress and the cloud copy are merged (nothing is lost) and saved to both.
// - Whenever the lesson app saves (event "semicolon:progress"), the new progress is pushed to the cloud.
// - On sign-out, progress is removed from this device so the next person starts fresh.
// Pages listen for "semicolon:synced" to redraw with the merged progress.
import { app, auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const KEY = "coding-py";        // progress, shared with js/learn.js and js/profile.js
const OWNER = "coding-py-uid";  // which account this device's progress belongs to
const db = getFirestore(app);

const blank = () => ({ xp: 0, done: { b: 0, a: 0 }, streak: 0, best: 0, last: "", days: {} });

function clean(p) {
  const b = blank(), s = Object.assign(b, p || {});
  s.done = { b: +s.done?.b || 0, a: +s.done?.a || 0 };
  s.days = s.days && typeof s.days === "object" ? s.days : {};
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
  const newer = a.last >= b.last ? a : b;
  const streak = a.last === b.last ? Math.max(a.streak, b.streak) : newer.streak;
  return {
    xp: Math.max(a.xp, b.xp),
    done: { b: Math.max(a.done.b, b.done.b), a: Math.max(a.done.a, b.done.a) },
    streak,
    best: Math.max(a.best, b.best, streak),
    last: newer.last,
    days
  };
}

let user = null;
let status = "local";

function announce(next) {
  status = next;
  window.dispatchEvent(new CustomEvent("semicolon:synced", { detail: { status, signedIn: !!user } }));
}

async function push(progress) {
  if (!user) return;
  await setDoc(doc(db, "users", user.uid), {
    progress,
    profile: {
      name: user.displayName || "",
      photo: user.photoURL || "",
      provider: user.providerData[0]?.providerId || ""
    },
    updatedAt: serverTimestamp()
  }, { merge: true });
}

async function pull(u) {
  announce("syncing");
  try {
    const snap = await getDoc(doc(db, "users", u.uid));
    const cloud = clean(snap.exists() ? snap.data().progress : null);
    // Progress already on this device that belongs to a different account is not mixed in.
    const owner = localStorage.getItem(OWNER);
    const local = owner && owner !== u.uid ? blank() : readLocal();
    const merged = merge(local, cloud);
    writeLocal(merged);
    localStorage.setItem(OWNER, u.uid);
    await push(merged);
    announce("synced");
  } catch (err) {
    console.warn("Semicolon cloud save failed:", err);
    announce("error");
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
    push(readLocal()).then(() => announce("synced")).catch(err => { console.warn(err); announce("error"); });
  }, 400);
});

export const syncStatus = () => status;
