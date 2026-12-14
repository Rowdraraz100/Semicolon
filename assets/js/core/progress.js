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

export function cleanProgress(value) {
  const { xp, baseXp, done, streak, best, last, days, enrolled, completed, bonuses, stats } = value || {};
  const lessonCounts = countMap(done);
  const courseBonuses = dateMap(bonuses);
  const awards = awardsXP(lessonCounts, courseBonuses);
  // Older saves stored a single XP number that already included first-time lesson awards.
  const base = baseXp == null ? count(count(xp) - awards) : count(baseXp);
  return {
    xp: base + awards, baseXp: base, done: lessonCounts,
    streak: count(streak), best: count(best), last: validDay(last) ? last : "",
    days: countMap(days), enrolled: dateMap(enrolled), completed: dateMap(completed), bonuses: courseBonuses,
    // Lesson records for badges: perfect = lessons finished with no mistakes, fixed = mistakes answered right on the retry.
    stats: { perfect: 0, fixed: 0, ...countMap(stats) }
  };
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
    stats: combine(a.stats, b.stats, max)
  });
}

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

export const lessonsDone = (progress, course) => Math.min(progress.done[course.key] || 0, course.L.length);
export const courseComplete = (progress, course) => lessonsDone(progress, course) === course.L.length;
