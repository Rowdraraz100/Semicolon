import { translateLearningNodes } from "../core/learning-translation.js";
import { learningCall } from "../core/learning-api.js";
import { listCourses, readCourses } from "../data/site-courses.js";
import { readSiteData, withSiteFallback } from "../core/site-data.js";
import { escapeMarkup as esc } from "../core/article.js";
import { currentAccess } from "../core/access.js";

const $ = id => document.getElementById(id);
const selection = $("examCourse"), status = $("examStatus");
let attempt, timer, selected, attemptOwner;
const [records, custom] = await Promise.all([withSiteFallback(readCourses(), null), withSiteFallback(readSiteData("learningContentIndex"), null)]);
const items = listCourses(records).filter(c => !c.deleted).map(c => ({ kind: "course", key: c.key, title: c.name, link: c.link, certificate: "certificate.html#" + c.slug }));
for (const [id, entry] of Object.entries(custom || {})) {
  try { const meta = JSON.parse(entry.meta); if (meta.status === "published") items.push({ kind: "content", key: id, title: meta.title, link: "content-viewer.html#" + id, certificate: "content-viewer.html#" + id }); } catch {}
}
for (const item of items) selection.add(new Option(item.title, item.kind + "/" + item.key));
selection.value = location.hash.slice(1);
function selectedItem() { return items.find(item => item.kind + "/" + item.key === selection.value); }

function renderQuestions(questions) {
  $("examQuestions").innerHTML = questions.map((q, i) => {
    let control;
    if (q.t === "mc") control = q.o.map((option, j) => '<label class="study-option"><input required type="radio" name="q' + i + '" value="' + j + '"> ' + esc(option) + '</label>').join("");
    else if (q.t === "ord") control = '<div class="study-pieces" data-pieces="' + i + '">' + q.k.map(piece => '<button type="button" class="btn ghost" data-piece="' + esc(piece) + '">' + esc(piece) + '</button>').join("") + '</div><p class="upgrade-status" data-chosen="' + i + '">Tap pieces in order.</p><button type="button" class="btn ghost" data-reset="' + i + '">Reset pieces</button>';
    else control = '<label class="upgrade-field">Your answer<input required name="q' + i + '" autocomplete="off"></label>';
    return '<fieldset class="upgrade-card"><legend><b>' + (i + 1) + '. ' + esc(q.q) + '</b></legend>' + control + '</fieldset>';
  }).join("");
  void translateLearningNodes($("examQuestions"));
  $("examQuestions").querySelectorAll("[data-pieces]").forEach(group => {
    const chosen = $("examQuestions").querySelector('[data-chosen="' + group.dataset.pieces + '"]');
    const reset = $("examQuestions").querySelector('[data-reset="' + group.dataset.pieces + '"]');
    const pieces = [];
    group.dataset.answer = "[]";
    group.onclick = event => { const b = event.target.closest("[data-piece]"); if (!b || b.disabled) return; pieces.push(b.dataset.piece); b.disabled = true; group.dataset.answer = JSON.stringify(pieces); chosen.textContent = pieces.join(" "); };
    reset.onclick = () => { pieces.length = 0; group.dataset.answer = "[]"; chosen.textContent = "Tap pieces in order."; group.querySelectorAll("button").forEach(b => b.disabled = false); };
  });
}
function tick() {
  const seconds = Math.max(0, Math.ceil((attempt.expiresAt - Date.now()) / 1000));
  $("examTimer").textContent = "Time remaining: " + Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  if (!seconds) { clearInterval(timer); $("examTimer").hidden = true; status.textContent = "The assessment expired. Start a new attempt."; $("examForm").hidden = true; $("examPicker").hidden = false; }
}
$("examPicker").onsubmit = async event => {
  event.preventDefault(); selected = selectedItem(); if (!selected || currentAccess().status !== "user") return;
  event.submitter.disabled = true; status.textContent = "Preparing assessment…"; $("examResult").hidden = true;
  try {
    attemptOwner = currentAccess().user.uid;
    attempt = await learningCall("startAssessment", { kind: selected.kind, key: selected.key });
    history.replaceState(null, "", "#" + selection.value);
    renderQuestions(attempt.questions); $("examPicker").hidden = true; $("examForm").hidden = false; $("examTimer").hidden = false; status.textContent = attempt.title; tick(); clearInterval(timer); timer = setInterval(tick, 1000);
  } catch (error) { status.textContent = error.message || "Could not start the assessment."; }
  finally { event.submitter.disabled = false; }
};
$("examForm").onsubmit = async event => {
  event.preventDefault(); if (!attempt || currentAccess().user?.uid !== attemptOwner) { status.textContent = "Sign in with the same account to finish the assessment."; return; }
  const data = new FormData(event.currentTarget);
  const answers = attempt.questions.map((q, i) => q.t === "mc" ? Number(data.get("q" + i)) : q.t === "ord" ? JSON.parse($("examQuestions").querySelector('[data-pieces="' + i + '"]').dataset.answer) : String(data.get("q" + i) || ""));
  if (answers.some((answer, i) => attempt.questions[i].t === "ord" && !answer.length)) { status.textContent = "Answer every question before submitting."; return; }
  event.submitter.disabled = true; status.textContent = "Grading your answers…";
  try {
    const grade = await learningCall("submitAssessment", { kind: selected.kind, key: selected.key, attemptId: attempt.attemptId, answers });
    clearInterval(timer); $("examTimer").hidden = true; $("examForm").hidden = true; $("examPicker").hidden = false;
    $("examResult").hidden = false; $("examResult").innerHTML = '<h2>' + (grade.passed ? "Assessment passed!" : "Keep practising") + '</h2><p><b>' + grade.score + '%</b> · ' + grade.right + '/' + grade.total + ' correct</p>' + (grade.passed ? '<a class="btn yellow" href="' + esc(selected.certificate) + '">View certificate</a>' : '<a class="btn ghost" href="' + esc(selected.link) + '">Review the course</a>');
    status.textContent = grade.passed ? "Your result was saved and verified XP awarded once." : "You may try again after reviewing.";
  } catch (error) { status.textContent = error.message || "Unable to grade. Retry your submission."; }
  finally { event.submitter.disabled = false; }
};
