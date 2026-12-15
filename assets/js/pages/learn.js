// Lesson app: a Duolingo-style path of short lessons for every Semicolon course.
// Course content: assets/js/data/lessons/*.js (window.LESSONS). Worlds: assets/js/data/catalog.js.
// learn.html#<course slug> opens a course (e.g. #beginner, #web-development).
// Progress is saved in localStorage ("coding-py") and synced to the account by assets/js/core/sync.js:
import { PROGRESS_KEY, LESSON_XP, REPLAY_XP, COURSE_XP, localDay, readProgress, writeProgress, lessonsDone } from "../core/progress.js";
import { readAbout, dailyGoal } from "../core/about.js";
import { HEART_KEY, MAX_HEARTS, readHearts, loseHeart, heartWait, clock, heartRow } from "../core/hearts.js";
import { withSiteFallback } from "../core/site-data.js";
import { currentAccess, onAccessChanged, signInPage } from "../core/access.js";
import "../core/auth.js";
import { learningCourses, readCourses } from "../data/site-courses.js";

const BOT = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="#f9a912" stroke="#23232b" stroke-width="3"/><circle cx="50" cy="52" r="29" fill="#1c2133"/><ellipse cx="41" cy="47" rx="5" ry="7" fill="#19d3e6"/><ellipse cx="59" cy="47" rx="5" ry="7" fill="#19d3e6"/><path d="M40 62Q50 72 60 62" stroke="#19d3e6" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M26 22L18 6M74 22L82 6" stroke="#ec2a5c" stroke-width="5" stroke-linecap="round"/></svg>';
const $ = id => document.getElementById(id);
const icon = name => `<svg class="learn-icon" aria-hidden="true" focusable="false"><use href="assets/images/lesson-icons.svg#${name}"></use></svg>`;
const heartIcon = full => icon(full ? "heart" : "heart-empty");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const STICKERS = {
  "✅": ["yes-sticker", "Correct"], "✔": ["yes-sticker", "Correct"], "❌": ["no-sticker", "Incorrect"],
  "🚩": ["flag", "Red flag"], "⚠": ["caution", "Watch out"], "🍕": ["pizza", "Pizza"],
  "💓": ["heart", "Heart"], "🫁": ["lungs", "Lungs"], "🧠": ["brain", "Brain"]
};
function lessonText(text) {
  return esc(text).replace(/[✅✔❌🚩⚠🍕💓🫁🧠]\uFE0F?/gu, mark => {
    const [name, label] = STICKERS[mark.replace("\uFE0F", "")];
    return `<span class="lesson-sticker" role="img" aria-label="${label}">${icon(name)}</span>`;
  });
}
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---- Courses ----
const WORLD_ICONS = { technology: "code", "soft-skills": "talk", "basic-skills": "compass", subjects: "book" };
const COURSE_ICONS = {
  beginner: "snake", advanced: "snake", "web-development": "code", "ai-explorer": "robot",
  "machine-learning": "chart", "deep-learning": "robot", "generative-ai": "spark",
  "ms-word": "page", canva: "paint", "ms-excel": "chart", powerpoint: "play",
  typing: "keyboard", "email-internet": "talk", leadership: "compass", "time-management": "clock",
  "critical-thinking": "spark", physics: "compass", chemistry: "flask", math: "numbers", biology: "flask"
};
const courseIcon = course => icon(COURSE_ICONS[course.slug] || WORLD_ICONS[course.world] || "book");
const WORLDS = typeof CATALOG !== "undefined" ? CATALOG : [];
const COURSE_HISTORY = learningCourses(await withSiteFallback(readCourses(), null));
const COURSES = COURSE_HISTORY.filter(c => !c.archived);
const byKey = new Map(COURSE_HISTORY.map(c => [c.key, c]));
const bySlug = new Map(COURSE_HISTORY.map(c => [c.slug, c]));

// ---- Progress ----
const isLearner = () => currentAccess().status === "user";
let S = readProgress();
function save() {
  S = writeProgress(S);
  window.dispatchEvent(new CustomEvent("semicolon:progress", { detail: S }));
}
const doneIn = k => isLearner() && byKey.has(k) ? lessonsDone(S, byKey.get(k)) : 0;
const isEnrolled = k => isLearner() && (!!S.enrolled[k] || doneIn(k) > 0);
const isComplete = k => isLearner() && byKey.has(k) && doneIn(k) >= byKey.get(k).L.length;

