// Profile page: who you are, your level, stats, course progress, badges and daily activity.
// Progress comes from the lesson app's localStorage ("coding-py"); identity comes from Firebase Auth.
import { auth } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---- Progress ---------------------------------------------------------------
let S = { xp: 0, done: { b: 0, a: 0 }, streak: 0, best: 0, last: "", days: {} };
try { const v = localStorage.getItem("coding-py"); if (v) S = Object.assign(S, JSON.parse(v)); } catch (e) {}
S.done = Object.assign({ b: 0, a: 0 }, S.done);
S.days = S.days || {};

const dayKey = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return d.toLocaleDateString("en-CA"); };
const streak = S.last === dayKey() || S.last === dayKey(-1) ? S.streak : 0;
const best = Math.max(S.best || 0, S.streak || 0);
const lessonsDone = S.done.b + S.done.a;

// The two live courses. Keep in step with the lesson list in js/learn.js.
const COURSES = [
  { key: "b", icon: "🐍", name: "Python Beginner", color: "#f9a912", link: "learn.html#beginner",
    lessons: [["👋", "Say Hello"], ["📦", "Magic Boxes"], ["🔤", "Words & Numbers"], ["🚦", "Decisions"], ["🔁", "Repeat Robot"]] },
  { key: "a", icon: "⚙️", name: "Python Advanced", color: "#b9a3ff", link: "learn.html#advanced",
    lessons: [["⚙️", "Function Machines"], ["📚", "Super Lists"], ["🏗️", "Robot Blueprints"], ["🧰", "Toolboxes"], ["🛟", "Oops Catcher"]] }
];
const totalLessons = COURSES.reduce((n, c) => n + c.lessons.length, 0);

// ---- Level ------------------------------------------------------------------
const XP_PER_LEVEL = 50;
const LEVEL_NAMES = ["Curious Beginner", "Code Explorer", "Bug Hunter", "Loop Master", "Function Wizard", "Python Hero"];
const level = Math.floor(S.xp / XP_PER_LEVEL) + 1;
const levelName = LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)];
const inLevel = S.xp % XP_PER_LEVEL;

$("pfLevel").textContent = level;
$("pfLevelName").textContent = levelName;
$("pfTitle").textContent = levelName;
$("pfLevelXp").textContent = `${inLevel} / ${XP_PER_LEVEL} XP`;
$("pfLevelNext").textContent = `${XP_PER_LEVEL - inLevel} XP to Level ${level + 1}`;
requestAnimationFrame(() => { $("pfLevelFill").style.width = (inLevel / XP_PER_LEVEL * 100) + "%"; });

// ---- Stats ------------------------------------------------------------------
const stats = [
  ["⭐", S.xp, "Total XP", "#f9a912"],
  ["🔥", streak, "Day streak", "#ff9bb3"],
  ["🏆", best, "Best streak", "#b9a3ff"],
  ["✅", `${lessonsDone}<small>/${totalLessons}</small>`, "Lessons done", "#7fe3dc"]
];
$("pfStats").innerHTML = stats.map(([i, v, l, c], n) =>
  `<div class="pf-stat" style="--c:${c};--d:${n * 80}ms"><span class="pf-stat-ico">${i}</span><b class="pf-stat-num" data-n="${typeof v === "number" ? v : ""}">${v}</b><span>${l}</span></div>`
).join("");

// Count the numbers up for a little fun.
document.querySelectorAll(".pf-stat-num[data-n]").forEach(el => {
  const to = +el.dataset.n; if (!to) return;
  const t0 = performance.now(), dur = 900;
  const tick = t => { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
});

// ---- Courses ----------------------------------------------------------------
$("pfCourses").innerHTML = COURSES.map(c => {
  const done = Math.min(S.done[c.key], c.lessons.length), pct = Math.round(done / c.lessons.length * 100);
  const R = 34, L = 2 * Math.PI * R;
  const stops = c.lessons.map(([ico, name], i) => {
    const st = i < done ? "done" : i === done ? "cur" : "lock";
    return `<li class="pf-stop ${st}" title="${esc(name)}"><span>${st === "done" ? "✓" : st === "lock" ? "🔒" : ico}</span><small>${esc(name)}</small></li>`;
  }).join("");
  const btn = done === c.lessons.length ? "Review course" : done ? "Continue" : "Start course";
  return `<article class="pf-course" style="--c:${c.color}">
    <div class="pf-course-top">
      <svg class="pf-ring" viewBox="0 0 80 80" aria-label="${pct}% complete"><circle cx="40" cy="40" r="${R}" class="pf-ring-bg"/><circle cx="40" cy="40" r="${R}" class="pf-ring-fg" stroke-dasharray="${L}" stroke-dashoffset="${L}" data-to="${L * (1 - pct / 100)}"/><text x="40" y="46" text-anchor="middle">${pct}%</text></svg>
      <div><h3>${c.icon} ${c.name}</h3><p>${done} of ${c.lessons.length} lessons complete</p></div>
    </div>
    <ol class="pf-stops">${stops}</ol>
    <a class="btn ${done === c.lessons.length ? "ghost" : "yellow"}" href="${c.link}">${btn}</a>
  </article>`;
}).join("");
requestAnimationFrame(() => setTimeout(() => document.querySelectorAll(".pf-ring-fg").forEach(c => { c.style.strokeDashoffset = c.dataset.to; }), 60));

// ---- Activity heatmap (last 20 weeks, Sunday-first columns) -------------------
const WEEKS = 20;
const today = new Date(); today.setHours(0, 0, 0, 0);
const start = new Date(today); start.setDate(today.getDate() - today.getDay() - (WEEKS - 1) * 7);
const lvl = xp => !xp ? 0 : xp < 10 ? 1 : xp < 25 ? 2 : xp < 45 ? 3 : 4;
let cells = "", activeDays = 0;
for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
  const k = d.toLocaleDateString("en-CA"), xp = S.days[k] || 0;
  if (xp) activeDays++;
  const label = d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  cells += `<i class="l${lvl(xp)}${k === dayKey() ? " today" : ""}" title="${label}: ${xp ? xp + " XP" : "no lessons"}"></i>`;
}
$("pfHeat").innerHTML = cells;
$("pfActiveDays").textContent = `${activeDays} active day${activeDays === 1 ? "" : "s"}`;

