// Merge account and local progress without overwriting lessons completed on another device.
import { app, auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { getDatabase, ref, runTransaction, update, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-database.js";
import { PROGRESS_KEY, OWNER_KEY, readProgress, writeProgress, mergeCloudProgress, mergeProgress } from "./progress.js";
import { loadAbout, writeAboutLocal } from "./about.js";

const db = getDatabase(app);
let user = null, status = "local", revision = 0, timer, queuedProgress;

function announce(next, reason = "") {
  status = next;
  window.dispatchEvent(new CustomEvent("semicolon:synced", { detail: { status, reason, signedIn: !!user } }));
}

function explain(err) {
  console.warn("Semicolon cloud save failed:", err);
  if (/permission/i.test(`${err?.code || ""} ${err?.message || ""}`)) return "setup";
  return navigator.onLine ? "error" : "offline";
}

async function sync(account, saveProfile = false) {
  const request = ++revision;
  const progress = mergeProgress(readProgress(), queuedProgress);
  const path = `users/${account.uid}`;
  announce("syncing");
  try {
    const result = await runTransaction(ref(db, `${path}/progress`), cloud => mergeCloudProgress(progress, cloud), { applyLocally: false });
    if (user !== account) return;
    writeProgress(mergeProgress(readProgress(), result.snapshot.val()));
    if (saveProfile) {
      await update(ref(db, path), {
        profile: {
          name: account.displayName || "",
          photo: account.photoURL || "",
          provider: account.providerData[0]?.providerId || ""
        },
        updatedAt: serverTimestamp()
      });
    } else {
      await update(ref(db, path), { updatedAt: serverTimestamp() });
    }
    if (request === revision) announce("synced");
  } catch (err) {
    if (request === revision) announce("error", explain(err));
  }
}

onAuthStateChanged(auth, account => {
  clearTimeout(timer);
  revision++;
  user = account;
  queuedProgress = undefined;
  const owner = localStorage.getItem(OWNER_KEY);
  if (owner && owner !== account?.uid) { localStorage.removeItem(PROGRESS_KEY); writeAboutLocal(null); }
  if (account) {
    localStorage.setItem(OWNER_KEY, account.uid);
    void sync(account, true);
    // Refresh this account's "about you" details (name, daily goal…) on this device.
    loadAbout(account.uid).catch(err => console.warn("Semicolon: couldn’t load account details", err));
  } else {
    localStorage.removeItem(OWNER_KEY);
    writeAboutLocal(null);
    announce("local");
  }
});

window.addEventListener("semicolon:progress", e => {
  if (!user) return;
  // Capture this tab's write before another tab can change the shared local cache.
  queuedProgress = mergeProgress(queuedProgress, e.detail || readProgress());
  clearTimeout(timer);
  timer = setTimeout(() => { if (user) void sync(user); }, 400);
});

const retry = () => { if (user && status === "error") void sync(user, true); };
window.addEventListener("semicolon:retry-sync", retry);
window.addEventListener("online", retry);
