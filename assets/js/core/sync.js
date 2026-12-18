// Merge account and local progress without overwriting lessons completed on another device.
import { app } from "./firebase.js";
import { onAccessChanged } from "./access.js";
import { getDatabase, ref, runTransaction, update, serverTimestamp, onValue } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-database.js";
import { PROGRESS_KEY, OWNER_KEY, readProgress, writeProgress, mergeCloudProgress, mergeProgress } from "./progress.js";
import { loadAbout, writeAboutLocal } from "./about.js";

const db = getDatabase(app);
let user = null, status = "local", revision = 0, timer, queuedProgress, stopProgressWatch;
const backupKey = uid => "semicolon-progress-account-" + uid;
function backup(uid, progress) {
  try { localStorage.setItem(backupKey(uid), JSON.stringify(progress)); } catch {}
}
function restore(uid) {
  try { return JSON.parse(localStorage.getItem(backupKey(uid))); } catch { return null; }
}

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
  backup(account.uid, progress);
  if (!navigator.onLine) { announce("error", "offline"); return; }
  const path = `users/${account.uid}`;
  announce("syncing");
  try {
    const result = await runTransaction(ref(db, `${path}/progress`), cloud => mergeCloudProgress(progress, cloud), { applyLocally: false });
    if (user !== account) return;
    const merged = writeProgress(mergeProgress(readProgress(), result.snapshot.val()));
    backup(account.uid, merged);
    if (saveProfile) {
      await runTransaction(ref(db, `${path}/profile`), profile => ({
        ...(profile?.managed === true ? profile : {
          name: account.displayName || "",
          photo: account.photoURL || ""
        }),
        provider: account.providerData[0]?.providerId || ""
      }), { applyLocally: false });
    }
    if (user !== account) return;
    await update(ref(db, path), { updatedAt: serverTimestamp() });
    if (request === revision) announce("synced");
  } catch (err) {
    if (request === revision) announce("error", explain(err));
  }
}

onAccessChanged(({ status: accessStatus, user: account }) => {
  clearTimeout(timer);
  stopProgressWatch?.(); stopProgressWatch = null;
  revision++;
  user = accessStatus === "user" ? account : null;
  queuedProgress = undefined;
  if (accessStatus === "checking" || accessStatus === "error") return;
  const owner = localStorage.getItem(OWNER_KEY);
  if (owner && (owner !== account?.uid || accessStatus === "disabled")) {
    if (accessStatus === "disabled") localStorage.removeItem(backupKey(owner));
    else backup(owner, readProgress());
    localStorage.removeItem(PROGRESS_KEY);
    localStorage.removeItem(OWNER_KEY);
    writeAboutLocal(null);
  }
  if (user) {
    localStorage.setItem(OWNER_KEY, account.uid);
    writeProgress(mergeProgress(readProgress(), restore(account.uid)));
    void sync(account, true);
    if (navigator.onLine) {
      stopProgressWatch = onValue(ref(db, "users/" + account.uid + "/progress"), snapshot => {
        if (user !== account || !snapshot.exists()) return;
        const old = readProgress(), merged = mergeCloudProgress(old, snapshot.val());
        if (JSON.stringify(old) === JSON.stringify(merged)) return;
        writeProgress(merged); backup(account.uid, merged);
        if (status !== "syncing") announce("synced");
      }, () => { /* Transaction retry handles connection and permission errors. */ });
    }
    // Refresh this account's "about you" details (name, daily goal…) on this device.
    if (navigator.onLine) loadAbout(account.uid).catch(err => console.warn("Semicolon: couldn’t load account details", err));
  } else if (accessStatus === "guest") {
    localStorage.removeItem(OWNER_KEY);
    writeAboutLocal(null);
    announce("local");
  }
});

window.addEventListener("semicolon:progress", e => {
  if (!user) return;
  // Capture this tab's write before another tab can change the shared local cache.
  queuedProgress = mergeProgress(queuedProgress, e.detail || readProgress());
  backup(user.uid, queuedProgress);
  clearTimeout(timer);
  timer = setTimeout(() => { if (user) void sync(user); }, 400);
});

const retry = () => { if (user && status === "error") void sync(user, true); };
window.addEventListener("semicolon:retry-sync", retry);
window.addEventListener("online", () => { if (user) void sync(user, true); });
