import { randomUUID, randomInt } from "node:crypto";
import { readFileSync } from "node:fs";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { getDatabase } from "firebase-admin/database";
import { cleanProgress, mergeCloudProgress } from "./shared-progress.js";
import { dayIn } from "./dates.js";
import { gameExamQuestions } from "./game-rules.js";

const bank = JSON.parse(readFileSync(new URL("./course-questions.json", import.meta.url), "utf8"));
const bundledLab = JSON.parse(readFileSync(new URL("./lab-rewards.json", import.meta.url), "utf8"));
const db = () => getDatabase();
const REGION = "us-central1";
const keyOk = key => typeof key === "string" && /^[a-z0-9-]{1,80}$/.test(key);
const object = value => value && typeof value === "object" && !Array.isArray(value) ? value : {};
const number = (n, max) => Math.min(max, Math.max(0, Math.floor(Number(n) || 0)));
const read = (path) => db().ref(path).get().then(snap => snap.val());
const list = value => Array.isArray(value) ? value.filter(Boolean) : Object.values(object(value));
const learner = async request => {
  const uid = request.auth?.uid;
  if (!uid || request.auth.token.firebase?.sign_in_provider === "anonymous") throw new HttpsError("unauthenticated", "Sign in first.");
  const role = await read("users/" + uid + "/role");
  if (role !== "user") throw new HttpsError("permission-denied", "Learner access required.");
  return uid;
};

function courseQuestions(key, records) {
  const base = Object.hasOwn(bank, key) ? bank[key] : null;
  const record = records?.[key];
  if (record?.deleted) return { title: record.name, deleted: true, count: record.count, lessons: [] };
  if (base) {
    const lessons = base.lessons.map((original, index) => {
      const edited = list(record?.edits?.lessons?.[index]?.s).filter(step => step.t !== "teach");
      return edited.length === original.length && edited.every((step, i) => step.t === original[i].t) ? edited : original;
    });
    return { title: record?.name || base.title, lessons, count: lessons.length, revision: record?.revision || 0, archived: record?.archived === true };
  }
  if (!record?.curriculum) return null;
  const lessons = list(record.curriculum).flatMap(module => list(module.lessons).map(lesson => [{
    t: "mc", q: lesson.question, o: [lesson.answer, lesson.wrongOne, lesson.wrongTwo], a: 0
  }]));
  return { title: record.name, lessons, count: lessons.length, revision: record.revision || 0, archived: record.archived === true };
}

function contentQuestions(item) {
  const modules = list(item?.nodes).filter(module => module.status !== "unpublished");
  const lessons = modules.flatMap(module => list(module.lessons).filter(lesson => lesson.status !== "unpublished"));
  const checks = lessons.flatMap(lesson => [
    ...(Array.isArray(lesson.quizzes) ? lesson.quizzes : Array.isArray(lesson.quiz) ? lesson.quiz : lesson.quiz ? [lesson.quiz] : []).map((quiz, i) => ({ ...quiz, key: lesson.id + "-quiz-" + i })),
    ...list(lesson.blocks).filter(block => block.type === "quiz" || block.type === "game").map(block => ({ ...block, key: lesson.id + "-" + (block.id || "block-quiz") }))
  ]);
  return { modules, lessons, checks };
}

function correct(q, answer) {
  if (q.t === "mc") return Number.isInteger(answer) && answer === q.a;
  if (q.t === "ord") return Array.isArray(answer) && answer.every(v => typeof v === "string") &&
    (Array.isArray(q.a) ? JSON.stringify(answer) === JSON.stringify(q.a) : answer.join("") === q.a);
  return q.t === "type" && typeof answer === "string" && (Array.isArray(q.accepted) ? q.accepted.some(value => String(value).trim().toLocaleLowerCase() === answer.trim().toLocaleLowerCase()) : answer.trim() === q.a);
}

