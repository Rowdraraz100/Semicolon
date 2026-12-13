// Lesson app: a Duolingo-style path of short lessons for every Semicolon course.
// Course content: assets/js/data/lessons/*.js (window.LESSONS). Worlds: assets/js/data/catalog.js.
// learn.html#<course slug> opens a course (e.g. #beginner, #web-development).
// Progress is saved in localStorage ("coding-py") and synced to the account by assets/js/core/sync.js:
import { PROGRESS_KEY, LESSON_XP, REPLAY_XP, COURSE_XP, localDay, readProgress, writeProgress, lessonsDone } from "../core/progress.js";

const BOT = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#f9a912" stroke="#23232b" stroke-width="3"/><circle cx="50" cy="52" r="29" fill="#1c2133"/><ellipse cx="41" cy="47" rx="5" ry="7" fill="#19d3e6"/><ellipse cx="59" cy="47" rx="5" ry="7" fill="#19d3e6"/><path d="M40 62Q50 72 60 62" stroke="#19d3e6" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M26 22L18 6M74 22L82 6" stroke="#ec2a5c" stroke-width="5" stroke-linecap="round"/></svg>';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---- Courses ----
const WORLDS = typeof CATALOG !== "undefined" ? CATALOG : [];
const COURSES = (window.LESSONS || []).map(c => ({
  color: WORLDS.find(w => w.id === c.world)?.color || "#f9a912",
  modules: [{ name: "Essentials", start: 0, end: c.L.length }],
  ...c
}));
const byKey = Object.fromEntries(COURSES.map(c => [c.key, c]));
const bySlug = Object.fromEntries(COURSES.map(c => [c.slug, c]));

// ---- Progress ----
let S = readProgress();
function save() {
  S = writeProgress(S);
  window.dispatchEvent(new CustomEvent("semicolon:progress", { detail: S }));
}
const doneIn = k => lessonsDone(S, byKey[k]);
const isEnrolled = k => !!S.enrolled[k] || doneIn(k) > 0;
const isComplete = k => !!byKey[k] && doneIn(k) >= byKey[k].L.length;

// Dates are local YYYY-MM-DD. A streak counts days in a row with at least one finished lesson.
const dayKey = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return localDay(d); };
const liveStreak = () => S.last === dayKey() || S.last === dayKey(-1) ? S.streak : 0;
function track(gain) {
  const t = dayKey();
  if (S.last !== t) { S.streak = S.last === dayKey(-1) ? S.streak + 1 : 1; S.last = t; }
  S.best = Math.max(S.best || 0, S.streak);
  S.days[t] = (S.days[t] || 0) + gain;
}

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

// ---- Which course is open ----
const LAST = "semicolon-course";
const fromHash = () => bySlug[location.hash.slice(1)]?.key;
let cur = fromHash() || (() => { try { const k = localStorage.getItem(LAST); return byKey[k] ? k : null; } catch (e) { return null; } })() || "b";

function choose(k) {
  if (!byKey[k]) return;
  cur = k;
  try { localStorage.setItem(LAST, k); } catch (e) {}
  const h = "#" + byKey[k].slug;
  if (location.hash !== h) history.replaceState(null, "", h);
  render();
}
window.addEventListener("hashchange", () => { const k = fromHash(); if (k && k !== cur) { $("play").classList.remove("show"); choose(k); scrollTo(0, 0); } });

// ---- Top bar, course tabs and picker ----
function head() { $("xp").textContent = S.xp; $("st").textContent = liveStreak(); }