// Dates are local YYYY-MM-DD. A streak counts days in a row with at least one finished lesson.
const dayKey = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return localDay(d); };
const liveStreak = () => S.last === dayKey() || S.last === dayKey(-1) ? S.streak : 0;
function track(gain) {
  const t = dayKey();
  if (S.last !== t) { S.streak = S.last === dayKey(-1) ? S.streak + 1 : 1; S.last = t; }
  S.best = Math.max(S.best || 0, S.streak);
  S.days[t] = (S.days[t] || 0) + gain;
}

// ---- Hearts (assets/js/core/hearts.js): drawn in the top bar, the side panel and the lesson ----
function drawHeartRow(id, count) {
  const row = $(id);
  if (row.dataset.count === String(count)) return;
  row.dataset.count = String(count);
  row.innerHTML = heartRow(count, heartIcon);
}

function drawHearts() {
  const n = readHearts().n, wait = heartWait();
  $("hp").textContent = n; $("spHearts").textContent = n;
  $("heartsTop").classList.toggle("empty", !n);
  $("heartsTop").title = n < MAX_HEARTS ? `${n} hearts · next in ${clock(wait)}` : "Hearts full";
  // How many hearts you have, and a live 5-minute countdown to the next one.
  const next = n < MAX_HEARTS ? clock(wait) : "";
  $("hpTimer").textContent = next;
  $("spHpCount").textContent = `${n}/${MAX_HEARTS}`;
  drawHeartRow("spHeartRow", n);
  $("spHeartNote").textContent = next ? `+1 in ${next}` : "Full";
  $("spHeartNote").classList.toggle("ticking", !!next);
  const inLesson = $("hearts").querySelector(".hp-wait");
  if (inLesson) { inLesson.textContent = next ? `+1 in ${next}` : ""; $("hearts").querySelector(".hp-num").textContent = n; }
  if (!$("noHearts").hidden) {
    drawHeartRow("nhRow", n);
    $("nhTime").textContent = clock(wait);
    if (n > 0) closeNoHearts();
  }
}
setInterval(drawHearts, 1000);
window.addEventListener("storage", e => { if (e.key === HEART_KEY) drawHearts(); });

function openNoHearts() {
  $("noHearts").hidden = false;
  drawHearts();
  $("nhOk").focus();
}
function closeNoHearts() { $("noHearts").hidden = true; }
$("nhOk").onclick = closeNoHearts;
$("noHearts").addEventListener("click", e => { if (e.target === $("noHearts")) closeNoHearts(); });

// Cloud save (assets/js/core/sync.js) merged in progress from the account: reload it and redraw.
function refreshProgress() {
  const next = readProgress();
  if (JSON.stringify(next) === JSON.stringify(S)) return;
  S = next;
  if ($("play").classList.contains("show")) head();
  else render();
}
window.addEventListener("semicolon:synced", refreshProgress);
window.addEventListener("storage", e => { if (e.key === PROGRESS_KEY) refreshProgress(); });
// New name or daily goal from "About you" (this tab or another one).
window.addEventListener("semicolon:about", () => panel());
window.addEventListener("storage", e => { if (e.key === "semicolon-about") panel(); });

// ---- Which course is open ----
const LAST = "semicolon-course";
const fromHash = () => bySlug.get(location.hash.slice(1))?.key;
const lastCourse = (() => { try { return localStorage.getItem(LAST); } catch { return null; } })();
const defaultCourse = byKey.has(lastCourse) && !byKey.get(lastCourse).archived ? lastCourse : COURSES[0]?.key;
let cur;

function choose(k) {
  cur = k;
  const course = byKey.get(k);
  if (course && !course.archived) {
    if (isLearner()) {
      try { localStorage.setItem(LAST, k); } catch (e) {}
    }
    const h = "#" + course.slug;
    if (location.hash !== h) history.replaceState(null, "", h);
  }
  render();
}
function routeCourse() {
  const view = location.hash === "#courses" ? "all" : location.hash === "#completed" ? "done" : null;
  const { status } = currentAccess();
  const initial = view || !location.hash;
  if (initial && status === "checking") {
    cur = COURSES[0]?.key;
    render();
    return;
  }
  if (view && !isLearner()) {
    location.replace("programs.html");
    return;
  }
  const selected = fromHash() || (initial ? (isLearner() ? defaultCourse : COURSES[0]?.key) : null);
  if (view && !selected) history.replaceState(null, "", location.pathname + location.search);
  choose(selected);
  if (view) openPicker(view, $("burger").getClientRects().length ? $("burger") : $("more"));
}
window.addEventListener("hashchange", () => {
  $("play").classList.remove("show");
  routeCourse();
  scrollTo(0, 0);
});