// Practice history is kept for offline learning, but all new cloud writes pass
// through bounded server-side normalization. Competitive XP is a separate
// server-graded ledger, never derived from these self-reported practice totals.
export const syncLearningProgress = onCall({ region: REGION }, async request => {
  const uid = await learner(request), incoming = request.data?.progress;
  if (!incoming || JSON.stringify(incoming).length > 1500000) throw new HttpsError("invalid-argument", "Invalid progress.");
  const [records, labRecords] = await Promise.all([read("siteContent/courses"), read("labActivities")]);
  const p = cleanProgress(incoming);
  const known = new Set([...Object.keys(bank), ...Object.keys(object(records))]);
  for (const key of Object.keys(p.done)) {
    const course = known.has(key) ? courseQuestions(key, records) : null;
    if (!course) delete p.done[key]; else p.done[key] = number(p.done[key], course.count);
  }
  for (const field of ["enrolled", "completed", "bonuses"]) {
    for (const key of Object.keys(p[field])) {
      const course = known.has(key) ? courseQuestions(key, records) : null;
      if (!course || (field !== "enrolled" && (p.done[key] || 0) < course.count)) delete p[field][key];
    }
  }
  const activities = { ...bundledLab };
  for (const mode of ["cases", "reverse"]) for (const [id, record] of Object.entries(object(labRecords?.[mode]))) {
    try { const item = JSON.parse(record.payload); if (item.level && keyOk(id)) activities[id] = { mode, level: item.level }; } catch {}
  }
  // Recalculate every submitted Lab award from the same reward schedule.
  // Running learner code on the server is deliberately avoided; these remain
  // practice records and cannot enter the verified competition ledger.
  const base = { easy: 20, medium: 30, hard: 45, expert: 60 };
  const reverse = { easy: 15, medium: 25, hard: 35, expert: 45 };
  const daily = new Set();
  for (const [id, solve] of Object.entries(p.lab)) {
    const activity = Object.hasOwn(activities, id) ? activities[id] : null;
    if (!activity || !solve.d) { delete p.lab[id]; continue; }
    const isCase = activity.mode === "cases", hints = solve.h;
    const score = Math.round((isCase ? base[activity.level] || 20 : reverse[activity.level] || 15) * Math.max(.4, 1 - .2 * hints));
    const bonus = isCase && solve.b && !daily.has(solve.d);
    if (bonus) daily.add(solve.d);
    solve.x = score + (!hints ? isCase ? 10 : 5 : 0) + (isCase && solve.k ? 5 : 0) + (bonus ? 15 : 0);
    solve.b = bonus ? 1 : 0;
  }
  for (const id of Object.keys(p.labTries)) if (!Object.hasOwn(activities, id)) delete p.labTries[id];
  for (const record of Object.values(p.mystery)) record.x = record.ok ? Math.max(5, ([30, 20, 10][Math.max(0, Math.min(2, record.a - 1))] || 10) - (record.h ? 10 : 0)) : 0;
  for (const record of Object.values(p.sprint)) record.x = Math.min(20, record.b * 2);
  p.baseXp = number(p.baseXp, 1000000);
  for (const day of Object.keys(p.days)) p.days[day] = number(p.days[day], 5000);
  const result = await db().ref("users/" + uid + "/progress").transaction(cloud => mergeCloudProgress(cleanProgress(p), cloud));
  return { progress: result.snapshot.val() };
});

async function award(uid, field, id, amount) {
  const day = dayIn();
  const result = await db().ref("users/" + uid + "/verifiedProgress").transaction(old => {
    const current = old || { xp: 0, days: {}, lessons: {}, exams: {} };
    const entries = current[field] || {};
    if (Object.hasOwn(entries, id)) return current;
    return { ...current, [field]: { ...entries, [id]: { day, xp: amount } },
      xp: (current.xp || 0) + amount, days: { ...current.days, [day]: (current.days?.[day] || 0) + amount } };
  });
  return result.snapshot.val();
}

