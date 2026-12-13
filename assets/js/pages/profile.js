// Profile page (members only): who you are, today's goal and streak, what's next, stats,
// course progress, badges and activity charts.
// Progress comes from localStorage ("coding-py"), which assets/js/core/sync.js keeps in step with
// the signed-in account in the Firebase Realtime Database. Identity comes from Firebase Auth.
// Firebase is loaded after the progress is drawn, so the page still works if the CDN is slow.

import { PROGRESS_KEY, readProgress, lessonsDone } from "../core/progress.js";

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const keyOf = d => d.toLocaleDateString("en-CA");
const dayKey = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return keyOf(d); };

const COURSES = window.LESSONS.map(c => ({
  ...c,
  modules: c.modules || [{ name: "Essentials", start: 0, end: c.L.length }],
  color: c.color || CATALOG.find(world => world.id === c.world).color,
  link: `learn.html#${c.slug}`
}));
const totalLessons = COURSES.reduce((n, c) => n + c.L.length, 0);
const XP_PER_LEVEL = 50;
const DAILY_GOAL = 20; // one new lesson
const LEVEL_NAMES = ["Curious Beginner", "Skill Explorer", "Quick Learner", "Problem Solver", "Knowledge Builder", "Lifelong Learner"];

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

function render() {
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
    : `${DAILY_GOAL - todayXp} XP to go. One new lesson does it.`;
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
  const active = COURSES.find(c => isEnrolled(S, c) && lessonsDone(S, c) < c.L.length);
  const toEnroll = COURSES.find(c => !isEnrolled(S, c));
  let next;
  if (active) {
    const done = lessonsDone(S, active), lesson = active.L[done];
    next = `<span class="pf-next-tag">Up next</span><div class="pf-next-ico" style="--c:${active.color}">${lesson.i}</div>
      <div><h3>${esc(lesson.n)}</h3><p>${active.icon} ${esc(active.name)} · lesson ${done + 1} of ${active.L.length}</p></div>
      <a class="btn yellow" href="${active.link}">Continue</a>`;
  } else if (toEnroll) {
    next = `<span class="pf-next-tag">New course</span><div class="pf-next-ico" style="--c:${toEnroll.color}">${toEnroll.icon}</div>
      <div><h3>${esc(toEnroll.name)}</h3><p>${toEnroll.L.length} lessons · free</p></div>
      <a class="btn pink" href="${toEnroll.link}">Enroll now</a>`;
  } else {
    next = `<span class="pf-next-tag">All done</span><div class="pf-next-ico" style="--c:#7fe3dc">🏆</div>
      <div><h3>Every lesson complete!</h3><p>Replay any lesson for +5 XP.</p></div>
      <a class="btn ghost" href="learn.html">Practise</a>`;
  }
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
  const myCourses = COURSES.filter(c => isEnrolled(S, c));
  $("pfCourses").innerHTML = (myCourses.length ? myCourses : COURSES.slice(0, 2)).map(c => {
    const done = lessonsDone(S, c), pct = Math.round(done / c.L.length * 100);
    const R = 34, L = 2 * Math.PI * R;
    const stops = c.modules.map(({ name, start, end }, i) => {
      const st = end <= done ? "done" : start <= done ? "cur" : "lock";
      return `<li class="pf-stop ${st}" title="${esc(name)}"><span>${st === "done" ? "✓" : st === "lock" ? "🔒" : i + 1}</span><small>${esc(name)}</small></li>`;
    }).join("");
    const finished = done === c.L.length;
    const since = S.enrolled[c.key], enrolled = isEnrolled(S, c);
    const when = since ? " · Enrolled " + new Date(since + "T00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "";
    const label = !enrolled ? "Enroll now" : finished ? "Review course" : done ? "Continue" : "Start course";
    return `<article class="pf-course${enrolled ? "" : " not-enrolled"}" style="--c:${c.color}">
      <div class="pf-course-top">
        <svg class="pf-ring" viewBox="0 0 80 80" aria-label="${pct}% complete"><circle cx="40" cy="40" r="${R}" class="pf-ring-bg"/><circle cx="40" cy="40" r="${R}" class="pf-ring-fg" stroke-dasharray="${L}" stroke-dashoffset="${L}" data-to="${L * (1 - pct / 100)}"/><text x="40" y="46" text-anchor="middle">${pct}%</text></svg>
        <div><h3>${c.icon} ${esc(c.name)}</h3><p>${enrolled ? `${done} of ${c.L.length} lessons complete${when}` : "Not enrolled yet"}</p></div>
      </div>
      <ol class="pf-stops" aria-label="Module progress">${stops}</ol>
      ${finished ? `<a class="btn yellow" href="certificate.html#${c.slug}">🎓 View certificate</a>` : ""}
      <a class="btn ${finished ? "ghost" : enrolled ? "yellow" : "pink"}" href="${c.link}">${label}</a>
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
  const list = [
    ["👋", "First Steps", "Finish your first lesson", finishedLessons, 1, "#f9a912"],
    ["🎯", "Halfway There", "Finish 5 lessons", finishedLessons, 5, "#ff9bb3"],
    ["🐍", "Python Rookie", "Finish the Python Beginner starter lessons", S.done.b || 0, 5, "#7fe3dc"],
    ["⚙️", "Python Pro", "Finish the Python Advanced starter lessons", S.done.a || 0, 5, "#b9a3ff"],
    ["🏆", "Completionist", "Finish every lesson", finishedLessons, totalLessons, "#f9a912"],
    ["⭐", "XP Hunter", "Earn 100 XP", S.xp, 100, "#ffd24d"],
    ["💎", "XP Legend", "Earn 250 XP", S.xp, 250, "#7fe3dc"],
    ["🔥", "On Fire", "Reach a 3-day streak", best, 3, "#ff9bb3"],
    ["🗓️", "Week Warrior", "Reach a 7-day streak", best, 7, "#b9a3ff"],
    ["🔐", "Made It Official", "Sign in to your account", user ? 1 : 0, 1, "#9fd8ff"]
  ];
  const earned = list.filter(b => b[3] >= b[4]).length;
  const closest = list.filter(b => b[3] < b[4]).sort((a, b) => b[3] / b[4] - a[3] / a[4])[0];
  $("pfBadgeCount").textContent = `${earned} of ${list.length} earned`;
  $("pfBadges").innerHTML = list.map(b => {
    const [ico, name, desc, have, need, color] = b;
    const got = have >= need, pct = Math.min(100, Math.round(have / need * 100));
    return `<div class="pf-badge ${got ? "got" : "locked"}${b === closest ? " closest" : ""}" style="--c:${color}">
      ${b === closest ? '<span class="pf-badge-tag">Almost!</span>' : ""}
      <div class="pf-medal"><span>${ico}</span>${got ? "" : '<em aria-hidden="true">🔒</em>'}</div>
      <h3>${name}</h3><p>${desc}</p>
      ${got ? '<span class="pf-earned">Earned ✓</span>' : `<div class="pf-meter sm"><i style="width:${pct}%"></i></div><small>${Math.min(have, need)} / ${need}</small>`}
    </div>`;
  }).join("");
}

// ---- Who you are ----
const PROVIDERS = { "google.com": "Google", "facebook.com": "Facebook", "github.com": "GitHub" };
// Shown only when cloud save fails. Progress is still safe on this device.
const SYNC_HELP = {
  offline: "You’re offline. Your progress is safe on this device and will sync when you’re back online.",
  setup: "Cloud save isn’t switched on for this site yet. Your progress is safe on this device for now.",
  error: "We couldn’t reach your account just now. Your progress is safe on this device."
};

function renderUser() {
  const av = $("pfAvatar");
  const remembered = authReady ? null : window.SemicolonSession?.remembered();
  const name = user?.displayName || user?.email || remembered?.name || "Learner";
  $("pfName").textContent = name;
  $("pfInitials").textContent = user || remembered ? name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase() : "🙂";

  const photos = [...new Set([user?.photoURL, ...(user?.providerData || []).map(p => p.photoURL), remembered?.photo].filter(Boolean))];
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
    const p = PROVIDERS[user.providerData?.[0]?.providerId];
    if (p) tags.push(`🔗 ${p}`);
    if (user.email) tags.push(`✉️ ${esc(user.email)}`);
    const since = user.metadata?.creationTime && new Date(user.metadata.creationTime);
    if (since) tags.push(`🗓️ Joined ${since.toLocaleDateString(undefined, { month: "short", year: "numeric" })}`);
  }
  $("pfTags").innerHTML = tags.map(t => `<span>${t}</span>`).join("");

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