// ---- Top bar, course tabs and picker ----
function head() {
  $("xp").textContent = S.xp; $("st").textContent = liveStreak();
  $("spXp").textContent = S.xp; $("spStreak").textContent = liveStreak();
  drawHearts();
}

// ---- Right-hand panel (desktop): you, hearts, daily goal, your courses, completed courses ----
const XP_PER_LEVEL = 50;
function panel() {
  if (!isLearner()) return;
  let me = null;
  try { me = JSON.parse(localStorage.getItem("semicolon-user")); } catch (e) {}
  const name = readAbout()?.name || me?.name || "Learner";
  const DAILY_GOAL = dailyGoal();
  $("spName").textContent = name;
  $("spAvatar").innerHTML = me?.photo ? `<img src="${esc(me.photo)}" alt="" referrerpolicy="no-referrer">`
    : esc(name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase()) || icon("user");
  const level = Math.floor(S.xp / XP_PER_LEVEL) + 1;
  $("spLevel").textContent = `Level ${level} · ${XP_PER_LEVEL - S.xp % XP_PER_LEVEL} XP to next`;

  const today = S.days[dayKey()] || 0;
  $("spGoalText").textContent = `${Math.min(today, DAILY_GOAL)} / ${DAILY_GOAL} XP`;
  $("spGoalFill").style.width = Math.min(1, today / DAILY_GOAL) * 100 + "%";
  $("spGoalNote").textContent = today >= DAILY_GOAL ? "Goal reached! See you tomorrow."
    : `${DAILY_GOAL - today} XP to go. Each new lesson is worth ${LESSON_XP} XP.`;

  const row = (c, done) => `<button type="button" class="sp-course${c.key === cur ? " on" : ""}" data-k="${c.key}" style="--c:${c.color}">` +
    `<span class="sp-ico">${courseIcon(c)}</span><span><b>${esc(c.name)}</b>` +
    (done ? `<small>Completed ${esc(new Date((S.completed[c.key] || dayKey()) + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" }))}</small>`
      : `<i class="sp-bar"><i style="width:${doneIn(c.key) / c.L.length * 100}%"></i></i>`) +
    `</span><small class="sp-count">${done ? icon("cap") : doneIn(c.key) + "/" + c.L.length}</small></button>`;
  const mine = inProgress(), done = completedCourses();
  $("spMine").innerHTML = mine.map(c => row(c, false)).join("") || `<p class="sp-note">No courses yet. Enroll in one to start your path.</p>`;
  $("spDone").innerHTML = done.map(c => row(c, true) + `<a class="sp-cert" href="certificate.html#${c.slug}">View certificate</a>`).join("")
    || `<p class="sp-note">Finish every lesson in a course to earn your first certificate.</p>`;
  $("spDoneCount").textContent = done.length;
  document.querySelectorAll(".side-panel [data-k]").forEach(b => b.onclick = () => { choose(b.dataset.k); scrollTo(0, 0); });
}

// Tabs list only the courses you are enrolled in and still learning; finished ones move to Completed.
const inProgress = () => COURSES.filter(c => isEnrolled(c.key) && !isComplete(c.key));
const completedCourses = () => COURSE_HISTORY.filter(c => isComplete(c.key));
function tabs() {
  const mine = inProgress(), done = completedCourses().length;
  $("tabs").innerHTML = mine.map(c => {
    const n = doneIn(c.key), L = c.L.length;
    return `<button type="button" class="tab${c.key === cur ? " on" : ""}" data-k="${c.key}" aria-pressed="${c.key === cur}" style="--c:${c.color}">` +
      `<span class="tab-ico">${courseIcon(c)}</span><span class="tab-name">${esc(c.name)}</span>` +
      `<small>${n}/${L}</small></button>`;
  }).join("") +
    (done ? `<button type="button" class="tab done-tab${isComplete(cur) ? " on" : ""}" data-open="done" aria-haspopup="dialog">${icon("cap")} Completed <small>${done}</small></button>` : "");
  $("tabs").querySelectorAll("[data-k]").forEach(b => b.onclick = () => choose(b.dataset.k));
  const on = $("tabs").querySelector(".on");
  if (on) on.scrollIntoView({ block: "nearest", inline: "center" });
}

