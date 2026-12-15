// Profile page (members only): who you are, today's goal and streak, what's next, stats,
// course progress, badges and activity charts.
// Progress comes from localStorage ("coding-py"), which assets/js/core/sync.js keeps in step with
// the signed-in account in the Firebase Realtime Database. Identity comes from Firebase Auth.
// Firebase is loaded after the progress is drawn, so the page still works if the CDN is slow.

import { PROGRESS_KEY, localDay, readProgress, lessonsDone, courseLessonCount, courseComplete } from "../core/progress.js";
import { HEART_KEY, MAX_HEARTS, readHearts, heartWait, clock, heartRow } from "../core/hearts.js";
import { readAbout, dailyGoal, aboutForm, saveAbout, writeAboutLocal, ROLES, WORLDS, GOALS } from "../core/about.js";
import { withSiteFallback } from "../core/site-data.js";
import { learningCourses, readCourses } from "../data/site-courses.js";

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const keyOf = localDay;
const dayKey = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return keyOf(d); };

const COURSES = learningCourses(await withSiteFallback(readCourses(), null));
const AVAILABLE = COURSES.filter(c => !c.archived);
const totalLessons = COURSES.reduce((n, c) => n + courseLessonCount(c), 0);
const XP_PER_LEVEL = 50;
let DAILY_GOAL = dailyGoal(); // XP a day, chosen in "About you" (20 = one new lesson)
const LEVEL_NAMES = ["Curious Beginner", "Explorer", "Quick Learner", "Skill Builder", "Knowledge Hunter", "Semicolon Hero"];

let user = null;       // Firebase user, once known
let authReady = false;
let sync = "local";    // local | syncing | synced | error
let syncReason = "";

