// The Lab's progress: reading and saving it, XP rules, daily picks and the learner's stats.
// Everything is stored in the shared progress object (assets/js/core/progress.js), which
// assets/js/core/sync.js saves to the learner's account.
import { readProgress, writeProgress, recordActivity, localDay } from "../../core/progress.js";
import { LEVELS } from "../../data/lab/bug-cases.js";
import { CASES, REVERSE, MYSTERY_POOLS } from "./content.js";

export const today = () => localDay();
// Whole days since 1 Jan 1970 for a local YYYY-MM-DD date: the same number on every device that day.
const dayNumber = day => Math.round(Date.parse(day + "T00:00:00Z") / 864e5);
const addDays = (day, n) => new Date(Date.parse(day + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);

export function progress() { return readProgress(); }

// Re-read before changing, so another tab's progress is never overwritten, then save and tell sync.js.
export function update(change) {
  const p = readProgress();
  const gain = change(p) || 0;
  if (gain > 0) recordActivity(p, gain);
  const saved = writeProgress(p);
  window.dispatchEvent(new CustomEvent("semicolon:progress", { detail: saved }));
  return saved;
}

// Every submit and hint is counted, solved or not: that's what accuracy and (later) skill-gap
// detection are measured from.
export function countTry(id, { submit = false, pass = false, hint = 0, diagnosis = null } = {}) {
  return update(p => {
    const t = p.labTries[id] || (p.labTries[id] = { a: 0, f: 0, h: 0, d: 0, k: 0 });
    const d = p.labDays[today()] || (p.labDays[today()] = { s: 0, p: 0, h: 0 });
    if (submit) { t.a++; d.s++; if (pass) d.p++; else t.f++; }
    if (hint > t.h) { d.h += hint - t.h; t.h = hint; }
    if (diagnosis !== null && !t.d) { t.d = 1; t.k = diagnosis ? 1 : 0; }
  });
}

// ---------- XP rules ----------
export const HINT_PENALTY = 0.2, MIN_SHARE = 0.4;
export const CLEAN_BONUS = 10, LOCATE_BONUS = 5, DAILY_BONUS = 15;
export const levelOf = id => LEVELS.find(l => l.id === id) || LEVELS[0];
const REVERSE_XP = { easy: 15, medium: 25, hard: 35, expert: 45 };

export function caseReward(c, { hints, located, daily }) {
  const base = Math.round(levelOf(c.level).xp * Math.max(MIN_SHARE, 1 - HINT_PENALTY * hints));
  const parts = [[`${levelOf(c.level).name} case${hints ? ` (${hints} hint${hints > 1 ? "s" : ""} used)` : ""}`, base]];
  if (!hints) parts.push(["Clean fix: no hints", CLEAN_BONUS]);
  if (located) parts.push(["Sharp eye: found the bug line first try", LOCATE_BONUS]);
  if (daily) parts.push(["Bug of the Day", DAILY_BONUS]);
  return { parts, total: parts.reduce((s, [, x]) => s + x, 0) };
}

export function reverseReward(r, { hints }) {
  const base = Math.round(REVERSE_XP[r.level] * Math.max(MIN_SHARE, 1 - HINT_PENALTY * hints));
  const parts = [[`${levelOf(r.level).name} challenge${hints ? ` (${hints} hint${hints > 1 ? "s" : ""} used)` : ""}`, base]];
  if (!hints) parts.push(["No hints", 5]);
  return { parts, total: parts.reduce((s, [, x]) => s + x, 0) };
}

export const MYSTERY_XP = [30, 20, 10], MYSTERY_TRIES = 3, MYSTERY_HINT_COST = 10;
export const mysteryReward = (attempt, hint) => Math.max(5, MYSTERY_XP[attempt - 1] - (hint ? MYSTERY_HINT_COST : 0));

export const SPRINT_SECONDS = 90, SPRINT_PENALTY = 5;
export const sprintXP = score => Math.min(20, score * 2);

// Record a first solve. Returns the XP gained (0 on a replay, which is still practice).
export function recordSolve(id, record) {
  let gained = 0;
  update(p => {
    if (p.lab[id]) return 0;
    p.lab[id] = { d: today(), ...record };
    gained = record.x;
    return gained;
  });
  return gained;
}

// ---------- Daily picks ----------
// Keep a daily case already solved today. Otherwise rotate through short starter cases first.
export function bugOfTheDay(p = readProgress()) {
  const day = today();
  const solvedToday = CASES.find(c => p.lab[c.id]?.b && p.lab[c.id].d === day);
  if (solvedToday) return solvedToday;
  const easy = CASES.filter(c => c.level === "easy");
  for (const pool of [easy.filter(c => c.starter), easy.filter(c => !c.starter)]) {
    const start = dayNumber(day) % pool.length;
    const next = [...pool.slice(start), ...pool.slice(0, start)].find(c => !p.lab[c.id]);
    if (next) return next;
  }
  return null;
}

const STARTER_MYSTERY_DAY = "2026-12-15";
export function mysteryFor(day) {
  const scheduled = MYSTERY_POOLS.scheduled.get(day);
  if (scheduled) return scheduled;
  const useStarter = day >= STARTER_MYSTERY_DAY;
  const pool = useStarter ? MYSTERY_POOLS.starter : MYSTERY_POOLS.classic;
  const offset = dayNumber(day) - (useStarter ? dayNumber(STARTER_MYSTERY_DAY) : 0);
  return pool[((offset % pool.length) + pool.length) % pool.length];
}

export function mysteryStreak(p = readProgress()) {
  let day = p.mystery[today()]?.ok ? today() : addDays(today(), -1), n = 0;
  while (p.mystery[day]?.ok) { n++; day = addDays(day, -1); }
  return n;
}

export function msToTomorrow() {
  const now = new Date(), next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return next - now;
}

// ---------- Stats (all computed from what the learner actually did) ----------
export function stats(p = readProgress()) {
  const isCase = id => id.startsWith("bh-"), isRev = id => id.startsWith("rv-");
  const solvedCases = CASES.filter(c => p.lab[c.id]);
  const tries = Object.entries(p.labTries);
  const submits = tries.reduce((s, [, t]) => s + t.a, 0);
  const passes = tries.reduce((s, [, t]) => s + t.a - t.f, 0);
  const diagnosed = tries.filter(([id, t]) => isCase(id) && t.d);
  const times = solvedCases.map(c => p.lab[c.id].s).filter(Boolean);
  const byLevel = LEVELS.map(l => ({ ...l, total: CASES.filter(c => c.level === l.id).length, solved: solvedCases.filter(c => c.level === l.id).length }));
  const sprintBest = Math.max(0, ...Object.values(p.sprint).map(r => r.b));
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const day = addDays(today(), i - 13), d = p.labDays[day];
    return { day, submits: d?.s || 0, passes: d?.p || 0 };
  });
  return {
    casesSolved: solvedCases.length, casesTotal: CASES.length,
    reverseSolved: REVERSE.filter(r => p.lab[r.id]).length, reverseTotal: REVERSE.length,
    submits, accuracy: submits ? passes / submits : null,
    cleanFixes: solvedCases.filter(c => p.lab[c.id].h === 0).length,
    diagnosed: diagnosed.length, diagnosedRight: diagnosed.filter(([, t]) => t.k).length,
    avgSeconds: times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : null,
    byLevel, sprintBest, mysteryStreak: mysteryStreak(p),
    mysteriesSolved: Object.values(p.mystery).filter(m => m.ok).length,
    labXp: Object.entries(p.lab).reduce((s, [, r]) => s + r.x, 0) + Object.values(p.mystery).reduce((s, r) => s + r.x, 0) + Object.values(p.sprint).reduce((s, r) => s + r.x, 0),
    last14, isRev
  };
}
