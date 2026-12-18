export const PROGRESS_KEY = "coding-py";
export const OWNER_KEY = "coding-py-uid";
export const LESSON_XP = 20;
export const REPLAY_XP = 5;
export const COURSE_XP = 100;

export function localDay(date = new Date()) {
  const twoDigits = value => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
}

const count = value => Number.isFinite(+value) ? Math.max(0, Math.floor(+value)) : 0;
const validDay = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
const dateMap = values => Object.fromEntries(Object.entries(values || {}).filter(([, date]) => validDay(date)));
const countMap = values => Object.fromEntries(Object.entries(values || {}).map(([key, value]) => [key, count(value)]));
const awardsXP = (done, bonuses) => Object.values(done).reduce((sum, n) => sum + n * LESSON_XP, 0)
  + Object.keys(bonuses).length * COURSE_XP;

// ---- The Lab (lab.html): Bug Hunter, Reverse Learning, Daily Mystery, Bug Sprint ----
// Like lessons, Lab XP is never stored as a running total: it is the sum of the records below,
// so merging two devices can't count the same solve twice.
//   lab[caseId]    = { d: day first solved, x: XP awarded, h: hints used, a: submits to solve,
//                      s: seconds to solve, k: 1 if the bug was located first try, b: 1 if it was Bug of the Day }
//   labTries[id]   = { a: submits, f: failed submits, h: hints opened,      (solved or not)
//                      d: 1 once a diagnosis (buggy line) was submitted, k: 1 if it was right }
//   labDays[day]   = { s: submits, p: passing submits, h: hints opened }     (accuracy over time)
//   mystery[day]   = { x: XP, a: attempts, ok: 1 solved / 0 revealed, h: 1 hint used }
//   sprint[day]    = { b: best score that day, x: XP, n: runs }
export const LAB_MAX_XP = 120, MYSTERY_MAX_XP = 40, SPRINT_MAX_XP = 20;
const ID = /^[a-z0-9-]{1,40}$/;
const capped = (v, max) => Math.min(max, count(v));
const recordMap = (values, valid, clean) => Object.fromEntries(Object.entries(values && typeof values === "object" ? values : {})
  .filter(([k, v]) => valid(k) && v && typeof v === "object").map(([k, v]) => [k, clean(v)]));
const cleanLab = v => recordMap(v, k => ID.test(k), r => ({ d: validDay(r.d) ? r.d : "", x: capped(r.x, LAB_MAX_XP), h: capped(r.h, 9), a: capped(r.a, 9999), s: capped(r.s, 86400), k: r.k ? 1 : 0, b: r.b ? 1 : 0 }));
const cleanTries = v => recordMap(v, k => ID.test(k), r => ({ a: capped(r.a, 9999), f: capped(r.f, 9999), h: capped(r.h, 9), d: r.d ? 1 : 0, k: r.k ? 1 : 0 }));
const cleanLabDays = v => recordMap(v, validDay, r => ({ s: capped(r.s, 9999), p: capped(r.p, 9999), h: capped(r.h, 9999) }));
const cleanMystery = v => recordMap(v, validDay, r => ({ x: capped(r.x, MYSTERY_MAX_XP), a: capped(r.a, 9), ok: r.ok ? 1 : 0, h: r.h ? 1 : 0 }));
const cleanSprint = v => recordMap(v, validDay, r => ({ b: capped(r.b, 999), x: capped(r.x, SPRINT_MAX_XP), n: capped(r.n, 999) }));
const sumX = map => Object.values(map).reduce((sum, r) => sum + r.x, 0);
export const labXP = p => sumX(p.lab) + sumX(p.mystery) + sumX(p.sprint);

// ---- Review (spaced repetition) ----
//   review["course~lesson~step"] = { b: box 0-5, d: day it is due }   b = 9 (d = "-") means learned; kept so merges don't revive it
// A wrong answer puts the question in box 0, due tomorrow. Each right answer in a review moves it up one box,
// and the next review waits longer (REVIEW_GAPS days). After the last box it counts as learned.
export const REVIEW_GAPS = [1, 2, 4, 7, 14, 30], REVIEW_DONE = 9;
const REVIEW_ID = /^[a-z0-9-]{1,49}~\d{1,3}~\d{1,2}$/;
const cleanReview = v => recordMap(v, k => REVIEW_ID.test(k), r => {
  const b = Math.min(REVIEW_DONE, count(r.b));
  return { b, d: b !== REVIEW_DONE && validDay(r.d) ? r.d : "-" };
});
// The record that saw the most recent activity wins: a later due day, or "learned".
const laterReview = (x, y) => !x ? y : !y ? x : x.b === REVIEW_DONE ? x : y.b === REVIEW_DONE ? y : (y.d > x.d ? y : x);
export const reviewId = (course, lesson, step) => `${course}~${lesson}~${step}`;
export function dueReviews(progress, course, today = localDay()) {
  return Object.entries(progress.review || {})
    .filter(([id, r]) => id.startsWith(course + "~") && r.b !== REVIEW_DONE && validDay(r.d) && r.d <= today)
    .sort((a, b) => a[1].d.localeCompare(b[1].d))
    .map(([id]) => { const [, l, s] = id.split("~"); return { id, lesson: +l, step: +s }; });
}
export function scheduleReview(progress, id, right) {
  const old = progress.review[id];
  if (!right) { progress.review[id] = { b: 0, d: addDays(1) }; return; }
  if (!old || old.b === REVIEW_DONE) return;
  const b = old.b + 1;
  progress.review[id] = b >= REVIEW_GAPS.length ? { b: REVIEW_DONE, d: "-" } : { b, d: addDays(REVIEW_GAPS[b]) };
}
function addDays(n) { const d = new Date(); d.setDate(d.getDate() + n); return localDay(d); }