let pickerFrom = null;
function openPicker(mode, trigger) {
  if (!isLearner()) return;
  const burger = $("burger");
  pickerFrom = trigger.closest("#menu,#mobileMenu") && burger.getClientRects().length ? burger : trigger;
  const q = $("pkSearch").value = "";
  $("pkTitle").textContent = mode === "done" ? "Completed courses" : "Pick a course";
  drawPicker(q);
  $("picker").hidden = false;
  document.body.style.overflow = "hidden";
  setTimeout(() => {
    const target = mode === "done" && $("pkDone");
    if (target) { target.scrollIntoView({ block: "start" }); target.querySelector("a,button")?.focus(); }
    else $("pkSearch").focus();
  }, 30);
}
function closePicker() { $("picker").hidden = true; document.body.style.overflow = ""; pickerFrom?.focus?.(); }
// Any [data-open] button opens the picker: "all" courses or the "done" (completed) list.
document.addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) openPicker(b.dataset.open, b); });
function drawPicker(q) {
  q = q.trim().toLowerCase();
  let html = "";
  const done = completedCourses().filter(c => !q || (c.name + " " + c.blurb).toLowerCase().includes(q));
  if (done.length) html += `<section id="pkDone"><h3>${icon("cap")}Completed</h3><div class="pk-grid">` + done.map(c =>
    `<div class="pk-course pk-done" style="--c:${c.color}"><span class="pk-ico">${courseIcon(c)}</span><b>${esc(c.name)}</b>` +
    `<small>Completed ${esc(new Date((S.completed[c.key] || dayKey()) + "T12:00").toLocaleDateString(undefined, { dateStyle: "medium" }))}</small>` +
    `<span class="pk-actions"><a href="certificate.html#${c.slug}">${icon("cap")} Certificate</a>${c.archived ? "" : `<button type="button" data-k="${c.key}">Review</button>`}</span></div>`).join("") + `</div></section>`;
  for (const w of WORLDS) {
    const list = COURSES.filter(c => c.world === w.id && (!q || (c.name + " " + c.blurb).toLowerCase().includes(q)));
    if (!list.length) continue;
    html += `<section><h3>${icon(WORLD_ICONS[w.id] || "book")}${esc(w.name)}</h3><div class="pk-grid">` + list.map(c => {
      const n = doneIn(c.key), L = c.L.length, st = isComplete(c.key) ? "Complete" : isEnrolled(c.key) ? `${n} of ${L} done` : `New · ${L} lessons`;
      return `<button type="button" class="pk-course${c.key === cur ? " on" : ""}" data-k="${c.key}" style="--c:${c.color}">` +
        `<span class="pk-ico">${courseIcon(c)}</span><b>${esc(c.name)}</b><small>${st}</small>` +
        `<i class="pk-meter"><i style="width:${n / L * 100}%"></i></i></button>`;
    }).join("") + `</div></section>`;
  }
  $("pkList").innerHTML = html || `<p class="pk-empty">No course matches “${esc(q)}”. Try another word.</p>`;
  $("pkList").querySelectorAll("[data-k]").forEach(b => b.onclick = () => { closePicker(); choose(b.dataset.k); scrollTo(0, 0); });
}
$("pkSearch").addEventListener("input", e => drawPicker(e.target.value));
$("pkClose").onclick = closePicker;
$("picker").addEventListener("click", e => { if (e.target === $("picker")) closePicker(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("picker").hidden) closePicker(); });

// ---- Course page: enrol card, or the path of lessons ----
function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 28; i++) {
    const c = document.createElement("span");
    c.className = "conf";
    c.innerHTML = icon(["cap", "star", "spark", "trophy", "heart"][i % 5]);
    c.style.left = Math.random() * 100 + "vw"; c.style.animationDelay = Math.random() * .8 + "s";
    document.body.append(c); setTimeout(() => c.remove(), 3500);
  }
}

function enrollView(c) {
  const n = c.L.length;
  $("path").innerHTML = `<div class="enroll"><div class="enroll-ico" style="background:${c.color}">${courseIcon(c)}</div><h2>Ready to start ${esc(c.name)}?</h2>` +
    `<div class="enroll-facts"><span>${icon("book")} ${c.modules.length} modules · ${n} lessons</span><span>${icon("star")} +${COURSE_XP} XP on completion</span><span>${icon("cap")} Certificate</span></div>` +
    `<button class="enroll-go" id="enroll">Enroll for free</button>` +
    `<div class="modules preview">${c.modules.map((m, i) => moduleCard(c, m, i, 0, true)).join("")}</div></div>`;
  $("enroll").onclick = () => {
    const { status } = currentAccess();
    if (status !== "user") { location.assign(signInPage(`learn.html#${c.slug}`)); return; }
    S = readProgress();
    S.enrolled[cur] ||= dayKey();
    save(); render(); confetti();
    $("path").querySelector(".node.cur")?.focus();
  };
}

