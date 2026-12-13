import { auth } from "../core/firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { OWNER_KEY, PROGRESS_KEY, readProgress, courseComplete } from "../core/progress.js";

const $ = id => document.getElementById(id);
let learner = null, syncStatus = "syncing";

function render() {
  const slug = location.hash.slice(1);
  const course = window.LESSONS.find(c => c.slug === slug);
  const progress = localStorage.getItem(OWNER_KEY) === learner?.uid ? readProgress() : null;
  const earned = !!(course && progress && courseComplete(progress, course));

  $("certBack").href = course ? `learn.html#${course.slug}` : "programs.html";
  $("certBack").textContent = course ? "← Back to course" : "← All programs";
  $("certStatus").hidden = earned;
  $("certPaper").hidden = $("certPrint").hidden = !earned;
  $("certRetry").hidden = true;

  if (!course) {
    $("certStatusTitle").textContent = "Course not found";
    $("certMessage").textContent = "Choose a program to start learning.";
    return;
  }
  if (!earned) {
    if (syncStatus === "syncing") {
      $("certStatusTitle").textContent = "Loading certificate";
      $("certMessage").textContent = "Checking your course progress…";
    } else if (syncStatus === "error") {
      $("certStatusTitle").textContent = "Couldn’t sync your progress";
      $("certMessage").textContent = "Try again to check whether your certificate is ready.";
      $("certRetry").hidden = false;
    } else {
      $("certStatusTitle").textContent = "Certificate not earned yet";
      $("certMessage").textContent = `Finish all ${course.L.length} lessons in ${course.name} to unlock it.`;
    }
    return;
  }

  $("certName").textContent = learner.displayName || learner.email || "Semicolon Learner";
  $("certCourse").textContent = course.name;
  $("certLessons").textContent = `${course.modules.length} modules · ${course.L.length} lessons completed`;
  const completed = progress.bonuses[course.key] || progress.completed[course.key];
  $("certDate").hidden = !completed;
  if (completed) {
    $("certTime").dateTime = completed;
    $("certTime").textContent = new Date(`${completed}T12:00:00`).toLocaleDateString(undefined, { dateStyle: "long" });
  }
}

$("certPrint").onclick = () => window.print();
$("certRetry").onclick = () => window.dispatchEvent(new Event("semicolon:retry-sync"));
window.addEventListener("hashchange", render);
window.addEventListener("storage", e => { if (e.key === PROGRESS_KEY || e.key === OWNER_KEY) render(); });
window.addEventListener("semicolon:synced", e => { syncStatus = e.detail.status; render(); });
onAuthStateChanged(auth, user => { learner = user; render(); });
render();