export const validateLesson = onCall({ region: REGION }, async request => {
  const uid = await learner(request);
  const { key, index, revision, answers } = request.data || {};
  if (!keyOk(key) || !Number.isInteger(index) || index < 0 || !Array.isArray(answers) || answers.length > 40 || JSON.stringify(answers).length > 16000) throw new HttpsError("invalid-argument", "Invalid lesson answers.");
  const course = courseQuestions(key, { [key]: await read("siteContent/courses/" + key) });
  if (!course || course.deleted || course.revision !== revision) throw new HttpsError("failed-precondition", "The lesson changed. Open the current lesson again.");
  const questions = course.lessons[index];
  if (!questions?.length || questions.length !== answers.length || !questions.every((q, i) => correct(q, answers[i]))) throw new HttpsError("failed-precondition", "The server could not verify every answer.");
  const progress = await award(uid, "lessons", key + "~" + index, 20);
  return { xp: progress.xp };
});

const shuffle = values => {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) { const j = randomInt(i + 1); [result[i], result[j]] = [result[j], result[i]]; }
  return result;
};
async function examRequirements(uid, kind, key) {
  const account = await read("users/" + uid);
  if (kind === "course") {
    const course = courseQuestions(key, { [key]: await read("siteContent/courses/" + key) });
    if (!course || course.deleted || !course.count || (account?.progress?.done?.[key] || 0) < course.count) throw new HttpsError("failed-precondition", "Complete the course and sync before the final exam.");
    return { title: course.title, questions: course.lessons.flat() };
  }
  const record = await read("siteContent/learningContents/" + key);
  let item; try { item = JSON.parse(record?.payload || "null"); } catch {}
  const { modules, lessons, checks } = contentQuestions(item), p = account?.contentProgress?.[key] || {};
  const requiredProjects = item?.certificate?.requireProjects === false ? [] : modules.filter(module => module.project && module.project.required !== false);
  if (item?.status !== "published" || !lessons.length || !lessons.every(lesson => p.lessons?.[lesson.id]?.done) ||
      !checks.filter(q => q.required !== false).every(q => p.quizzes?.[q.key] === true) ||
      !requiredProjects.every(module => p.projects?.[module.id]?.completed === true)) throw new HttpsError("failed-precondition", "Complete all required content, quizzes and projects first.");
  return { title: item.title, questions: checks.flatMap(q => q.type === "game" ? gameExamQuestions(q.game) : [{ t: "mc", q: q.question || q.text, o: q.options || q.items, a: Number(q.correct) || 0 }]) };
}

export const startAssessment = onCall({ region: REGION }, async request => {
  const uid = await learner(request), { kind, key } = request.data || {};
  if (!keyOk(key) || !["course", "content"].includes(kind)) throw new HttpsError("invalid-argument", "Invalid course.");
  const { title, questions } = await examRequirements(uid, kind, key);
  const usable = questions.filter(q => typeof q.q === "string" && ["mc", "type", "ord"].includes(q.t) && (q.t !== "mc" || Array.isArray(q.o) && q.o.length > 1 && Number.isInteger(q.a)));
  if (!usable.length) throw new HttpsError("failed-precondition", "This course needs assessment questions from an instructor.");
  const attemptId = randomUUID(), expiresAt = Date.now() + 20 * 60 * 1000;
  const selected = shuffle(usable).slice(0, 12).map(q => {
    if (q.t !== "mc") return { ...q };
    const order = shuffle(q.o.map((_, i) => i));
    return { ...q, o: order.map(i => q.o[i]), a: order.indexOf(q.a) };
  });
  const target = db().ref("assessmentSessions/" + uid + "/" + kind + "-" + key);
  const day = dayIn();
  const result = await target.transaction(old => {
    if (old?.day === day && old.attempts >= 5) return undefined;
    return { attemptId, day, attempts: old?.day === day ? old.attempts + 1 : 1, expiresAt, selected, title, kind, key };
  });
  if (!result.committed) throw new HttpsError("resource-exhausted", "Five exam attempts per course per day.");
  return { attemptId, title, expiresAt, questions: selected.map(q => ({ t: q.t, q: q.q, ...(q.o ? { o: q.o } : {}), ...(q.k ? { k: shuffle(q.k) } : {}) })) };
});