function lessonNode(l, i, done) {
  const st = i < done ? "done" : i === done ? "cur" : "lock";
  const offset = [0, 50, 0, -50][i % 4];
  const exercises = l.s.filter(s => s.t !== "teach").length;
  return `<li class="lesson-stop" style="--offset:${offset}px"><button class="node ${st}" data-i="${i}" ${st === "lock" ? "disabled" : ""} aria-label="${esc(l.n)}${st === "lock" ? " (locked)" : st === "done" ? " (done)" : ""}">` +
    icon(st === "done" ? "check" : st === "lock" ? "lock" : "play") +
    `${st === "cur" ? '<small class="start" aria-hidden="true">START</small>' : ""}</button>` +
    `<div class="lab">${esc(l.n)}<small>${exercises} ${exercises === 1 ? "exercise" : "exercises"}</small></div></li>`;
}

function moduleCard(course, module, index, progress, preview = false) {
  const { name, start, end } = module;
  const current = progress >= start && progress < end;
  const total = end - start, done = Math.max(0, Math.min(total, progress - start));
  const completed = !preview && done === total;
  const status = preview ? `${total} lessons` : completed ? `${icon("check")} Completed` : progress < start ? "Locked" : `${done}/${total} complete`;
  return `<details class="module${completed ? " completed" : current && !preview ? " current" : ""}" ${current ? "open" : ""}>
    <summary><span><small>Module ${index + 1}</small><strong>${esc(name)}</strong></span><span class="module-status">${status}</span></summary>
    <ol class="module-lessons${preview ? "" : " lesson-path"}">${course.L.slice(start, end).map((l, i) => preview
      ? `<li class="module-preview">${icon("book")}${esc(l.n)}</li>` : lessonNode(l, start + i, progress)).join("")}</ol>
  </details>`;
}

function render() {
  head();
  const c = byKey.get(cur);
  tabs();
  panel();
  $("hero").hidden = !c || c.archived;
  if (!c || c.archived) {
    $("path").innerHTML = `<div class="enroll"><h2>${c?.archived ? "This course has been archived" : location.hash ? "Course unavailable" : "No courses are published yet"}</h2>` +
      `<p>${c?.archived ? "Your progress is still saved." : "Browse the catalog for available courses."}</p>` +
      `${c?.archived && isComplete(c.key) ? `<a class="enroll-go" href="certificate.html#${c.slug}">View certificate</a>` : ""}` +
      `<p><a href="programs.html">Browse programs</a></p></div>`;
    return;
  }
  $("hero").style.setProperty("--c", c.color);
  $("heroIco").innerHTML = courseIcon(c);
  $("ct").textContent = c.name;
  $("cd").textContent = c.blurb;
  const n = doneIn(cur), L = c.L.length;
  const enrolled = isEnrolled(cur);
  $("heroMeter").hidden = !enrolled;
  $("heroFill").style.width = n / L * 100 + "%";
  $("heroCount").textContent = `${n} of ${L} lessons`;
  const next = $("heroNext");
  next.hidden = !enrolled || n >= L;
  next.innerHTML = (n ? "Next lesson" : "Start lesson") + icon("next");
  next.onclick = next.hidden ? null : () => open(n);
  if (!enrolled) return enrollView(c);
  $("path").innerHTML = `<div class="modules" style="--c:${c.color}">${c.modules.map((m, i) => moduleCard(c, m, i, n)).join("")}</div>` + trophy(c, n >= L);
  $("path").querySelectorAll(".node:not(.lock)").forEach(b => b.onclick = () => open(+b.dataset.i));
}

// The last stop on every path: the course certificate.
function trophy(c, won) {
  return `<div class="trophy${won ? " won" : ""}"><div class="trophy-ico">${icon(won ? "cap" : "trophy")}</div>` +
    `<b>${won ? "Course complete!" : "Course rewards"}</b><small>${won ? "You earned your certificate" : `Finish every lesson for +${COURSE_XP} XP and a certificate`}</small>` +
    (won ? `<a class="trophy-go" href="certificate.html#${c.slug}">View certificate</a>` : "") + `</div>`;
}

// ---- Playing a lesson ----
const snd = n => window.SemicolonSound && SemicolonSound.play(n); // assets/js/pages/sound.js
let lesson, idx, sel, pick, state;
// The lesson plays a queue of step numbers. A wrong answer goes back to the end of the queue,
// so every mistake is answered again before the lesson is complete.
let lessonIndex, queue, cleared, retried;

