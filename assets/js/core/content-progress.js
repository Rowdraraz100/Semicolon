// Account-scoped content-builder progress, including legacy device saves.
// Each lesson/project has its own revision so concurrent devices don't erase unrelated work.
import { onAccessChanged, currentAccess } from "./access.js";
import { siteDatabase } from "./site-data.js";
import { learningCall } from "./learning-api.js";

const PREFIX = "semicolon-content-completion-";
const validId = key => /^[a-zA-Z0-9_-]{1,160}$/.test(key);
const entries = value => Object.entries(value || {}).filter(([key]) => validId(key));
const read = key => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
const owner = () => currentAccess().status === "user" ? currentAccess().user.uid : "guest";
const keyFor = (uid, id) => PREFIX + uid + "-" + id;
const latest = (a, b) => !a || (b && b.at >= a.at) ? b : a;

function normalize(value = {}) {
  value ||= {};
  const lessons = Object.fromEntries((Array.isArray(value.completed) ? value.completed : []).filter(validId).map(id => [id, { done: true, at: 0 }]));
  return {
    lessons: { ...lessons, ...Object.fromEntries(entries(value.lessons)) },
    quizzes: Object.fromEntries(entries(value.quizzes).filter(([, passed]) => passed === true)),
    projects: Object.fromEntries(entries(value.projects).map(([id, project]) => [id, { ...project, title: String(project?.title || "").slice(0, 120), skills: Array.isArray(project?.skills) ? project.skills.map(skill => String(skill).trim().slice(0, 60)).filter(Boolean).slice(0, 12) : [], at: project.at || 0 }])),
    certificateId: typeof value.certificateId === "string" ? value.certificateId : ""
  };
}
function merge(left, right) {
  const a = normalize(left), b = normalize(right);
  const combine = (x, y) => Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map(id => [id, latest(x[id], y[id])]));
  return { lessons: combine(a.lessons, b.lessons), quizzes: { ...a.quizzes, ...b.quizzes }, projects: combine(a.projects, b.projects), certificateId: /^SC-[A-F0-9]{24}$/.test(b.certificateId) ? b.certificateId : a.certificateId || b.certificateId };
}
function local(uid, id) { return normalize(read(keyFor(uid, id))); }
function saveLocal(uid, id, value) {
  try { localStorage.setItem(keyFor(uid, id), JSON.stringify(value)); } catch {}
}
function notify() { window.dispatchEvent(new Event("semicolon:content-progress")); }

export function listContentProgress(uid = owner()) {
  const prefix = PREFIX + uid + "-";
  const result = {};
  for (const key of Object.keys(localStorage)) {
    const id = key.slice(prefix.length);
    if (key.startsWith(prefix) && validId(id)) result[id] = local(uid, id);
  }
  return result;
}
export function readContentProgress(id) {
  const p = local(owner(), id);
  return { completed: Object.keys(p.lessons).filter(key => p.lessons[key]?.done), quizzes: p.quizzes, projects: p.projects, certificateId: p.certificateId };
}
export function saveContentProgress(id, previous, next) {
  const uid = owner(), state = local(uid, id), at = Date.now();
  for (const lesson of new Set([...previous.completed, ...next.completed])) {
    if (previous.completed.includes(lesson) !== next.completed.includes(lesson)) state.lessons[lesson] = { done: next.completed.includes(lesson), at };
  }
  Object.assign(state.quizzes, next.quizzes);
  for (const [key, project] of entries(next.projects)) {
    if (JSON.stringify(previous.projects[key]) !== JSON.stringify(project)) state.projects[key] = { ...project, at };
  }
  state.certificateId = next.certificateId || state.certificateId;
  saveLocal(uid, id, state);
  if (uid !== "guest") void syncOne(uid, id);
}
let account = null, stop, revision = 0;
const pending = new Map();
async function syncOne(uid, id) {
  const key = uid + "/" + id;
  if (account !== uid || pending.has(key) || !navigator.onLine) return;
  const snapshot = local(uid, id);
  pending.set(key, true);
  try {
    if (account !== uid) return;
    const result = await learningCall("syncContentProgress", { key: id, state: snapshot });
    if (account !== uid) return;
    const current = local(uid, id);
    const merged = merge(result.progress, current);
    saveLocal(uid, id, merged);
    notify();
    if (JSON.stringify(current) !== JSON.stringify(snapshot) && JSON.stringify(merged) !== JSON.stringify(normalize(result.progress))) {
      setTimeout(() => void syncOne(uid, id), 0);
    }
  } catch (error) {
    console.warn("Content progress sync:", error.code || error.message);
    window.dispatchEvent(new Event("semicolon:content-sync-error"));
  } finally { pending.delete(key); }
}
function syncAll() {
  if (account) for (const id of Object.keys(listContentProgress(account))) void syncOne(account, id);
}
export async function flushContentProgress(id) {
  const uid = owner();
  if (uid === "guest") return;
  const result = await learningCall("syncContentProgress", { key: id, state: local(uid, id) });
  if (owner() === uid) saveLocal(uid, id, merge(result.progress, local(uid, id)));
}
onAccessChanged(async ({ status, user }) => {
  const next = status === "user" ? user.uid : null;
  if (next === account) return;
  const request = ++revision;
  stop?.(); stop = null; account = next; notify();
  if (!account) return;
  // Keep work started before sign-in and merge it into this account's durable copy.
  for (const id of Object.keys(listContentProgress("guest"))) {
    saveLocal(account, id, merge(local(account, id), local("guest", id)));
  }
  try {
    const sdk = await siteDatabase();
    if (request !== revision) return;
    stop = sdk.onValue(sdk.ref(sdk.db, "users/" + account + "/contentProgress"), snapshot => {
      if (request !== revision) return;
      for (const [id, state] of entries(snapshot.val())) saveLocal(account, id, merge(state, local(account, id)));
      notify();
    }, () => window.dispatchEvent(new Event("semicolon:content-sync-error")));
    syncAll();
  } catch { /* The saved device copy remains usable. */ }
});
window.addEventListener("online", syncAll);
window.addEventListener("semicolon:retry-sync", syncAll);
