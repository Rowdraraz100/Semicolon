// Resolve Firebase identity and database role together before enabling learner features.
import { auth } from "./firebase.js";
import { canManageSite, registerAccountEmail, watchRole } from "./site-data.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

export const ADMIN_PAGE = "admin.html";
export const signInPage = next => "login.html?mode=signin&next=" + encodeURIComponent(next);
export const currentPage = () => (location.pathname.split("/").pop() || "index.html") + location.hash;

const observers = new Set();
let access = { status: "checking", user: null };
let stopRoleWatch, revision = 0, offlineAccess = false;
const OFFLINE_LEARNER = "semicolon-offline-learner";
function knownLearner(user) {
  try { return localStorage.getItem(OFFLINE_LEARNER) === user.uid && localStorage.getItem("coding-py-uid") === user.uid; }
  catch { return false; }
}
let timer = setTimeout(() => publish("error", null), 10000);

export function currentAccess() { return access; }

export function onAccessChanged(callback) {
  observers.add(callback);
  callback(access);
}

function publish(status, user, role = null) {
  if (status === access.status && user === access.user && role === access.role) return;
  access = { status, user, role };
  for (const observer of observers) observer(access);
}

async function checkUser(user) {
  const request = ++revision;
  clearTimeout(timer);
  stopRoleWatch?.();
  stopRoleWatch = null;
  offlineAccess = false;
  if (!user || user.isAnonymous) {
    try { localStorage.removeItem(OFFLINE_LEARNER); } catch {}
    publish("guest", null);
    return;
  }
  if (!navigator.onLine && knownLearner(user)) {
    offlineAccess = true;
    publish("user", user);
    return;
  }
  publish("checking", user);
  const checked = (status, role = null) => {
    if (request !== revision) return;
    clearTimeout(timer);
    publish(status, user, role);
  };
  timer = setTimeout(() => checked("error"), 10000);
  try {
    let savedEmail = false;
    const stop = await watchRole(user.uid, role => {
      if (request !== revision) return;
      if (role === "deleted") { localStorage.removeItem(OFFLINE_LEARNER); checked("disabled"); return; }
      if (role !== "user" && !canManageSite(role)) return;
      try {
        if (role === "user") localStorage.setItem(OFFLINE_LEARNER, user.uid);
        else localStorage.removeItem(OFFLINE_LEARNER);
      } catch {}
      if (!savedEmail) {
        savedEmail = true;
        void registerAccountEmail(user).catch(() => { /* Email lookup setup does not block sign-in. */ });
      }
      checked(canManageSite(role) ? "admin" : "user", role);
    }, () => checked("error"));
    if (request === revision) stopRoleWatch = stop;
    else stop();
  } catch {
    checked("error");
  }
}
onAuthStateChanged(auth, checkUser);
window.addEventListener("online", () => { if (offlineAccess && auth.currentUser) void checkUser(auth.currentUser); });
