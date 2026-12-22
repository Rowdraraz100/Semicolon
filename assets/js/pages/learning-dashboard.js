import { bitAvatar } from "../core/bit-avatar.js";
import { listContentProgress } from "../core/content-progress.js";
import { readProgress, localDay, lessonsDone, courseLessonCount, dueReviews } from "../core/progress.js";
import { dailyGoal, readAbout } from "../core/about.js";
import { siteDatabase, readSiteData, withSiteFallback } from "../core/site-data.js";
import { onAccessChanged } from "../core/access.js";
import { listCourses, readCourses, escapeMarkup as esc } from "../data/site-courses.js";

const host = document.getElementById("learningDashboard");
const worlds = CATALOG.filter(world => world.id !== "book-club");
let courses = listCourses(), content = {}, issued = {};
let stopIssued, stopVerified, stopPlay, accountUID, verifiedXP = 0, playProgress = {};
let selectedWorld = "";
const meter = (n, total) => '<progress class="upgrade-meter" value="' + Math.min(n, total) + '" max="' + Math.max(total, 1) + '"></progress>';
const day = offset => { const date = new Date(); date.setDate(date.getDate() + offset); return localDay(date); };
const rank = xp => xp >= 5000 ? "Diamond" : xp >= 2000 ? "Gold" : xp >= 600 ? "Silver" : "Bronze";
function draw() {
  const p = readProgress();
  const available = courses.filter(c => !c.archived);
  const interest = readAbout()?.interests?.find(id => worlds.some(w => w.id === id));
  const world = selectedWorld || interest || "technology";
  const roadmap = available.filter(c => c.world === world).sort((a, b) => {
    const level = c => /^beginner/i.test(c.level) ? 0 : /^intermediate/i.test(c.level) ? 1 : 2;
    return level(a) - level(b);
  });
  const remaining = roadmap.filter(c => lessonsDone(p, c) < courseLessonCount(c));
  const preferred = remaining.find(c => p.enrolled[c.key] || p.done[c.key]) || remaining[0];
  const reviews = available.map(c => ({ course: c, count: dueReviews(p, c.key).length })).filter(item => item.count);
  const reviewTopics = reviews.flatMap(({ course, count }) => {
    const due = dueReviews(p, course.key).slice(0, 3).map(item => course.L?.[item.lesson]?.n || "Lesson " + (item.lesson + 1));
    return [{ course, count, due }];
  });
  const masteryTopics = Object.entries(playProgress.adaptive || {}).map(([key, value]) => ({ key, value }))
    .filter(({ value }) => Number.isFinite(Number(value?.last))).sort((a, b) => Number(a.value.last) - Number(b.value.last));
  const masteryNames = { technology: "Technology", math: "Math", science: "Science", "basic-skills": "Basic skills", "soft-skills": "Soft skills" };
  const offset = (new Date().getDay() + 6) % 7;
  const monday = day(-offset);
  const weekDays = Array.from({ length: offset + 1 }, (_, i) => day(-i));
  const weekXP = weekDays.reduce((sum, d) => sum + (p.days[d] || 0), 0);
  const activeDays = weekDays.filter(d => p.days[d] > 0).length;
  const solved = Object.values(p.lab).filter(record => record.d >= monday && record.d <= day(0)).length;
  const mission = (name, n, total) => '<li><div class="upgrade-flex"><b>' + name + '</b><span>' + Math.min(n, total) + '/' + total + (n >= total ? ' ✓' : '') + '</span></div>' + meter(n, total) + '</li>';
  const custom = Object.entries(listContentProgress()).flatMap(([id, state]) => {
    let meta;
    try { meta = JSON.parse(content[id]?.meta || "null"); } catch {}
    if (!meta || meta.status !== "published") return [];
    const done = Object.values(state.lessons).filter(record => record.done).length;
    const projects = Object.values(state.projects || {}).filter(project => project.completed === true).length;
    return [{ id, meta, done, projects }];
  });
  const links = '<div class="upgrade-flex"><a class="btn yellow" href="play.html">Adventure Hub</a><a class="btn ghost" href="study.html#notes">Notes &amp; bookmarks</a><a class="btn ghost" href="study.html#flashcards">Flashcards</a><a class="btn ghost" href="study.html#notifications">Notifications</a><a class="btn ghost" href="study.html#portfolio">Portfolio</a><a class="btn ghost" href="study.html#cohort">Study group</a><a class="btn ghost" href="study.html#career">Career prep</a><a class="btn ghost" href="assessment.html">Final assessments</a><a class="btn yellow" href="studio.html#tutor">Ask Bit</a><a class="btn ghost" href="studio.html#playground">Code playground</a><a class="btn ghost" href="studio.html#community">Community</a></div>';
  host.innerHTML = '<div class="upgrade-grid"><article class="upgrade-card"><h3>🗺️ Smart roadmap</h3><label class="upgrade-field">Learning goal<select id="roadmapWorld">' +
    worlds.map(w => '<option value="' + w.id + '"' + (world === w.id ? ' selected' : '') + '>' + esc(w.name) + '</option>').join("") +
    '</select></label><p>' + (preferred ? 'Resume: ' + esc(preferred.name) + (preferred.L?.[lessonsDone(p, preferred)]?.n ? ' · ' + esc(preferred.L[lessonsDone(p, preferred)].n) : '') + ' · about ' + Math.max(1, Math.ceil((courseLessonCount(preferred) - lessonsDone(p, preferred)) * 20 / dailyGoal())) + ' study days left at your goal.' : 'You have completed this roadmap!') + '</p><ol class="upgrade-list">' +
    roadmap.map(c => '<li><a href="' + esc(c.link) + '">' + esc(c.icon + ' ' + c.name) + '</a><small> · ' + lessonsDone(p, c) + '/' + courseLessonCount(c) + '</small>' + meter(lessonsDone(p, c), courseLessonCount(c)) + '</li>').join("") +
    '</ol>' + (preferred ? '<a class="btn yellow" href="' + esc(preferred.link) + '">Continue roadmap</a>' : '') + '</article>' +
    '<article class="upgrade-card"><h3>🏆 Weekly missions</h3><p>' + rank(p.xp) + ' rank · ' + p.xp + ' practice XP</p><ul class="upgrade-list">' +
    mission("Earn XP", weekXP, dailyGoal() * 5) + mission("Study on different days", activeDays, 3) + mission("Solve Lab challenges", solved, 3) +
    '</ul><p>Missions reset every Monday.</p><a class="btn ghost" href="lab.html">Practise in the Lab</a></article>' +
    '<article class="upgrade-card"><h3>📚 Books & custom courses</h3>' + (custom.length ? '<ul class="upgrade-list">' +
    custom.map(({ id, meta, done, projects }) => '<li><a href="content-viewer.html#' + encodeURIComponent(id) + '">' + esc(meta.title) + '</a><small> · ' + Math.min(done, meta.lessonCount) + '/' + meta.lessonCount + ' lessons · ' + projects + ' projects completed</small>' + meter(done, meta.lessonCount) + '</li>').join("") +
    '</ul>' : '<p>Your started books and custom courses will appear here.</p>') + '<a class="btn ghost" href="programs.html#book-club">Explore the Book Club</a></article>' +
    '<article class="upgrade-card"><h3>🎓 Verified certificates</h3><p><b>' + verifiedXP + ' verified XP</b> · Server-checked lessons and assessments.</p>' + (Object.values(issued).length ? '<ul class="upgrade-list">' + Object.values(issued).map(record => '<li><a href="verify-certificate.html#' + encodeURIComponent(record.id) + '">' + esc(record.title) + '</a><small> · ' + esc(record.completed) + '</small></li>').join('') + '</ul>' : '<p>Verified completion certificates will appear here when you issue them.</p>') + '<a href="verify-certificate.html">Verify a certificate</a></article>' +
    '<article class="upgrade-card"><h3>🧭 Skill mastery roadmap</h3>' + (masteryTopics.length ? '<p>Mastery means two consecutive topic challenges at 85% or higher.</p><ul class="upgrade-list">' + masteryTopics.map(({ key, value }) => '<li><b>' + esc(masteryNames[key] || key) + '</b><small> · latest ' + Number(value.last) + '% · best ' + Number(value.best || value.last) + '% · ' + (value.mastered ? 'Mastered' : Number(value.last) < 70 ? 'Focus next' : 'Building mastery') + '</small>' + meter(value.last, 100) + '<a class="btn ghost" href="play.html?topic=' + encodeURIComponent(masteryNames[key] || key) + '#adaptive">Practise this skill</a></li>').join('') + '</ul>' : '<p>Your topic mastery appears after an adaptive practice challenge.</p>') + '<a href="play.html#adaptive">Start adaptive practice</a></article>' +
    '<article class="upgrade-card adventure-dashboard-card"><div class="adventure-profile-bit">' + bitAvatar(playProgress.wardrobe) + '</div><h3>🎮 Adventure Hub</h3><p>🪙 ' + (playProgress.coins || 0) + ' coins · Explore games, labs, daily quests and multiplayer.</p><a class="btn yellow" href="play.html">Play & explore</a><a class="btn ghost" href="play.html#wardrobe">Customize Bit</a></article>' +
    '<article class="upgrade-card"><h3>🧠 Focus areas</h3>' + (reviewTopics.length ? '<p>These topics are due for another look based on your practice answers.</p><ul class="upgrade-list">' + reviewTopics.map(({ course, count, due }) => '<li><a href="' + esc(course.link) + '">' + esc(course.name) + '</a><small> · ' + count + ' review' + (count === 1 ? '' : 's') + ' due · ' + due.map(esc).join(', ') + '</small></li>').join("") + '</ul>' : '<p>No review questions due. Your weekly progress and next lesson are above.</p>') + '<h3>Learning tools</h3>' + links + '</article></div>';
  host.querySelector("#roadmapWorld").onchange = event => { selectedWorld = event.target.value; draw(); host.querySelector("#roadmapWorld").focus(); };
}
draw();
Promise.all([withSiteFallback(readCourses(), null), withSiteFallback(readSiteData("learningContentIndex"), {})]).then(([records, index]) => { courses = listCourses(records); content = index || {}; draw(); });
for (const event of ["semicolon:synced", "semicolon:content-progress", "semicolon:about", "storage"]) window.addEventListener(event, draw);

onAccessChanged(async ({ status, user }) => {
  stopIssued?.(); stopVerified?.(); stopPlay?.(); stopIssued = stopVerified = stopPlay = null; issued = {}; verifiedXP = 0; playProgress = {};
  accountUID = status === "user" ? user.uid : null; draw();
  if (!accountUID) return;
  const uid = accountUID;
  try {
    const sdk = await siteDatabase();
    if (uid !== accountUID) return;
    stopIssued = sdk.onValue(sdk.ref(sdk.db, "users/" + uid + "/issuedCertificates"), snap => { issued = snap.val() || {}; draw(); }, () => {});
    stopVerified = sdk.onValue(sdk.ref(sdk.db, "users/" + uid + "/verifiedProgress"), snap => { verifiedXP = snap.val()?.xp || 0; draw(); }, () => {});
    stopPlay = sdk.onValue(sdk.ref(sdk.db, "users/" + uid + "/playProgress"), snap => { playProgress = snap.val() || {}; draw(); }, () => {});
  } catch {}
});