function countUp(el) {
  const to = +el.dataset.n; if (!to) return;
  const t0 = performance.now(), dur = 900;
  // rAF timestamps can be slightly earlier than t0, so clamp to 0..1.
  const tick = t => { const p = Math.min(1, Math.max(0, (t - t0) / dur)); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  setTimeout(() => { el.textContent = to; }, dur + 150); // in case frames are paused (background tab)
}

const isEnrolled = (S, c) => !!S.enrolled[c.key] || lessonsDone(S, c) > 0;

// Each new lesson is worth 20 XP.
const lessonsToGo = xp => { const n = Math.ceil(xp / 20); return n === 1 ? "One new lesson does it." : `About ${n} new lessons do it.`; };

function render() {
  DAILY_GOAL = dailyGoal();
  const S = readProgress();
  const streak = S.last === dayKey() || S.last === dayKey(-1) ? S.streak : 0;
  const best = Math.max(S.best || 0, S.streak || 0);
  const finishedLessons = COURSES.reduce((total, course) => total + lessonsDone(S, course), 0);

  // ---- Level (bar + ring around the avatar) ----
  const level = Math.floor(S.xp / XP_PER_LEVEL) + 1;
  const levelName = LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)];
  const inLevel = S.xp % XP_PER_LEVEL;
  const levelPct = inLevel / XP_PER_LEVEL * 100;
  $("pfLevel").textContent = level;
  $("pfAvatarLvl").textContent = level;
  $("pfLevelName").textContent = levelName;
  $("pfTitle").textContent = levelName;
  $("pfLevelXp").textContent = `${inLevel} / ${XP_PER_LEVEL} XP`;
  $("pfLevelNext").textContent = `${XP_PER_LEVEL - inLevel} XP to Level ${level + 1}`;
  requestAnimationFrame(() => {
    $("pfLevelFill").style.width = levelPct + "%";
    $("pfRing").style.setProperty("--p", levelPct);
  });

  // ---- Daily goal ----
  const todayXp = S.days[dayKey()] || 0;
  const goalPct = Math.min(1, todayXp / DAILY_GOAL);
  const arc = $("pfGoalArc"), C = 2 * Math.PI * 50;
  arc.style.strokeDasharray = C;
  arc.style.strokeDashoffset = C;
  requestAnimationFrame(() => setTimeout(() => { arc.style.strokeDashoffset = C * (1 - goalPct); }, 60));
  $("pfGoalXp").textContent = todayXp;
  $("pfGoalTarget").textContent = DAILY_GOAL;
  $("pfGoalText").textContent = todayXp >= DAILY_GOAL
    ? "Goal reached! 🎉 Come back tomorrow to keep your streak going."
    : `${DAILY_GOAL - todayXp} XP to go. ${lessonsToGo(DAILY_GOAL - todayXp)}`;
  document.querySelector(".pf-goal").classList.toggle("met", todayXp >= DAILY_GOAL);

  // ---- This week's streak (Monday to Sunday) ----
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  let week = "";
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday); d.setDate(monday.getDate() + i);
    const k = keyOf(d), active = (S.days[k] || 0) > 0, isToday = k === dayKey(), future = d > now;
    const label = d.toLocaleDateString(undefined, { weekday: "short" });
    week += `<li class="${active ? "on" : ""}${isToday ? " today" : ""}${future ? " future" : ""}" title="${d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}${active ? ": practised" : ""}"><span>${active ? "🔥" : isToday ? "•" : ""}</span><small>${label.slice(0, 2)}</small></li>`;
  }
  $("pfWeek").innerHTML = week;
  $("pfStreakNum").textContent = streak;
  $("pfFlame").classList.toggle("cold", !streak);
  $("pfWeekText").textContent = !streak
    ? "Finish a lesson today to start a streak."
    : S.last === dayKey()
      ? `Done for today. Best streak: ${best} day${best === 1 ? "" : "s"}.`
      : "Practise today to keep your streak alive!";

  // ---- Up next ----
  const active = AVAILABLE.find(c => isEnrolled(S, c) && lessonsDone(S, c) < c.L.length);
  const interests = readAbout()?.interests || [];
  const toEnroll = AVAILABLE.find(c => interests.includes(c.world) && !isEnrolled(S, c))
    || AVAILABLE.find(c => !isEnrolled(S, c));
  let next;
  if (active) {
    const done = lessonsDone(S, active), lesson = active.L[done];
    next = `<span class="pf-next-tag">Up next</span><div class="pf-next-ico" style="--c:${active.color}">${esc(lesson.i)}</div>
      <div><h3>${esc(lesson.n)}</h3><p>${esc(active.icon)} ${esc(active.name)} · lesson ${done + 1} of ${active.L.length}</p></div>
      <a class="btn yellow" href="${active.link}">Continue</a>`;
  } else if (toEnroll) {
    next = `<span class="pf-next-tag">New course</span><div class="pf-next-ico" style="--c:${toEnroll.color}">${esc(toEnroll.icon)}</div>
      <div><h3>${esc(toEnroll.name)}</h3><p>${toEnroll.L.length} lessons · free</p></div>
      <a class="btn pink" href="${toEnroll.link}">Enroll now</a>`;
  } else if (AVAILABLE.length) {
    next = `<span class="pf-next-tag">All done</span><div class="pf-next-ico" style="--c:#7fe3dc">🏆</div>
      <div><h3>Every lesson complete!</h3><p>Replay any lesson for +5 XP.</p></div>
      <a class="btn ghost" href="learn.html">Practise</a>`;
  } else next = `<div><h3>No courses are currently published.</h3><a href="programs.html">Browse programs</a></div>`;
  $("pfNext").innerHTML = next;

  // ---- Stats ----
  const stats = [
    ["⭐", S.xp, "Total XP", "#f9a912"],
    ["🔥", streak, "Day streak", "#ff9bb3"],
    ["🏆", best, "Best streak", "#b9a3ff"],
    ["✅", `${finishedLessons}<small>/${totalLessons}</small>`, "Lessons done", "#7fe3dc"]
  ];
  $("pfStats").innerHTML = stats.map(([i, v, l, c], n) =>
    `<div class="pf-stat" style="--c:${c};--d:${n * 80}ms"><span class="pf-stat-ico">${i}</span><b class="pf-stat-num" data-n="${typeof v === "number" ? v : ""}">${v}</b><span>${l}</span></div>`
  ).join("");
  document.querySelectorAll(".pf-stat-num[data-n]").forEach(countUp);

  // ---- Courses ----
  // Your enrolled courses, still-learning first. With none yet, suggest the first course.
  const enrolledCourses = COURSES.filter(c => isEnrolled(S, c));
  const myCourses = enrolledCourses.length
    ? [...enrolledCourses].sort((a, b) => courseComplete(S, a) - courseComplete(S, b))
    : AVAILABLE.slice(0, 1);
  $("pfCourses").innerHTML = myCourses.map(c => {
    const done = lessonsDone(S, c), total = courseLessonCount(c), pct = Math.round(done / total * 100);
    const R = 34, L = 2 * Math.PI * R;
    const stops = c.modules.map(({ name, start, end }, i) => {
      const st = end <= done ? "done" : start <= done ? "cur" : "lock";
      return `<li class="pf-stop ${st}" title="${esc(name)}"><span>${st === "done" ? "✓" : st === "lock" ? "🔒" : i + 1}</span><small>${esc(name)}</small></li>`;
    }).join("");
    const finished = done === total;
    const since = S.enrolled[c.key], enrolled = isEnrolled(S, c);
    const when = since ? " · Enrolled " + new Date(since + "T00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "";
    const label = !enrolled ? "Enroll now" : finished ? "Review course" : done ? "Continue" : "Start course";
    return `<article class="pf-course${enrolled ? "" : " not-enrolled"}" style="--c:${c.color}">
      <div class="pf-course-top">
        <svg class="pf-ring" viewBox="0 0 80 80" aria-label="${pct}% complete"><circle cx="40" cy="40" r="${R}" class="pf-ring-bg"/><circle cx="40" cy="40" r="${R}" class="pf-ring-fg" stroke-dasharray="${L}" stroke-dashoffset="${L}" data-to="${L * (1 - pct / 100)}"/><text x="40" y="46" text-anchor="middle">${pct}%</text></svg>
        <div><h3>${esc(c.icon)} ${esc(c.name)}</h3><p>${enrolled ? `${done} of ${total} lessons complete${when}` : "Not enrolled yet"}</p></div>
      </div>
      <ol class="pf-stops" aria-label="Module progress">${stops}</ol>
      ${finished ? `<a class="btn yellow" href="certificate.html#${c.slug}">🎓 View certificate</a>` : ""}
      ${c.archived ? `<span>${c.deleted ? "Deleted" : "Archived"}</span>` : `<a class="btn ${finished ? "ghost" : enrolled ? "yellow" : "pink"}" href="${c.link}">${label}</a>`}
    </article>`;
  }).join("");
  requestAnimationFrame(() => setTimeout(() => document.querySelectorAll(".pf-ring-fg").forEach(c => { c.style.strokeDashoffset = c.dataset.to; }), 60));

  // ---- Last 7 days: XP per day (one series, goal line at the daily goal) ----
  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now); d.setDate(now.getDate() - i);
    last7.push({ d, xp: S.days[keyOf(d)] || 0, today: i === 0 });
  }
  const top = Math.max(DAILY_GOAL * 1.5, ...last7.map(x => x.xp));
  const weekXp = last7.reduce((t, x) => t + x.xp, 0);
  $("pfWeekXp").textContent = `${weekXp} XP`;
  $("pfBars").style.setProperty("--g", DAILY_GOAL / top);
  $("pfBars").innerHTML = `<span class="pf-goal-line"><small>Goal ${DAILY_GOAL}</small></span>` + last7.map(({ d, xp, today }) => {
    const long = d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    return `<div class="pf-bar-col${today ? " today" : ""}" tabindex="0" data-tip="${long} · ${xp} XP" style="--h:${xp / top * 100}%">
      ${today ? `<b class="pf-bar-val">${xp}</b>` : ""}
      <i class="pf-bar${xp ? "" : " zero"}"></i>
      <small>${today ? "Today" : d.toLocaleDateString(undefined, { weekday: "short" })}</small>
    </div>`;
  }).join("");
  $("pfBarsTable").innerHTML = "<caption>XP per day, last 7 days</caption><tr><th>Day</th><th>XP</th></tr>" +
    last7.map(x => `<tr><td>${x.d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}</td><td>${x.xp}</td></tr>`).join("");

  // ---- Activity heatmap (last 20 weeks, Sunday-first columns) ----
  const WEEKS = 20;
  const start = new Date(now); start.setDate(now.getDate() - now.getDay() - (WEEKS - 1) * 7);
  const lvl = xp => !xp ? 0 : xp < 10 ? 1 : xp < 25 ? 2 : xp < 45 ? 3 : 4;
  let cells = "", activeDays = 0;
  for (let d = new Date(start); d <= now; d.setDate(d.getDate() + 1)) {
    const k = keyOf(d), xp = S.days[k] || 0;
    if (xp) activeDays++;
    const label = d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    cells += `<i class="l${lvl(xp)}${k === dayKey() ? " today" : ""}" title="${label}: ${xp ? xp + " XP" : "no lessons"}"></i>`;
  }
  $("pfHeat").innerHTML = cells;
  $("pfActiveDays").textContent = `${activeDays} active day${activeDays === 1 ? "" : "s"}`;

  // ---- Badges (earned first, then closest to earning) ----
  // Badges cover every course and world, not one subject.
  const isDone = c => courseComplete(S, c);
  const completedCount = COURSES.filter(isDone).length;
  const worlds = CATALOG.filter(w => COURSES.some(c => c.world === w.id));
  const worldsTried = worlds.filter(w => COURSES.some(c => c.world === w.id && lessonsDone(S, c) > 0)).length;
  const worldsDone = worlds.filter(w => COURSES.some(c => c.world === w.id && isDone(c))).length;
  const goalDays = Object.values(S.days).filter(xp => xp >= DAILY_GOAL).length;
  const activeDaysTotal = Object.values(S.days).filter(xp => xp > 0).length;
  const WORLD_BADGES = { technology: ["💻", "Tech Whiz"], "soft-skills": ["💬", "People Person"], "basic-skills": ["🧰", "Tool Master"], subjects: ["🔬", "Science Star"] };
  // [icon, name, how to earn, have, need, color, group]
  const list = [
    ["👋", "First Steps", "Finish your first lesson", finishedLessons, 1, "#f9a912", "Lessons"],
    ["🎯", "Getting Going", "Finish 10 lessons", finishedLessons, 10, "#ff9bb3", "Lessons"],
    ["📚", "Bookworm", "Finish 50 lessons", finishedLessons, 50, "#7fe3dc", "Lessons"],
    ["🤖", "Lesson Machine", "Finish 100 lessons", finishedLessons, 100, "#b9a3ff", "Lessons"],
    ["💯", "Flawless", "Finish a lesson with no mistakes", S.stats.perfect, 1, "#7fe3dc", "Skill"],
    ["🎯", "Sharpshooter", "Finish 10 lessons with no mistakes", S.stats.perfect, 10, "#ffd24d", "Skill"],
    ["🔁", "Comeback Kid", "Fix 10 mistakes on the retry", S.stats.fixed, 10, "#ff9bb3", "Skill"],
    ["🧭", "Explorer", "Enroll in 3 courses", enrolledCourses.length, 3, "#b9a3ff", "Courses"],
    ["🗂️", "Course Collector", "Enroll in 6 courses", enrolledCourses.length, 6, "#9fd8ff", "Courses"],
    ["🎓", "Graduate", "Complete your first course", completedCount, 1, "#f9a912", "Courses"],
    ["🏅", "Triple Crown", "Complete 3 courses", completedCount, 3, "#ffd24d", "Courses"],
    ["🧑‍🎓", "Scholar", "Complete 10 courses", completedCount, 10, "#7fe3dc", "Courses"],
    ...worlds.map(w => [...(WORLD_BADGES[w.id] || [w.icon, w.name + " Hero"]), `Complete a ${w.name} course`, COURSES.some(c => c.world === w.id && isDone(c)) ? 1 : 0, 1, w.color, "Worlds"]),
    ["🌍", "World Traveller", `Finish a lesson in all ${worlds.length} worlds`, worldsTried, worlds.length, "#9fd8ff", "Worlds"],
    ["🌈", "All-Rounder", `Complete a course in every world`, worldsDone, worlds.length, "#ff9bb3", "Worlds"],
    ["⭐", "XP Hunter", "Earn 250 XP", S.xp, 250, "#ffd24d", "XP"],
    ["💎", "XP Legend", "Earn 1,000 XP", S.xp, 1000, "#7fe3dc", "XP"],
    ["👑", "XP Royalty", "Earn 5,000 XP", S.xp, 5000, "#f9a912", "XP"],
    ["🔥", "On Fire", "Reach a 3-day streak", best, 3, "#ff9bb3", "Habits"],
    ["🗓️", "Week Warrior", "Reach a 7-day streak", best, 7, "#b9a3ff", "Habits"],
    ["🚀", "Unstoppable", "Reach a 30-day streak", best, 30, "#f9a912", "Habits"],
    ["✅", "Goal Getter", `Hit your daily goal on 7 days`, goalDays, 7, "#7fe3dc", "Habits"],
    ["📆", "Regular", "Learn on 30 different days", activeDaysTotal, 30, "#ffd24d", "Habits"],
    ["🔐", "Made It Official", "Sign in to your account", user ? 1 : 0, 1, "#9fd8ff", "Account"]
  ];
  const earned = list.filter(b => b[3] >= b[4]);
  const locked = list.filter(b => b[3] < b[4]).sort((a, b) => b[3] / b[4] - a[3] / a[4]);
  const closest = locked[0];
  $("pfBadgeCount").textContent = `${earned.length} of ${list.length} earned`;
  // Earned first, then the ones you're closest to.
  const shown = badgeFilter === "earned" ? earned : badgeFilter === "locked" ? locked : [...earned, ...locked];
  document.querySelectorAll("[data-badges]").forEach(b => {
    b.setAttribute("aria-pressed", b.dataset.badges === badgeFilter);
    b.querySelector("small").textContent = { all: list.length, earned: earned.length, locked: locked.length }[b.dataset.badges];
  });
  $("pfBadges").innerHTML = shown.map(b => {
    const [ico, name, desc, have, need, color, group] = b;
    const got = have >= need, pct = Math.min(100, Math.round(have / need * 100));
    return `<div class="pf-badge ${got ? "got" : "locked"}${b === closest ? " closest" : ""}" style="--c:${color}">
      ${b === closest ? '<span class="pf-badge-tag">Almost!</span>' : ""}
      <small class="pf-badge-group">${group}</small>
      <div class="pf-medal"><span>${ico}</span>${got ? "" : '<em aria-hidden="true">🔒</em>'}</div>
      <h3>${name}</h3><p>${desc}</p>
      ${got ? '<span class="pf-earned">Earned ✓</span>' : `<div class="pf-meter sm"><i style="width:${pct}%"></i></div><small>${Math.min(have, need).toLocaleString()} / ${need.toLocaleString()}</small>`}
    </div>`;
  }).join("") || `<p class="pf-badge-empty">${badgeFilter === "earned" ? "No badges yet. Finish a lesson to earn your first one! 👋" : "You’ve earned every badge. Legend! 🏆"}</p>`;
}

