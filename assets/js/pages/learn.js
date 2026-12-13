// Lesson app: a Duolingo-style path of short lessons for every Semicolon course.
// Course content: assets/js/data/lessons/*.js (window.LESSONS). Worlds: assets/js/data/catalog.js.
// learn.html#<course slug> opens a course (e.g. #beginner, #web-development).
// Progress is saved in localStorage ("coding-py") and synced to the account by assets/js/core/sync.js:
//   {xp, done:{courseKey:lessonsDone}, streak, best, last, days:{date:xp}, enrolled:{key:date}, completed:{key:date}}
const BOT = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#f9a912" stroke="#23232b" stroke-width="3"/><circle cx="50" cy="52" r="29" fill="#1c2133"/><ellipse cx="41" cy="47" rx="5" ry="7" fill="#19d3e6"/><ellipse cx="59" cy="47" rx="5" ry="7" fill="#19d3e6"/><path d="M40 62Q50 72 60 62" stroke="#19d3e6" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M26 22L18 6M74 22L82 6" stroke="#ec2a5c" stroke-width="5" stroke-linecap="round"/></svg>';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---- Courses ----
const WORLDS = typeof CATALOG !== "undefined" ? CATALOG : [];
const COURSES = (window.LESSONS || []).map(c => Object.assign({ color: (WORLDS.find(w => w.id === c.world) || {}).color || "#f9a912" }, c));
const byKey = Object.fromEntries(COURSES.map(c => [c.key, c]));
const bySlug = Object.fromEntries(COURSES.map(c => [c.slug, c]));

// ---- Progress ----
const blank = () => ({ xp: 0, done: { b: 0, a: 0 }, streak: 0, best: 0, last: "", days: {}, enrolled: {}, completed: {} });
function load() {
  let s = blank();
  try { const v = localStorage.getItem("coding-py"); if (v) s = Object.assign(s, JSON.parse(v)); } catch (e) {}
  s.done = Object.assign({}, s.done); s.days = s.days || {}; s.enrolled = Object.assign({}, s.enrolled); s.completed = Object.assign({}, s.completed);
  return s;
}
let S = load();
const save = () => { try { localStorage.setItem("coding-py", JSON.stringify(S)); } catch (e) {} window.dispatchEvent(new Event("semicolon:progress")); };
const doneIn = k => Math.min(+S.done[k] || 0, byKey[k] ? byKey[k].L.length : 0);
const isEnrolled = k => !!S.enrolled[k] || doneIn(k) > 0;
const isComplete = k => !!byKey[k] && doneIn(k) >= byKey[k].L.length;

// Dates are local YYYY-MM-DD. A streak counts days in a row with at least one finished lesson.
const dayKey = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return d.toLocaleDateString("en-CA"); };
const liveStreak = () => S.last === dayKey() || S.last === dayKey(-1) ? S.streak : 0;
function track(gain) {
  const t = dayKey();
  if (S.last !== t) { S.streak = S.last === dayKey(-1) ? S.streak + 1 : 1; S.last = t; }
  S.best = Math.max(S.best || 0, S.streak);
  S.days[t] = (S.days[t] || 0) + gain;
}

// Cloud save (assets/js/core/sync.js) merged in progress from the account: reload it and redraw.
window.addEventListener("semicolon:synced", () => { S = load(); if (!$("play").classList.contains("show")) render(); else head(); });

