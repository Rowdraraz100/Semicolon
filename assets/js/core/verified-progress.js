// Queue lesson evidence per account so offline practice can be verified later.
import { currentAccess, onAccessChanged } from "./access.js";
import { learningCall } from "./learning-api.js";
const queueKey = uid => "semicolon-lesson-evidence-" + uid;
const read = uid => { try { return JSON.parse(localStorage.getItem(queueKey(uid))) || {}; } catch { return {}; } };
function save(uid, records) { try { localStorage.setItem(queueKey(uid), JSON.stringify(records)); } catch {} }
let flushing = false;
async function flush() {
  const { status, user } = currentAccess();
  if (status !== "user" || !navigator.onLine || flushing) return;
  const uid = user.uid;
  flushing = true; let succeeded = true;
  try {
    for (const [id, proof] of Object.entries(read(uid))) {
      if (currentAccess().user?.uid !== uid) break;
      try { await learningCall("validateLesson", proof); }
      catch (error) {
        if (!String(error.code).includes("failed-precondition")) { succeeded = false; break; }
        // Outdated questions need a fresh attempt, not repeated network calls.
        window.dispatchEvent(new CustomEvent("semicolon:verification-error", { detail: proof }));
      }
      const current = read(uid); delete current[id]; save(uid, current);
    }
  } finally { flushing = false; const next = currentAccess().user?.uid; if (next && (succeeded || next !== uid) && Object.keys(read(next)).length) setTimeout(flush, 0); }
}
export function recordLessonEvidence(course, index, answers) {
  const { status, user } = currentAccess();
  if (status !== "user" || !answers.length) return;
  const records = read(user.uid);
  records[course.key + "~" + index] = { key: course.key, index, revision: course.revision || 0, answers };
  save(user.uid, records);
  void flush();
}
onAccessChanged(() => void flush());
window.addEventListener("online", flush);
window.addEventListener("semicolon:retry-sync", flush);
