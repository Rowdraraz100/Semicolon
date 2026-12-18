import { auth } from "../core/firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { OWNER_KEY, PROGRESS_KEY, readProgress, courseComplete, courseLessonCount } from "../core/progress.js";
import { readAbout } from "../core/about.js";
import { siteDatabase, withSiteFallback } from "../core/site-data.js";
import { learningCourses, readCourses } from "../data/site-courses.js";
import { issueVerifiedCertificate, verificationLink } from "../core/certificates.js";
import { prepareCertificatePdf } from "./certificate-pdf.js";

const $ = id => document.getElementById(id);
const courses = learningCourses(await withSiteFallback(readCourses(), null));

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
let downloadPdf, preparingPdf = false, issued = null;
const downloadButton = $("certPrint");
const downloadStatus = $("certTip");

async function prepareDownload() {
  if (downloadPdf || preparingPdf) return;
  preparingPdf = downloadButton.disabled = true;
  downloadButton.textContent = "Preparing PDF…";
  downloadStatus.hidden = true;
  try {
    downloadPdf = await prepareCertificatePdf($("certPaper"));
    downloadButton.textContent = "Download PDF";
  } catch {
    downloadButton.textContent = "Retry PDF download";
    downloadStatus.textContent = "Couldn’t prepare the PDF. Check your connection and retry.";
    downloadStatus.hidden = downloadButton.hidden;
  } finally {
    preparingPdf = downloadButton.disabled = false;
  }
}

function render() {
  const slug = location.hash.slice(1);
  const course = courses.find(c => c.slug === slug);
  const progress = localStorage.getItem(OWNER_KEY) === learner?.uid ? readProgress() : null;
  const earned = !!(course && progress && courseComplete(progress, course));

  $("certBack").href = course && !course.archived ? course.link : "programs.html";
  $("certBack").textContent = course && !course.archived ? "← Back to course" : "← All programs";
  $("certStatus").hidden = earned;
  $("certStage").hidden = downloadButton.hidden = !earned;
  if (issued?.key !== course?.key || issued?.uid !== learner?.uid) issued = null;
  $("certVerify").hidden = !earned || !!issued;
  $("certExam").hidden = !earned;
  if (course) $("certExam").href = "assessment.html#course/" + encodeURIComponent(course.key);
  $("certVerifyLink").hidden = !earned || !issued;
  if (!earned) downloadStatus.hidden = true;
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
      $("certMessage").textContent = course.deleted ? "This course has been deleted and can no longer be completed." : `Finish all ${courseLessonCount(course)} lessons in ${course.name} to unlock it.`;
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
  const modules = course.moduleCount || course.modules?.length || 1;
  const lessons = courseLessonCount(course);
  $("certLessons").textContent = [world?.name, `${modules} module${modules === 1 ? "" : "s"}`, `${lessons} lesson${lessons === 1 ? "" : "s"}`].filter(Boolean).join("  ·  ");
  const completed = progress.bonuses[course.key] || progress.completed[course.key] || progress.last;
  $("certTime").dateTime = completed;
  $("certTime").textContent = new Date(`${completed}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  $("certId").textContent = issued?.id || certificateId(learner.uid, course.key, completed);
  if (issued) {
    $("certName").textContent = issued.name;
    $("certCourse").textContent = issued.title;
    $("certTime").dateTime = issued.completed;
    $("certTime").textContent = new Date(issued.completed + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    $("certVerifyLink").href = verificationLink(issued.id);
  }
  document.title = `${course.name} Certificate – ${name} – Semicolon`;
  if (downloadButton.textContent !== "Retry PDF download") void prepareDownload();
}

$("certVerify").onclick = async () => {
  const course = courses.find(c => c.slug === location.hash.slice(1));
  if (!course || !learner || !confirm("Make your name, course and completion date visible to anyone with the verification link?")) return;
  const account = learner.uid;
  $("certVerify").disabled = true;
  try {
    const result = await issueVerifiedCertificate("course", course.key);
    if (learner?.uid !== account || location.hash.slice(1) !== course.slug) return;
    issued = { ...result, key: course.key, uid: account };
    render();
  } catch {
    downloadStatus.hidden = false;
    downloadStatus.textContent = "Pass the final assessment and sync your completed course before requesting verification.";
  } finally { $("certVerify").disabled = false; }
};
downloadButton.onclick = () => {
  if (!downloadPdf) { void prepareDownload(); return; }
  try {
    downloadPdf();
    downloadStatus.hidden = true;
  } catch {
    downloadStatus.textContent = "Couldn’t download the PDF. Try again.";
    downloadStatus.hidden = false;
  }
};
$("certRetry").onclick = () => window.dispatchEvent(new Event("semicolon:retry-sync"));
window.addEventListener("hashchange", render);
window.addEventListener("storage", e => { if (e.key === PROGRESS_KEY || e.key === OWNER_KEY) render(); });
window.addEventListener("semicolon:synced", e => { syncStatus = e.detail.status; render(); });
async function restoreIssued() {
  if (!learner) return;
  const uid = learner.uid, course = courses.find(c => c.slug === location.hash.slice(1));
  if (!course) return;
  try {
    const sdk = await siteDatabase();
    const record = (await sdk.get(sdk.ref(sdk.db, "users/" + uid + "/issuedCertificates/course-" + course.key))).val();
    if (record && learner?.uid === uid && location.hash.slice(1) === course.slug && /^SC-[A-F0-9]{24}$/.test(record.id)) {
      issued = { ...record, uid, key: course.key }; render();
    }
  } catch { /* A local completion certificate remains available without verification. */ }
}
onAuthStateChanged(auth, user => { learner = user; render(); void restoreIssued(); });
window.addEventListener("hashchange", restoreIssued);
render();