function open(i) {
  if (!isLearner() || !isEnrolled(cur)) return;
  if (readHearts().n <= 0) return openNoHearts();
  const course = byKey.get(cur), item = course.L[i];
  lesson = { ...item, s: lessonSteps(course, item) }; lessonIndex = i;
  queue = lesson.s.map((_, k) => k); cleared = 0; retried = new Set();
  $("play").classList.add("show"); step(); $("quit").focus();
}
function closePlay() { $("play").classList.remove("show"); render(); }
function hr(lost) {
  const n = readHearts().n;
  $("hearts").innerHTML = `<span class="hp-ico" aria-hidden="true">${heartIcon(n > 0)}</span><span class="hp-num">${n}</span><span class="sr-only"> of ${MAX_HEARTS} hearts left</span><small class="hp-wait">${n < MAX_HEARTS ? "+1 in " + clock(heartWait()) : ""}</small>` +
    (lost ? `<span class="hp-lost" aria-hidden="true">−1</span>` : "");
  $("hearts").classList.toggle("hit", !!lost);
  if (lost) { void $("hearts").offsetWidth; $("hearts").classList.add("hit"); }
  drawHearts();
}
function foot(cls, msg, sub, btn, dis) {
  $("foot").className = "foot " + cls;
  $("fm").innerHTML = msg ? msg + "<small>" + lessonText(sub || "") + "</small>" : "";
  $("go").textContent = btn; $("go").disabled = !!dis;
}

function lessonSteps(course, item) {
  const steps = item.s.map(s => ({ ...s }));
  const concept = steps.find(s => s.t === "teach");
  const activityIndex = steps.reduce((found, s, i) => ["mc", "ord", "type"].includes(s.t) ? i : found, -1);
  if (activityIndex >= 0) {
    const [activity] = steps.splice(activityIndex, 1);
    steps.push({ ...activity, t: "game", kind: activity.t });
  }
  steps.unshift({
    t: "why",
    h: `Why learn ${item.n}?`,
    b: `We learn this so you can understand ${concept ? concept.h : item.n} and use that idea in real life. ${course.blurb || `Keep exploring ${course.name}!`}`,
    concept: concept ? concept.h : item.n,
    example: concept ? (concept.c || concept.b) : `Try a small ${item.n} challenge!`
  });
  return steps;
}

const stepKind = s => s.t === "game" ? s.kind : s.t;

function articleNotes(stepIndex, explanation) {
  const notes = [];
  const plain = text => String(text || "").trim().toLowerCase();
  for (let i = stepIndex + 1; i < lesson.s.length && lesson.s[i].t !== "teach"; i++) {
    const note = lesson.s[i].e;
    if (note && plain(note) !== plain(explanation) && !notes.some(item => plain(item) === plain(note))) {
      notes.push(note);
    }
  }
  return notes.slice(0, 3);
}

function articleWorkedExample(stepIndex, explanation) {
  let sample;
  for (let i = stepIndex + 1; i < lesson.s.length; i++) {
    const candidate = lesson.s[i], kind = stepKind(candidate);
    if (candidate.t === "teach") break;
    if (["mc", "ord", "type"].includes(kind)) {
      sample = candidate;
      break;
    }
  }
  if (!sample) return "";
  const kind = stepKind(sample);
  const answer = kind === "mc"
    ? sample.o[sample.a]
    : Array.isArray(sample.a) ? sample.a.join(" → ") : sample.a;
  const reason = sample.e || explanation;
  return `<section class="article-section article-worked"><h3>🧩 Worked example: let’s solve one</h3>
    <p>Pause and think about this question before you open the answer.</p>
    <div class="worked-question">${lessonText(sample.q)}</div>
    <details class="worked-solution"><summary>Show the answer and how to think it through</summary>
      <ol><li>Start with the main idea: ${lessonText(explanation)}</li>
        <li>Apply it to this question. The answer is <strong>${lessonText(answer)}</strong>.</li>
        <li>Why? ${lessonText(reason)}</li></ol>
    </details></section>`;
}

