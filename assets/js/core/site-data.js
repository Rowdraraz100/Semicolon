// Shared Firebase reads for the public catalog, page settings and admin access.
export const canManageSite = role => ["admin", "instructor", "editor", "moderator"].includes(role);
export const canEditLearning = role => ["admin", "instructor", "editor"].includes(role);
export const rolePath = uid => `users/${uid}/role`;

let connection;
export function siteDatabase() {
  connection ||= Promise.all([
    import("./firebase.js"),
    import("https://www.gstatic.com/firebasejs/13.5.0/firebase-database.js")
  ]).then(([{ app }, sdk]) => ({ ...sdk, db: sdk.getDatabase(app) }));
  return connection;
}

export async function watchRole(uid, onRole, onError = () => {}) {
  const { db, onValue, ref, runTransaction } = await siteDatabase();
  const roleRef = ref(db, rolePath(uid));
  let initializing = false;
  return onValue(roleRef, snap => {
    onRole(snap.val());
    if (snap.exists() || initializing) return;
    initializing = true;
    // Only fill a missing role. A concurrent console or dashboard assignment wins.
    runTransaction(roleRef, current => current === null ? "user" : undefined, { applyLocally: false })
      .catch(() => { /* Missing or unreadable roles never grant access. */ });
  }, onError);
}

export async function readSiteData(path) {
  const key = "semicolon-public-content-" + path;
  const cached = () => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  if (!navigator.onLine) return cached();
  try {
    const { db, get, ref } = await siteDatabase();
    const value = (await get(ref(db, "siteContent/" + path))).val();
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
    return value;
  } catch (error) {
    if (!navigator.onLine) return cached();
    throw error;
  }
}

export async function registerAccountEmail(user) {
  const [{ db, set, ref }, { claims }] = await Promise.all([siteDatabase(), user.getIdTokenResult()]);
  const email = claims.email_verified === true && typeof claims.email === "string" ? claims.email.toLowerCase() : null;
  await set(ref(db, `accountDirectory/emails/${user.uid}`), email);
}

// Public pages retain their bundled content when Firebase is still being set up or is offline.
export async function withSiteFallback(request, fallback) {
  let timeout;
  try {
    return await Promise.race([request, new Promise(resolve => {
      timeout = setTimeout(() => resolve(fallback), 2500);
    })]);
  } catch {
    return fallback;
  } finally {
    clearTimeout(timeout);
  }
}