// ---- Badges -----------------------------------------------------------------
let signedIn = false;
function badges() {
  const list = [
    ["👋", "First Steps", "Finish your first lesson", lessonsDone, 1, "#f9a912"],
    ["🎯", "Halfway There", "Finish 5 lessons", lessonsDone, 5, "#ff9bb3"],
    ["🐍", "Python Rookie", "Complete Python Beginner", S.done.b, 5, "#7fe3dc"],
    ["⚙️", "Python Pro", "Complete Python Advanced", S.done.a, 5, "#b9a3ff"],
    ["🏆", "Completionist", "Finish every lesson", lessonsDone, totalLessons, "#f9a912"],
    ["⭐", "XP Hunter", "Earn 100 XP", S.xp, 100, "#ffd24d"],
    ["💎", "XP Legend", "Earn 250 XP", S.xp, 250, "#7fe3dc"],
    ["🔥", "On Fire", "Reach a 3-day streak", best, 3, "#ff9bb3"],
    ["🗓️", "Week Warrior", "Reach a 7-day streak", best, 7, "#b9a3ff"],
    ["🔐", "Made It Official", "Sign in to your account", signedIn ? 1 : 0, 1, "#9fd8ff"]
  ];
  const earned = list.filter(b => b[3] >= b[4]).length;
  $("pfBadgeCount").textContent = `${earned} of ${list.length} earned`;
  $("pfBadges").innerHTML = list.map(([ico, name, desc, have, need, color]) => {
    const got = have >= need, pct = Math.min(100, Math.round(have / need * 100));
    return `<div class="pf-badge ${got ? "got" : "locked"}" style="--c:${color}">
      <div class="pf-medal"><span>${ico}</span>${got ? "" : '<em aria-hidden="true">🔒</em>'}</div>
      <h3>${name}</h3><p>${desc}</p>
      ${got ? '<span class="pf-earned">Earned ✓</span>' : `<div class="pf-meter sm"><i style="width:${pct}%"></i></div><small>${Math.min(have, need)} / ${need}</small>`}
    </div>`;
  }).join("");
}
badges();

// ---- Who you are ----------------------------------------------------------------
const PROVIDERS = { "google.com": "Google", "facebook.com": "Facebook", "github.com": "GitHub" };

onAuthStateChanged(auth, user => {
  signedIn = !!user;
  $("pfGuest").hidden = signedIn;
  $("pfOut").hidden = !signedIn;
  $("pfIn").hidden = signedIn;

  const av = $("pfAvatar");
  av.querySelector("img")?.remove();
  const name = user ? (user.displayName || user.email || "Learner") : "Guest learner";
  $("pfName").textContent = name;
  $("pfInitials").textContent = user ? name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase() : "🙂";
  if (user?.photoURL) {
    const img = document.createElement("img");
    img.src = user.photoURL; img.alt = ""; img.referrerPolicy = "no-referrer";
    av.append(img);
  }

  const tags = [];
  if (user) {
    const p = PROVIDERS[user.providerData[0]?.providerId];
    if (p) tags.push(`🔗 ${p}`);
    if (user.email) tags.push(`✉️ ${esc(user.email)}`);
    const since = user.metadata?.creationTime && new Date(user.metadata.creationTime);
    if (since) tags.push(`📅 Joined ${since.toLocaleDateString(undefined, { month: "short", year: "numeric" })}`);
  } else {
    tags.push("💾 Saved on this device");
  }
  $("pfTags").innerHTML = tags.map(t => `<span>${t}</span>`).join("");
  badges();
});

$("pfOut").addEventListener("click", () => signOut(auth));