export const submitAssessment = onCall({ region: REGION }, async request => {
  const uid = await learner(request), { kind, key, attemptId, answers } = request.data || {};
  if (!keyOk(key) || !["course", "content"].includes(kind) || typeof attemptId !== "string" || !Array.isArray(answers) || JSON.stringify(answers).length > 24000) throw new HttpsError("invalid-argument", "Invalid assessment.");
  const target = db().ref("assessmentSessions/" + uid + "/" + kind + "-" + key);
  const now = Date.now();
  const result = await target.transaction(old => {
    if (old?.attemptId !== attemptId) return undefined;
    if (old.result) return old;
    if (old.expiresAt < now || old.selected.length !== answers.length) return undefined;
    const right = old.selected.filter((q, i) => correct(q, answers[i])).length;
    const score = Math.round(right / old.selected.length * 100);
    return { ...old, result: { right, total: old.selected.length, score, passed: score >= 70, title: old.title, at: now } };
  });
  if (!result.committed || !result.snapshot.val()?.result) throw new HttpsError("failed-precondition", "This assessment expired or is no longer active.");
  const grade = result.snapshot.val().result;
  await db().ref("users/" + uid + "/assessmentResults/" + kind + "-" + key).transaction(old => !old || grade.score > old.score ? { ...grade, kind, key } : old);
  if (grade.passed) await award(uid, "exams", kind + "-" + key, 100);
  return grade;
});


// Content-builder progress is also validated against the published structure
// before merging device changes. Practice answers remain separate from exams.
export const syncContentProgress = onCall({ region: REGION }, async request => {
  const uid = await learner(request), { key, state } = request.data || {};
  if (!keyOk(key) || !state || JSON.stringify(state).length > 1000000) throw new HttpsError("invalid-argument", "Invalid content progress.");
  const record = await read("siteContent/learningContents/" + key);
  let item; try { item = JSON.parse(record?.payload || "null"); } catch {}
  if (!item || item.status !== "published") throw new HttpsError("failed-precondition", "This learning content is not published.");
  const { modules, lessons, checks } = contentQuestions(item);
  const lessonIds = new Set(lessons.map(lesson => lesson.id)), quizIds = new Set(checks.map(check => check.key));
  const projectById = new Map(modules.filter(module => module.project).map(module => [module.id, module.project]));
  const projectIds = new Set(projectById.keys());
  const now = Date.now();
  const at = value => number(value, now + 86400000);
  const clean = {
    lessons: Object.fromEntries(Object.entries(object(state.lessons)).filter(([id, value]) => lessonIds.has(id) && typeof value?.done === "boolean").map(([id, value]) => [id, { done: value.done, at: at(value.at) }])),
    quizzes: Object.fromEntries(Object.entries(object(state.quizzes)).filter(([id, value]) => quizIds.has(id) && value === true)),
    projects: Object.fromEntries(Object.entries(object(state.projects)).filter(([id, value]) => projectIds.has(id) && typeof value?.completed === "boolean").map(([id, value]) => { const project = projectById.get(id); return [id, { completed: value.completed, at: at(value.at), submitted: value.submitted === true, peerReviewOptIn: value.peerReviewOptIn === true, title: String(project.title || "Module project").slice(0, 120), contentTitle: String(item.title || "Learning project").slice(0, 120), skills: (Array.isArray(project.skills) ? project.skills : []).slice(0, 12).map(skill => String(skill).slice(0, 60)), response: String(value.response || "").slice(0, 20000), resourceUrl: String(value.resourceUrl || "").slice(0, 2048) }]; })),
    certificateId: String(state.certificateId || "").slice(0, 100)
  };
  const result = await db().ref("users/" + uid + "/contentProgress/" + key).transaction(old => {
    const current = old || {}, latest = (left, right) => {
      const merged = { ...left };
      for (const [id, value] of Object.entries(right)) if (!merged[id] || value.at >= merged[id].at) merged[id] = value;
      return merged;
    };
    return { lessons: latest(current.lessons || {}, clean.lessons), quizzes: { ...current.quizzes, ...clean.quizzes }, projects: latest(current.projects || {}, clean.projects), certificateId: /^SC-[A-F0-9]{24}$/.test(clean.certificateId) ? clean.certificateId : current.certificateId || clean.certificateId };
  });
  return { progress: result.snapshot.val() };
});
