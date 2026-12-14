import { auth } from "../core/firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { OWNER_KEY, PROGRESS_KEY, readProgress, courseComplete } from "../core/progress.js";
import { readAbout } from "../core/about.js";

const $ = id => document.getElementById(id);

// Gold seal edge: a 48-point star around the centre of the seal.
$("certSealEdge").setAttribute("points", Array.from({ length: 96 }, (_, i) => {
  const r = i % 2 ? 72 : 80, a = Math.PI * i / 48;
  return `${(100 + r * Math.cos(a)).toFixed(1)},${(100 + r * Math.sin(a)).toFixed(1)}`;
}).join(" "));

// A short, stable certificate number for this learner, course and date (FNV-1a hash).
function certificateId(...parts) {
  let h = 0x811c9dc5;
  for (const ch of parts.join("|")) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  const code = h.toString(36).toUpperCase().padStart(7, "0").slice(-8);
  return `SC-${code.slice(0, 4)}-${code.slice(4)}`;
}
let learner = null, syncStatus = "syncing";

function render() {
  const slug = location.hash.slice(1);
  const course = window.LESSONS.find(c => c.slug === slug);
  const progress = localStorage.getItem(OWNER_KEY) === learner?.uid ? readProgress() : null;
  const earned = !!(course && progress && courseComplete(progress, course));

  $("certBack").href = course ? `learn.html#${course.slug}` : "programs.html";
  $("certBack").textContent = course ? "← Back to course" : "← All programs";
  $("certStatus").hidden = earned;
  $("certStage").hidden = $("certPrint").hidden = $("certTip").hidden = !earned;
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

  const name = readAbout()?.name || learner.displayName || learner.email || "Semicolon Learner";
  $("certName").textContent = name;
  // Long names get a smaller size so they stay on one or two lines.
  $("certName").style.setProperty("--name-size", name.length > 34 ? "2.9em" : name.length > 24 ? "3.6em" : "4.4em");
  $("certIcon").textContent = course.icon;
  $("certCourse").textContent = course.name;
  const world = (typeof CATALOG !== "undefined" ? CATALOG : []).find(w => w.id === course.world);
  const modules = course.modules?.length || 1;
  $("certLessons").textContent = [world?.name, `${modules} module${modules === 1 ? "" : "s"}`, `${course.L.length} lessons`].filter(Boolean).join("  ·  ");
  const completed = progress.bonuses[course.key] || progress.completed[course.key] || progress.last;
  $("certTime").dateTime = completed;
  $("certTime").textContent = new Date(`${completed}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  $("certId").textContent = certificateId(learner.uid, course.key, completed);
  document.title = `${course.name} Certificate – ${name} – Semicolon`;
}

$("certPrint").onclick = () => window.print();
$("certRetry").onclick = () => window.dispatchEvent(new Event("semicolon:retry-sync"));
window.addEventListener("hashchange", render);
window.addEventListener("storage", e => { if (e.key === PROGRESS_KEY || e.key === OWNER_KEY) render(); });
window.addEventListener("semicolon:synced", e => { syncStatus = e.detail.status; render(); });
onAuthStateChanged(auth, user => { learner = user; render(); });
render();