// ---- Which course is open ----
const LAST = "semicolon-course";
const fromHash = () => (bySlug[decodeURIComponent(location.hash.slice(1))] || {}).key;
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
  const n = c.L.length, q = c.L.reduce((t, l) => t + l.s.filter(s => s.t !== "teach").length, 0);
  const world = WORLDS.find(w => w.id === c.world);
  $("path").innerHTML = `<div class="enroll"><div class="enroll-ico" style="background:${c.color}">${c.icon}</div><h2>Ready to start ${esc(c.name)}?</h2>` +
    `<div class="enroll-facts">${world ? `<span>${world.icon} ${esc(world.name)}</span>` : ""}<span>📚 ${n} lessons</span><span>❓ ${q} questions</span><span>⏱️ ~${n * 3} min</span><span>🎓 Certificate</span><span>💸 Free</span></div>` +
    `<ol class="enroll-list">${c.L.map(l => `<li><span>${l.i}</span>${esc(l.n)}</li>`).join("")}</ol>` +
    `<button class="enroll-go" id="enroll">Enroll for free</button></div>`;
  $("enroll").onclick = () => { S.enrolled = Object.assign({}, S.enrolled, { [cur]: dayKey() }); save(); render(); confetti(); };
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

  $("path").innerHTML = c.L.map((l, i) => {
    const st = i < n ? "done" : i === n ? "cur" : "lock", off = [0, 50, 0, -50][i % 4];
    return `<div style="transform:translateX(${off}px)"><button class="node ${st}" data-i="${i}" ${st === "lock" ? "disabled" : ""} aria-label="${esc(l.n)}${st === "lock" ? " (locked)" : st === "done" ? " (done)" : ""}">` +
      `${st === "done" ? "✓" : st === "lock" ? "🔒" : l.i}${st === "cur" ? '<span class="start">START</span>' : ""}</button>` +
      `<div class="lab">${esc(l.n)}<small>${l.s.filter(s => s.t !== "teach").length} questions</small></div></div>`;
  }).join("") + trophy(c, n >= L);
  $("path").querySelectorAll(".node:not(.lock)").forEach(b => b.onclick = () => open(+b.dataset.i));
}

// The last stop on every path: the course certificate.
function trophy(c, won) {
  return `<div class="trophy${won ? " won" : ""}"><div class="trophy-ico">${won ? "🎓" : "🏆"}</div>` +
    `<b>${won ? "Course complete!" : "Certificate"}</b><small>${won ? "You earned your certificate" : "Finish every lesson to earn it"}</small>` +
    (won ? `<a class="trophy-go" href="certificate.html#${c.slug}">View certificate</a>` : "") + `</div>`;
}

// ---- Playing a lesson ----
const snd = n => window.SemicolonSound && SemicolonSound.play(n); // assets/js/pages/sound.js
let lesson, idx, hearts, sel, pick, state;

function open(i) { lesson = byKey[cur].L[i]; lesson.k = i; idx = 0; hearts = 3; $("play").classList.add("show"); step(); }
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
  } else {
    const got = pick.map(b => b.textContent);
    ok = Array.isArray(s.a) ? got.join("\u0001") === s.a.join("\u0001") : got.join("") === s.a;
  }
  snd(ok ? "correct" : "wrong");
  if (ok) { state = "right"; return foot("ok", "Nice! 🎉", s.e, "CONTINUE"); }
  hearts--; hr();
  const answer = s.t === "ord" ? "Answer: " + (Array.isArray(s.a) ? s.a.join(" ") : s.a) : s.e;
  if (hearts > 0) { state = "wrong"; foot("no", "Oops, try the next one!", answer, "GOT IT"); }
  else { state = "out"; foot("no", "Out of hearts 💔", answer, "BACK TO MAP"); }
}

function advance() { idx++; idx >= lesson.s.length ? finish() : step(); }

$("go").onclick = () => {
  if (state === "teach") { snd("step"); return advance(); }
  if (state === "ask") return check();
  if (state === "right" || state === "wrong") return advance();
  if (state === "out" || state === "end") return closePlay();
};

function finish() {
  $("bar").style.width = "100%";
  snd("complete");
  const c = byKey[cur], first = lesson.k === doneIn(cur), gain = first ? 20 : 5;
  if (first) S.done[cur] = doneIn(cur) + 1;
  const justCompleted = first && isComplete(cur) && !S.completed[cur];
  if (justCompleted) S.completed[cur] = dayKey();
  S.xp += gain; track(gain); save(); head();
  $("body").innerHTML = justCompleted
    ? `<div class="win">${BOT}<h2>Course complete! 🎓</h2><p class="win-sub">You finished every lesson in ${esc(c.name)}.</p><div class="xp">+${gain} XP</div>` +
      `<p><a class="cert-go" href="certificate.html#${c.slug}">🎓 Get your certificate</a></p></div>`
    : `<div class="win">${BOT}<h2>Lesson complete! 🎉</h2><p class="win-sub">${esc(lesson.n)}: you’re a star!</p><div class="xp">+${gain} XP</div><p>${"❤️".repeat(hearts)} hearts left</p></div>`;
  foot("ok", justCompleted ? "Amazing work!" : "Great job!", justCompleted ? "Your certificate is ready" : "See you on the next stop", "BACK TO MAP");
  state = "end";
  confetti();
}

$("quit").onclick = closePlay;
choose(cur);