// Badge filter: all, earned or still locked.
let badgeFilter = "all";
document.addEventListener("click", e => {
  const b = e.target.closest("[data-badges]");
  if (b) { badgeFilter = b.dataset.badges; render(); }
});

// ---- Who you are ----
const PROVIDERS = { "google.com": "Google", "facebook.com": "Facebook", "github.com": "GitHub" };
// Sign-in provider logos (the same marks as the buttons on login.html), shown next to the account email.
const PROVIDER_ICONS = {
  "google.com": '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>',
  "facebook.com": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877f2" d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07"/></svg>',
  "github.com": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.1.9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3"/></svg>'
};
// Shown only when cloud save fails. Progress is still safe on this device.
const SYNC_HELP = {
  offline: "You’re offline. Your progress is safe on this device and will sync when you’re back online.",
  setup: "Cloud save isn’t switched on for this site yet. Your progress is safe on this device for now.",
  error: "We couldn’t reach your account just now. Your progress is safe on this device."
};

function renderUser() {
  const av = $("pfAvatar");
  const remembered = authReady ? null : window.SemicolonSession?.remembered();
  const about = readAbout();
  const name = about?.name || user?.displayName || user?.email || remembered?.name || "Learner";
  $("pfName").textContent = name;
  $("pfInitials").textContent = user || remembered ? name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase() : "🙂";

  const photos = [...new Set([
    user?.photoURL, ...(user?.providerData || []).map(p => p.photoURL), remembered?.photo, remembered?.fallbackPhoto
  ].filter(Boolean))];
  const photoKey = JSON.stringify(photos);
  if (av.dataset.photos !== photoKey) {
    av.dataset.photos = photoKey;
    av.querySelector("img")?.remove();
    const img = document.createElement("img");
    let attempt = 0;
    img.alt = "";
    img.referrerPolicy = "no-referrer";
    img.onerror = () => {
      if (++attempt < photos.length) img.src = photos[attempt];
      else img.remove();
    };
    if (photos.length) {
      img.src = photos[0];
      av.append(img);
    }
  }

  const tags = [];
  if (user) {
    // One tag for the account: the sign-in provider's logo, then the email (or the provider's name if there's no email).
    const id = user.providerData?.[0]?.providerId, p = PROVIDERS[id];
    const icon = PROVIDER_ICONS[id] || "✉️";
    const label = user.email ? esc(user.email) : p || "";
    if (label) tags.push(`<span class="pf-account" title="${p ? `Signed in with ${p}` : "Account email"}">${icon}<span class="sr-only">${p ? `Signed in with ${p}: ` : ""}</span>${label}</span>`);
    const since = user.metadata?.creationTime && new Date(user.metadata.creationTime);
    if (since) tags.push(`🗓️ Joined ${since.toLocaleDateString(undefined, { month: "short", year: "numeric" })}`);
  }
  $("pfTags").innerHTML = tags.map(t => t.startsWith('<span class="pf-account"') ? t : `<span>${t}</span>`).join("");
  renderAbout(about);

  let help = $("pfSyncHelp");
  if (user && sync === "error") {
    if (!help) {
      help = document.createElement("p");
      help.id = "pfSyncHelp";
      help.className = "pf-sync-help";
      $("pfTags").after(help);
    }
    help.innerHTML = `⚠️ ${SYNC_HELP[syncReason] || SYNC_HELP.error} <button type="button">Try again</button>`;
    help.querySelector("button").onclick = () => window.dispatchEvent(new Event("semicolon:retry-sync"));
  } else if (help) {
    help.remove();
  }
}

