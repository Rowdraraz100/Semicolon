// Resolve Firebase identity and database role together before enabling learner features.
import { auth } from "./firebase.js";
import { canManageSite, registerAccountEmail, watchRole } from "./site-data.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

export const ADMIN_PAGE = "admin.html";
export const signInPage = next => "login.html?mode=signin&next=" + encodeURIComponent(next);
export const currentPage = () => (location.pathname.split("/").pop() || "index.html") + location.hash;

const observers = new Set();
let access = { status: "checking", user: null };
let stopRoleWatch, revision = 0;
let timer = setTimeout(() => publish("error", null), 10000);

export function currentAccess() { return access; }

export function onAccessChanged(callback) {
  observers.add(callback);
  callback(access);
}

function publish(status, user) {
  if (status === access.status && user === access.user) return;
  access = { status, user };
  for (const observer of observers) observer(access);
}

onAuthStateChanged(auth, async user => {
  const request = ++revision;
  clearTimeout(timer);
  stopRoleWatch?.();
  stopRoleWatch = null;
  if (!user || user.isAnonymous) {
    publish("guest", null);
    return;
  }
  publish("checking", user);
  const checked = status => {
    if (request !== revision) return;
    clearTimeout(timer);
    publish(status, user);
  };
  timer = setTimeout(() => checked("error"), 10000);
  try {
    let savedEmail = false;
    const stop = await watchRole(user.uid, role => {
      if (request !== revision) return;
      if (role === "deleted") { checked("disabled"); return; }
      if (!savedEmail) {
        savedEmail = true;
        void registerAccountEmail(user).catch(() => { /* Email lookup setup does not block sign-in. */ });
      }
      checked(canManageSite(role) ? "admin" : "user");
    }, () => checked("error"));
    if (request === revision) stopRoleWatch = stop;
    else stop();
  } catch {
    checked("error");
  }
});