function step() {
  hr(); state = "ask"; sel = null; pick = [];
  idx = queue[0];
  const c = byKey.get(cur), s = lesson.s[idx], kind = stepKind(s), B = $("body");
  B.scrollTop = 0;
  $("bar").style.width = cleared / lesson.s.length * 100 + "%";
  B.classList.toggle("words", !c.code);
  // Questions you got wrong come back at the end, marked like this.
  const again = retried.has(idx) ? `<p class="again">${icon("again")} Previous mistake: try it again</p>` : "";
  const game = s.t === "game" ? `<p class="game-banner">${icon("star")} Bit’s Boss Level · show what you know!</p>` : "";
  if (s.t === "why") {
    B.innerHTML = `<article class="lesson-article"><span class="article-kicker">${esc(c.name)} · TODAY’S QUEST</span><h2>${esc(s.h)}</h2><p class="article-purpose">${lessonText(s.b)}</p>
      <div class="lesson-diagram" role="img" aria-label="A learning map: big idea, example, and where you can use it">
        <div class="diagram-card"><small>BIG IDEA</small><strong>${esc(s.concept)}</strong></div><span class="diagram-arrow" aria-hidden="true">↓</span>
        <div class="diagram-card"><small>SEE IT</small><strong>${lessonText(s.example)}</strong></div><span class="diagram-arrow" aria-hidden="true">↓</span>
        <div class="diagram-card diagram-goal"><small>YOUR MISSION</small><strong>Learn it, then try it in the quiz and final game!</strong></div>
      </div></article>`;
    foot("", "", "", "LET’S GO!");
    state = "teach";
  } else if (kind === "teach") {
    const notes = articleNotes(idx, s.b);
    const workedExample = articleWorkedExample(idx, s.b);
    const purpose = `This idea is one building block of ${c.name}. ${c.blurb || `It helps you understand ${c.name} and use it in real life.`}`;
    const ex = s.c
      ? `<section class="article-section"><h3>🔎 See it in action</h3>${c.code
        ? `<pre>${lessonText(s.c)}</pre><p class="article-reading-tip">Read it one line at a time. Ask yourself what each line tells the computer to do.</p>`
        : `<div class="article-example">${lessonText(s.c)}</div>`}</section>`
      : "";
    const keyIdeas = notes.length
      ? `<aside class="article-notes"><h3>⭐ Pocket reminders</h3><ul>${notes.map(note => `<li>${lessonText(note)}</li>`).join("")}</ul></aside>`
      : "";
    B.innerHTML = `<article class="learning-article">
      <header class="article-header"><span class="article-kicker">${esc(c.name)} · ${esc(lesson.n)} · BIT’S FIELD GUIDE</span><h2>${lessonText(s.h)}</h2></header>
      <section class="article-section"><h3>🧠 The concept, in simple words</h3><p>${lessonText(s.b)}</p></section>
      <section class="article-section article-why"><h3>💡 Why does this matter?</h3><p>${lessonText(purpose)}</p></section>
      <div class="article-flow" role="img" aria-label="Concept diagram: the big idea leads to an example, then you can try it">
        <div><small>THE IDEA</small><strong>${lessonText(s.h)}</strong></div><span aria-hidden="true">↓</span>
        <div><small>MAKE SENSE OF IT</small><strong>Connect the explanation to the worked example below.</strong></div><span aria-hidden="true">↓</span>
        <div class="article-flow-goal"><small>NOW YOU</small><strong>Use the idea in the questions and final challenge.</strong></div>
      </div>${ex}${workedExample}${keyIdeas}
      <p class="article-finish">You don’t have to memorise everything at once. Understand the idea, follow the example, then have a go!</p>
    </article>`;
    foot("", "", "", "GOT IT!"); state = "teach";
  } else if (kind === "mc") {
    // Options are shuffled; data-i keeps each option's original index.
    B.innerHTML = game + again + `<h2>${esc(s.q)}</h2>` + shuffle(s.o.map((o, i) => [o, i])).map(([o, i]) => `<button type="button" class="opt" data-i="${i}" aria-pressed="false">${esc(o)}</button>`).join("");
    foot("", "", "", "CHECK", 1);
    B.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      if (state !== "ask") return;
      sel = +b.dataset.i;
      B.querySelectorAll(".opt").forEach(x => {
        x.classList.toggle("sel", x === b);
        x.setAttribute("aria-pressed", x === b);
      });
      $("go").disabled = false;
    });
  } else if (kind === "type") {
    B.innerHTML = game + again + `<h2>${esc(s.q)}</h2><pre>${esc(s.a)}</pre><label for="typeAnswer">Your answer</label>
      <input id="typeAnswer" class="type-answer" type="text" autocomplete="off" autocapitalize="off" spellcheck="false">`;
    foot("", "", "", "CHECK", 1);
    $("typeAnswer").oninput = e => { sel = e.target.value; $("go").disabled = !sel.trim(); };
    $("typeAnswer").onkeydown = e => { if (e.key === "Enter" && state === "ask" && sel) check(); };
    $("typeAnswer").focus();
  } else {
    B.innerHTML = game + again + `<h2>${esc(s.q)}</h2><div class="slot" id="slot"></div><div class="chips" id="chips">${shuffle(s.k).map(k => `<button class="chip">${esc(k)}</button>`).join("")}</div>`;
    foot("", "", "", "CHECK", 1);
    B.querySelectorAll("#chips .chip").forEach(b => b.onclick = () => {
      if (state !== "ask") return;
      b.classList.add("used");
      const e = document.createElement("button");
      e.className = "chip"; e.textContent = b.textContent;
      e.onclick = () => { if (state !== "ask") return; e.remove(); b.classList.remove("used"); pick.splice(pick.indexOf(b), 1); $("go").disabled = !pick.length; };
      $("slot").append(e); pick.push(b); $("go").disabled = false;
    });
  }
}