// ---- About you: the details given when the account was made, editable here ----
function renderAbout(a) {
  const box = $("pfAbout");
  if (!user && !a) { box.innerHTML = ""; return; }
  if (!a) {
    box.innerHTML = `<div class="pf-about-empty"><span>📝</span><p><b>Tell us a little about you</b>Your name for certificates, what you want to learn and a daily goal that suits you.</p><button type="button" class="btn yellow" data-about-edit>Add your details</button></div>`;
    return;
  }
  const role = ROLES.find(([, r]) => r === a.role);
  const goal = GOALS.find(([g]) => g === a.goal);
  const facts = [
    role && ["Role", `${role[0]} ${esc(role[1])}`],
    a.age && ["Age group", esc(a.age)],
    a.org && ["School / work", esc(a.org)],
    a.country && ["Country", `📍 ${esc(a.country)}`],
    goal && ["Daily goal", `🎯 ${goal[1]} · ${goal[0]} XP`]
  ].filter(Boolean);
  const likes = WORLDS.filter(([id]) => a.interests.includes(id));
  box.innerHTML = `<div class="pf-about-head"><h2>About you</h2><button type="button" class="pf-about-edit" data-about-edit>✏️ Edit details</button></div>
    <dl class="pf-about-facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
    ${likes.length ? `<div class="pf-about-likes"><small>Wants to learn</small>${likes.map(([, i, n]) => `<span>${i} ${n}</span>`).join("")}</div>` : ""}`;
}

