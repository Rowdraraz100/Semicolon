import { currentAccess, onAccessChanged } from "./access.js";
import { siteDatabase } from "./site-data.js";
const cacheKey = uid => "semicolon-study-items-" + uid;
const pendingKey = uid => "semicolon-study-pending-" + uid;
const read = key => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
let activeUID, stop, busy = false;
export const studyItems = () => activeUID ? read(cacheKey(activeUID)) : {};
const event = () => window.dispatchEvent(new Event("semicolon:study-items"));
export function saveStudyItem(item) {
  const { status, user } = currentAccess();
  if (status !== "user") throw new Error("Sign in first.");
  const uid = user.uid, id = item.id || crypto.randomUUID();
  const value = { kind: item.kind, title: item.title.trim().slice(0, 160), body: (item.body || "").slice(0, 10000), answer: (item.answer || "").slice(0, 3000), href: (item.href || "").slice(0, 500), at: Date.now(), deleted: !!item.deleted };
  save(cacheKey(uid), { ...read(cacheKey(uid)), [id]: value });
  save(pendingKey(uid), { ...read(pendingKey(uid)), [id]: value });
  event(); void flush(); return id;
}
async function flush() {
  if (!activeUID || !navigator.onLine || busy) return;
  const uid = activeUID; busy = true; let completed = false;
  try {
    const sdk = await siteDatabase();
    for (const [id, value] of Object.entries(read(pendingKey(uid)))) {
      if (activeUID !== uid) break;
      const result = await sdk.runTransaction(sdk.ref(sdk.db, "users/" + uid + "/studyItems/" + id), old => !old || value.at >= old.at ? value : old, { applyLocally: false });
      const pending = read(pendingKey(uid));
      if (pending[id]?.at === value.at) { delete pending[id]; save(pendingKey(uid), pending); }
      const cache = read(cacheKey(uid));
      if (!cache[id] || result.snapshot.val()?.at >= cache[id].at) { cache[id] = result.snapshot.val(); save(cacheKey(uid), cache); }
    }
    completed = true; event();
  } catch { window.dispatchEvent(new Event("semicolon:study-sync-error")); }
  finally { busy = false; if (activeUID && (completed || activeUID !== uid) && Object.keys(read(pendingKey(activeUID))).length) setTimeout(flush, 0); }
}
onAccessChanged(async ({ status, user }) => {
  stop?.(); stop = null; activeUID = status === "user" ? user.uid : null; event();
  if (!activeUID) return;
  const uid = activeUID;
  try {
    const sdk = await siteDatabase();
    if (uid !== activeUID) return;
    stop = sdk.onValue(sdk.ref(sdk.db, "users/" + uid + "/studyItems"), snapshot => {
      const cache = read(cacheKey(uid)), remote = snapshot.val() || {};
      for (const [id, item] of Object.entries(remote)) if (!cache[id] || item.at >= cache[id].at) cache[id] = item;
      save(cacheKey(uid), cache); event();
    }, () => window.dispatchEvent(new Event("semicolon:study-sync-error")));
    void flush();
  } catch {}
});
window.addEventListener("online", flush);