function tabs() {
  const mine = COURSES.filter(c => c.key === cur || isEnrolled(c.key));
  $("tabs").innerHTML = mine.map(c => {
    const n = doneIn(c.key), L = c.L.length;
    return `<button type="button" class="tab${c.key === cur ? " on" : ""}" data-k="${c.key}" aria-pressed="${c.key === cur}" style="--c:${c.color}">` +
      `<span class="tab-ico">${c.icon}</span><span class="tab-name">${esc(c.name)}</span>` +
      `<small>${isComplete(c.key) ? "🎓" : n + "/" + L}</small></button>`;
  }).join("") + `<button type="button" class="tab more" id="more" aria-haspopup="dialog">＋ All courses</button>`;
  $("tabs").querySelectorAll("[data-k]").forEach(b => b.onclick = () => choose(b.dataset.k));
  $("more").onclick = openPicker;
  const on = $("tabs").querySelector(".on");
  if (on) on.scrollIntoView({ block: "nearest", inline: "center" });
}

function openPicker() {
  const q = $("pkSearch").value = "";
  drawPicker(q);
  $("picker").hidden = false;
  document.body.style.overflow = "hidden";
  setTimeout(() => $("pkSearch").focus(), 30);
}
function closePicker() { $("picker").hidden = true; document.body.style.overflow = ""; $("more")?.focus(); }
function drawPicker(q) {
  q = q.trim().toLowerCase();
  let html = "";
  for (const w of WORLDS) {
    const list = COURSES.filter(c => c.world === w.id && (!q || (c.name + " " + c.blurb).toLowerCase().includes(q)));
    if (!list.length) continue;
    html += `<section><h3><span>${w.icon}</span>${esc(w.name)}</h3><div class="pk-grid">` + list.map(c => {
      const n = doneIn(c.key), L = c.L.length, st = isComplete(c.key) ? "🎓 Complete" : isEnrolled(c.key) ? `${n} of ${L} done` : "New";
      return `<button type="button" class="pk-course${c.key === cur ? " on" : ""}" data-k="${c.key}" style="--c:${c.color}">` +
        `<span class="pk-ico">${c.icon}</span><b>${esc(c.name)}</b><small>${st}</small>` +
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
  for (let i = 0; i < 28; i++) {
    const c = document.createElement("span");
    c.className = "conf"; c.textContent = ["🎉", "⭐", "✨", "🟡", "🩷"][i % 5];
    c.style.left = Math.random() * 100 + "vw"; c.style.animationDelay = Math.random() * .8 + "s";
    document.body.append(c); setTimeout(() => c.remove(), 3500);
  }
}

function enrollView(c) {
  const n = c.L.length;
  $("path").innerHTML = `<div class="enroll"><div class="enroll-ico" style="background:${c.color}">${c.icon}</div><h2>Ready to start ${esc(c.name)}?</h2>` +
    `<div class="enroll-facts"><span>📚 ${c.modules.length} modules · ${n} lessons</span><span>⭐ +${COURSE_XP} XP on completion</span><span>🎓 Certificate</span></div>` +
    `<button class="enroll-go" id="enroll">Enroll for free</button>` +
    `<div class="modules preview">${c.modules.map((m, i) => moduleCard(c, m, i, 0, true)).join("")}</div></div>`;
  $("enroll").onclick = () => {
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
    `<span aria-hidden="true">${st === "done" ? "✓" : st === "lock" ? "🔒" : l.i}</span>` +
    `${st === "cur" ? '<small class="start" aria-hidden="true">START</small>' : ""}</button>` +
    `<div class="lab">${esc(l.n)}<small>${exercises} ${exercises === 1 ? "exercise" : "exercises"}</small></div></li>`;
}

function moduleCard(course, module, index, progress, preview = false) {
  const { name, start, end } = module;
  const current = progress >= start && progress < end;
  const total = end - start, done = Math.max(0, Math.min(total, progress - start));
  const status = preview ? `${total} lessons` : done === total ? "Complete" : progress < start ? "Locked" : `${done}/${total} complete`;
  return `<details class="module${current && !preview ? " current" : ""}" ${current ? "open" : ""}>
    <summary><span><small>Module ${index + 1}</small><strong>${esc(name)}</strong></span><span class="module-status">${status}</span></summary>
    <ol class="module-lessons${preview ? "" : " lesson-path"}">${course.L.slice(start, end).map((l, i) => preview
      ? `<li class="module-preview"><span aria-hidden="true">${l.i}</span>${esc(l.n)}</li>` : lessonNode(l, start + i, progress)).join("")}</ol>
  </details>`;
}

function render() {
  head();
  const c = byKey[cur];
  tabs();
  $("hero").style.setProperty("--c", c.color);
  $("heroIco").textContent = c.icon;
  $("ct").textContent = c.name;
  $("cd").textContent = c.blurb;
  const n = doneIn(cur), L = c.L.length;
  $("heroMeter").hidden = !isEnrolled(cur);
  $("heroFill").style.width = n / L * 100 + "%";
  $("heroCount").textContent = `${n} of ${L} lessons`;
  if (!isEnrolled(cur)) return enrollView(c);
  $("path").innerHTML = `<div class="modules" style="--c:${c.color}">${c.modules.map((m, i) => moduleCard(c, m, i, n)).join("")}</div>` + trophy(c, n >= L);
  $("path").querySelectorAll(".node:not(.lock)").forEach(b => b.onclick = () => open(+b.dataset.i));
}

// The last stop on every path: the course certificate.
function trophy(c, won) {
  return `<div class="trophy${won ? " won" : ""}"><div class="trophy-ico">${won ? "🎓" : "🏆"}</div>` +
    `<b>${won ? "Course complete!" : "Course rewards"}</b><small>${won ? "You earned your certificate" : `Finish every lesson for +${COURSE_XP} XP and a certificate`}</small>` +
    (won ? `<a class="trophy-go" href="certificate.html#${c.slug}">View certificate</a>` : "") + `</div>`;
}

// ---- Playing a lesson ----
const snd = n => window.SemicolonSound && SemicolonSound.play(n); // assets/js/pages/sound.js
let lesson, idx, hearts, sel, pick, state;

let lessonIndex;
function open(i) { lesson = byKey[cur].L[i]; lessonIndex = i; idx = 0; hearts = 3; $("play").classList.add("show"); step(); $("quit").focus(); }
function closePlay() { $("play").classList.remove("show"); render(); }
const hr = () => $("hearts").textContent = "❤️".repeat(hearts) + "🖤".repeat(3 - hearts);
function foot(cls, msg, sub, btn, dis) {
  $("foot").className = "foot " + cls;
  $("fm").innerHTML = msg ? msg + "<small>" + esc(sub || "") + "</small>" : "";
  $("go").textContent = btn; $("go").disabled = !!dis;
}

function step() {
  hr(); state = "ask"; sel = null; pick = [];
  const c = byKey[cur], s = lesson.s[idx], B = $("body");
  $("bar").style.width = idx / lesson.s.length * 100 + "%";
  B.classList.toggle("words", !c.code);
  if (s.t === "teach") {
    const ex = s.c ? (c.code ? `<pre>${esc(s.c)}</pre>` : `<div class="ex"><span>Example</span>${esc(s.c)}</div>`) : "";
    B.innerHTML = `<div class="say">${BOT}<div class="bub">${esc(s.h)}</div></div><p class="teach">${esc(s.b)}</p>${ex}`;
    foot("", "", "", "GOT IT!"); state = "teach";
  } else if (s.t === "mc") {
    // Options are shuffled; data-i keeps each option's original index.
    B.innerHTML = `<h2>${esc(s.q)}</h2>` + shuffle(s.o.map((o, i) => [o, i])).map(([o, i]) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join("");
    foot("", "", "", "CHECK", 1);
    B.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      if (state !== "ask") return;
      sel = +b.dataset.i;
      B.querySelectorAll(".opt").forEach(x => x.classList.toggle("sel", x === b));
      $("go").disabled = false;
    });
  } else if (s.t === "type") {
    B.innerHTML = `<h2>${esc(s.q)}</h2><pre>${esc(s.a)}</pre><label for="typeAnswer">Your answer</label>
      <input id="typeAnswer" class="type-answer" type="text" autocomplete="off" autocapitalize="off" spellcheck="false">`;
    foot("", "", "", "CHECK", 1);
    $("typeAnswer").oninput = e => { sel = e.target.value; $("go").disabled = !sel; };
    $("typeAnswer").onkeydown = e => { if (e.key === "Enter" && state === "ask" && sel) check(); };
  } else {
    B.innerHTML = `<h2>${esc(s.q)}</h2><div class="slot" id="slot"></div><div class="chips" id="chips">${shuffle(s.k).map(k => `<button class="chip">${esc(k)}</button>`).join("")}</div>`;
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
  let ok;
  if (s.t === "mc") {
    ok = sel === s.a;
    document.querySelectorAll(".opt").forEach(b => { const i = +b.dataset.i; if (i === s.a) b.classList.add("ok"); else if (i === sel) b.classList.add("no"); });
  } else if (s.t === "type") {
    ok = sel === s.a;
    $("typeAnswer").readOnly = true;
  } else {
    const got = pick.map(b => b.textContent);
    ok = Array.isArray(s.a) ? got.join("\u0001") === s.a.join("\u0001") : got.join("") === s.a;
  }
  snd(ok ? "correct" : "wrong");
  if (ok) { state = "right"; return foot("ok", "Nice! 🎉", s.e || "", "CONTINUE"); }
  hearts--; hr();
  const answer = s.t === "mc" ? s.e : "Answer: " + (Array.isArray(s.a) ? s.a.join(" ") : s.a);
  if (hearts > 0) { state = "wrong"; foot("no", "Oops, try the next one!", answer, "GOT IT"); }
  else { state = "out"; foot("no", "Out of hearts 💔", answer, "BACK TO MAP"); }
}

function advance() {
  idx++;
  if (idx < lesson.s.length) return step();
  // Don't award completion for a single-question lesson with no correct answers.
  if (hearts === 3 - lesson.s.filter(s => s.t !== "teach").length) {
    state = "out";
    return foot("no", "Try this lesson again", "Get at least one answer right to finish the lesson.", "BACK TO MAP");
  }
  finish();
}

$("go").onclick = () => {
  if (state === "teach") { snd("step"); return advance(); }
  if (state === "ask") return check();
  if (state === "right" || state === "wrong") return advance();
  if (state === "out" || state === "end") return closePlay();
};

function finish() {
  $("bar").style.width = "100%";
  snd("complete");
  S = readProgress();
  const c = byKey[cur], first = lessonIndex === doneIn(cur);
  if (first) S.done[cur] = lessonIndex + 1;
  else S.baseXp += REPLAY_XP;
  const justCompleted = first && isComplete(cur) && !S.bonuses[cur];
  if (justCompleted) {
    S.completed[cur] = dayKey();
    S.bonuses[cur] = S.completed[cur];
  }
  const gain = (first ? LESSON_XP : REPLAY_XP) + (justCompleted ? COURSE_XP : 0);
  track(gain); save(); head();
  $("body").innerHTML = justCompleted
    ? `<div class="win">${BOT}<h2>Course complete! 🎓</h2><p class="win-sub">You finished every lesson in ${esc(c.name)}.</p><div class="xp">+${gain} XP</div><p class="win-sub">${LESSON_XP} lesson XP + ${COURSE_XP} course bonus</p>` +
      `<p><a class="cert-go" href="certificate.html#${c.slug}">🎓 Get your certificate</a></p></div>`
    : `<div class="win">${BOT}<h2>Lesson complete! 🎉</h2><p class="win-sub">${esc(lesson.n)}: you’re a star!</p><div class="xp">+${gain} XP</div><p>${"❤️".repeat(hearts)} hearts left</p></div>`;
  foot("ok", justCompleted ? "Amazing work!" : "Great job!", justCompleted ? "Your certificate is ready" : "See you on the next stop", "BACK TO MAP");
  state = "end";
  confetti();
}

$("quit").onclick = closePlay;
choose(cur);