const dlg = $("pfAboutDlg");
function openAbout() {
  const start = readAbout() || { name: user?.displayName || "" };
  aboutForm($("pfAboutForm"), start, {
    submitLabel: "Save details",
    onSubmit: async d => {
      if (user) {
        try { await saveAbout(user.uid, d); }
        catch { throw new Error("Couldn’t save to your account. Check your connection and try again."); }
      } else writeAboutLocal(d);
      dlg.close();
    }
  });
  dlg.showModal();
  dlg.querySelector("input[name=name]")?.focus();
}
document.addEventListener("click", e => { if (e.target.closest("[data-about-edit]")) openAbout(); });
$("pfAboutClose").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
window.addEventListener("semicolon:about", () => { renderUser(); render(); });
window.addEventListener("storage", e => { if (e.key === "semicolon-about") { renderUser(); render(); } });

// ---- Hearts: same as on the learn page, with a live countdown to the next one ----
function drawHearts() {
  const n = readHearts().n, wait = heartWait();
  $("pfHpCount").textContent = `${n}/${MAX_HEARTS}`;
  const row = heartRow(n);
  if ($("pfHpRow").dataset.n !== String(n)) { $("pfHpRow").dataset.n = n; $("pfHpRow").innerHTML = row; }
  $("pfHpNote").textContent = n >= MAX_HEARTS ? "Full ✓ Every wrong answer in a lesson costs one heart."
    : n ? `⏱️ +1 heart in ${clock(wait)} · one comes back every 5 minutes.`
    : `💔 Out of hearts. Next one in ${clock(wait)}.`;
  $("pfHearts").classList.toggle("empty", !n);
  $("pfHearts").classList.toggle("ticking", n < MAX_HEARTS);
}
drawHearts();
setInterval(drawHearts, 1000);
window.addEventListener("storage", e => { if (e.key === HEART_KEY) drawHearts(); });

render();
renderUser();

// Cloud save finished merging (or failed): redraw with the latest progress.
window.addEventListener("semicolon:synced", e => {
  sync = e.detail.status;
  syncReason = e.detail.reason || "";
  renderUser();
  if (sync === "synced") render();
});
window.addEventListener("storage", e => { if (e.key === PROGRESS_KEY) render(); });

import("../core/firebase.js").then(async ({ auth }) => {
  const { onAuthStateChanged, signOut } = await import("https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js");
  onAuthStateChanged(auth, u => { authReady = true; user = u; renderUser(); render(); });
  $("pfOut").addEventListener("click", () => signOut(auth));
}).catch(() => {});