function check() {
  const s = lesson.s[idx];
  const kind = stepKind(s);
  let ok;
  if (kind === "mc") {
    ok = sel === s.a;
    document.querySelectorAll(".opt").forEach(b => { const i = +b.dataset.i; if (i === s.a) b.classList.add("ok"); else if (i === sel) b.classList.add("no"); });
  } else if (kind === "type") {
    ok = sel.trim() === s.a;
    $("typeAnswer").readOnly = true;
  } else {
    const got = pick.map(b => b.textContent);
    ok = Array.isArray(s.a) ? got.join("\u0001") === s.a.join("\u0001") : got.join("") === s.a;
  }
  snd(ok ? "correct" : "wrong");
  if (ok) { state = "right"; return foot("ok", `${icon("check")} ${retried.has(idx) ? "You got it this time!" : "Nice!"}`, s.e || "", "CONTINUE"); }
  // Wrong: lose a heart (saved, so leaving the lesson doesn't bring it back) and see this one again later.
  const left = loseHeart();
  retried.add(idx);
  hr(true);
  const answer = kind === "mc" ? s.e : "Answer: " + (Array.isArray(s.a) ? s.a.join(" ") : s.a);
  if (left > 0) { state = "wrong"; foot("no", `Not quite. ${left} hearts left.`, answer + " You’ll get another try at the end.", "GOT IT"); }
  else { state = "out"; foot("no", "Out of hearts", `${answer} Next heart in ${clock(heartWait())}.`, "BACK TO MAP"); }
}

function advance(wrong) {
  const k = queue.shift();
  if (wrong) queue.push(k); else cleared++;
  if (queue.length) return step();
  finish();
}

$("go").onclick = () => {
  if (state === "teach") { snd("step"); return advance(); }
  if (state === "ask") return check();
  if (state === "right") return advance();
  if (state === "wrong") return advance(true);
  if (state === "out" || state === "end") return closePlay();
};

function finish() {
  if (!isLearner()) return;
  $("bar").style.width = "100%";
  snd("complete");
  S = readProgress();
  const c = byKey.get(cur), first = lessonIndex === doneIn(cur);
  if (first) S.done[cur] = lessonIndex + 1;
  else S.baseXp += REPLAY_XP;
  const justCompleted = first && isComplete(cur) && !S.bonuses[cur];
  if (justCompleted) {
    S.completed[cur] = dayKey();
    S.bonuses[cur] = S.completed[cur];
  }
  // Badge records: a lesson with no mistakes, and mistakes fixed on the retry.
  if (!retried.size) S.stats.perfect++;
  S.stats.fixed += retried.size;
  const gain = (first ? LESSON_XP : REPLAY_XP) + (justCompleted ? COURSE_XP : 0);
  track(gain); save(); head();
  $("body").innerHTML = justCompleted
    ? `<div class="win">${BOT}<h2>Course complete!</h2><p class="win-sub">You finished every lesson in ${esc(c.name)}.</p><div class="xp">+${gain} XP</div><p class="win-sub">${LESSON_XP} lesson XP + ${COURSE_XP} course bonus</p>` +
      `<p><a class="cert-go" href="certificate.html#${c.slug}">${icon("cap")} Get your certificate</a></p></div>`
    : `<div class="win">${BOT}<h2>Lesson complete!</h2><p class="win-sub">${esc(lesson.n)}: you’re a star!</p><div class="xp">+${gain} XP</div><p>${readHearts().n} hearts left${retried.size ? ` · ${retried.size} mistake${retried.size === 1 ? "" : "s"} fixed` : " · no mistakes!"}</p></div>`;
  foot("ok", justCompleted ? "Amazing work!" : "Great job!", justCompleted ? "Your certificate is ready" : "See you on the next stop", "BACK TO MAP");
  state = "end";
  confetti();
}

$("quit").onclick = closePlay;
onAccessChanged(() => {
  S = readProgress();
  if (!isLearner()) {
    if (!$("picker").hidden) closePicker();
    if (!$("noHearts").hidden) closeNoHearts();
    $("play").classList.remove("show");
  }
  routeCourse();
});