export function cleanProgress(value) {
  const { xp, baseXp, done, streak, best, last, days, enrolled, completed, bonuses, stats } = value || {};
  const lessonCounts = countMap(done);
  const courseBonuses = dateMap(bonuses);
  const lab = cleanLab(value?.lab), labTries = cleanTries(value?.labTries), labDays = cleanLabDays(value?.labDays);
  const mystery = cleanMystery(value?.mystery), sprint = cleanSprint(value?.sprint);
  const awards = awardsXP(lessonCounts, courseBonuses) + labXP({ lab, mystery, sprint });
  // Older saves stored a single XP number that already included first-time lesson awards.
  const base = baseXp == null ? count(count(xp) - awards) : count(baseXp);
  return {
    xp: base + awards, baseXp: base, done: lessonCounts,
    streak: count(streak), best: count(best), last: validDay(last) ? last : "",
    days: countMap(days), enrolled: dateMap(enrolled), completed: dateMap(completed), bonuses: courseBonuses,
    // Lesson records for badges: perfect = lessons finished with no mistakes, fixed = mistakes answered right on the retry.
    stats: { perfect: 0, fixed: 0, ...countMap(stats) },
    lab, labTries, labDays, mystery, sprint, review: cleanReview(value?.review)
  };
}

// Count XP earned today towards the streak, the daily goal and the activity chart
// (the same rule lessons use in assets/js/pages/learn.js).
export function recordActivity(progress, gain) {
  const today = localDay(), yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (progress.last !== today) {
    progress.streak = progress.last === localDay(yesterday) ? progress.streak + 1 : 1;
    progress.last = today;
  }
  progress.best = Math.max(progress.best || 0, progress.streak);
  progress.days[today] = (progress.days[today] || 0) + gain;
  return progress;
}

export function readProgress() {
  try { return cleanProgress(JSON.parse(localStorage.getItem(PROGRESS_KEY))); }
  catch { return cleanProgress(); }
}

export function writeProgress(progress) {
  const clean = cleanProgress(progress);
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(clean)); } catch {}
  return clean;
}

const combine = (a, b, choose) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return Object.fromEntries([...keys].map(key => [key, choose(a[key], b[key])]));
};
const max = (a, b) => Math.max(a || 0, b || 0);
const earliest = (a, b) => !b || (a && a < b) ? a : b;

export function mergeProgress(left, right) {
  const a = cleanProgress(left), b = cleanProgress(right);
  const newer = a.last >= b.last ? a : b;
  const streak = a.last === b.last ? Math.max(a.streak, b.streak) : newer.streak;
  return cleanProgress({
    baseXp: Math.max(a.baseXp, b.baseXp),
    done: combine(a.done, b.done, max),
    streak, best: Math.max(a.best, b.best, streak), last: newer.last,
    days: combine(a.days, b.days, max),
    enrolled: combine(a.enrolled, b.enrolled, earliest),
    completed: combine(a.completed, b.completed, earliest),
    bonuses: combine(a.bonuses, b.bonuses, earliest),
    stats: combine(a.stats, b.stats, max),
    // A case or mystery solved on two devices keeps its first solve; counters keep the larger value.
    lab: combine(a.lab, b.lab, firstSolve),
    labTries: combine(a.labTries, b.labTries, larger),
    labDays: combine(a.labDays, b.labDays, larger),
    mystery: combine(a.mystery, b.mystery, (x, y) => !x ? y : !y ? x : (y.x > x.x ? y : x)),
    sprint: combine(a.sprint, b.sprint, larger),
    review: combine(a.review, b.review, laterReview)
  });
}
const larger = (x, y) => !x ? y : !y ? x : Object.fromEntries(Object.keys({ ...x, ...y }).map(k => [k, Math.max(x[k] || 0, y[k] || 0)]));
const firstSolve = (x, y) => !x ? y : !y ? x : x.d !== y.d ? (earliest(x.d, y.d) === x.d ? x : y) : (y.x > x.x ? y : x);

// The original cloud writer dropped all non-Python lesson counts but retained their XP.
// When the same starter lessons survive locally, don't award that historical XP twice.
export function mergeCloudProgress(local, cloud) {
  if (!cloud || cloud.baseXp != null || !cloud.xp) return mergeProgress(local, cloud);
  const legacy = cleanProgress(cloud);
  const recovered = Object.entries(local.done).reduce((sum, [key, done]) => {
    if (key === "b" || key === "a") return sum;
    return sum + Math.max(0, Math.min(done, 5) - (legacy.done[key] || 0));
  }, 0);
  legacy.baseXp = Math.max(0, legacy.baseXp - recovered * LESSON_XP);
  return mergeProgress(local, legacy);
}

export const courseLessonCount = course => course.L?.length ?? course.count;
export const lessonsDone = (progress, course) => Math.min(progress.done[course.key] || 0, courseLessonCount(course));
export const courseComplete = (progress, course) => lessonsDone(progress, course) === courseLessonCount(course);
