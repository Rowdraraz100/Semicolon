import { readSiteData } from "../core/site-data.js";
import { decodeArticle, escapeMarkup } from "../core/article.js";
import { MODULE_INTROS } from "./module-intros.js";

export { escapeMarkup };
export const CUSTOM_COURSE = /^course-[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const COURSE_LIMITS = { modules: 20, lessons: 30 };
export const LESSON_FIELDS = {
  title: ["Lesson title", 100],
  question: ["Question", 300],
  answer: ["Correct answer", 220],
  wrongOne: ["First incorrect answer", 220],
  wrongTwo: ["Second incorrect answer", 220]
};
const isText = (value, max) => typeof value === "string" && value.trim() && value.length <= max;

export const paragraph = text => ({ type: "paragraph", text });

export function lessonArticle(lesson, code) {
  return decodeArticle(lesson.article) || lesson.s.filter(step => step.t === "teach").flatMap(step => [
    ...(step.h !== lesson.n ? [{ type: "heading", text: step.h }] : []), paragraph(step.b),
    ...(step.c ? [{ type: code ? "code" : "paragraph", text: step.c }] : [])
  ]);
}

function validStepEdit(original, step) {
  const optional = value => value == null || (typeof value === "string" && value.length <= 3000);
  const sameStrings = (left, right) => Array.isArray(right) && left.length === right.length && right.every(item => isText(item, 500));
  if (!step || step.t !== original.t) return false;
  if (step.t === "teach") return isText(step.h, 300) && isText(step.b, 3000) && optional(step.c);
  if (!isText(step.q, 500) || !optional(step.e)) return false;
  if (step.t === "mc") {
    return sameStrings(original.o, step.o) && Number.isInteger(step.a) && step.a >= 0 && step.a < step.o.length;
  }
  if (step.t === "ord" && !sameStrings(original.k, step.k)) return false;
  return Array.isArray(original.a) ? sameStrings(original.a, step.a) : isText(step.a, 1000);
}

export function validBundledLesson(original, edit) {
  return !!edit && isText(edit.n, 100) && Array.isArray(edit.s) && original.s.length === edit.s.length
    && original.s.every((step, index) => validStepEdit(step, edit.s[index]));
}

export function bundledCurriculum(base, edits) {
  const modules = base.modules || [{ name: "Essentials", start: 0, end: base.L.length }];
  return {
    modules: modules.map((mod, index) => {
      const name = edits?.modules?.[index];
      const intro = mod.intro || MODULE_INTROS[base.key]?.[index]; // mod.intro: a translation (assets/js/data/lessons/bn/)
      const article = decodeArticle(edits?.moduleArticles?.[index]) || (intro ? [paragraph(intro)] : []);
      return { ...mod, name: isText(name, 100) ? name : mod.name, article };
    }),
    L: base.L.map((lesson, index) => {
      const edit = edits?.lessons?.[index];
      return validBundledLesson(lesson, edit) ? { ...lesson, n: edit.n, s: edit.s, ...(decodeArticle(edit.article) ? { article: edit.article } : {}) } : lesson;
    })
  };
}

export function validCurriculum(modules) {
  return Array.isArray(modules) && modules.length > 0 && modules.length <= COURSE_LIMITS.modules
    && modules.every(mod => isText(mod?.name, 100) && Array.isArray(mod.lessons)
      && mod.lessons.length > 0 && mod.lessons.length <= COURSE_LIMITS.lessons
      && mod.lessons.every(lesson => lesson && Object.entries(LESSON_FIELDS)
        .every(([key, [, max]]) => isText(lesson[key], max))
        && (decodeArticle(lesson.article) || isText(lesson.body, 3000))
        && (lesson.body == null || typeof lesson.body === "string" && lesson.body.length <= 3000)
        && new Set([lesson.answer, lesson.wrongOne, lesson.wrongTwo].map(s => s.trim().toLowerCase())).size === 3));
}

function courseIndex(records) {
  const defaults = CATALOG.flatMap(world => world.programs.map(([icon, name, desc, level, count, key, link]) =>
    ({ key, slug: link.split("#")[1], link, world: world.id, icon, name, desc, level, count, archived: false, revision: 0, bundled: true })
  ));
  const byKey = new Map(defaults.map(course => [course.key, course]));
  for (const [key, record] of Object.entries(records || {})) {
    const base = byKey.get(key);
    if (!record || !(base || (key.length <= 49 && CUSTOM_COURSE.test(key)))) continue;
    const { icon, name, desc, level, world, archived, revision, summaryVideo, projectTitle, projectArticle } = record;
    if (!isText(icon, 16) || !isText(name, 100) || !isText(desc, 500) || !isText(level, 60)
      || !CATALOG.some(w => w.id === world) || typeof archived !== "boolean" || !Number.isSafeInteger(revision)) continue;
    const mediaValid = summaryVideo == null || typeof summaryVideo === "string" && summaryVideo.length <= 2048 && /^https:\/\//i.test(summaryVideo);
    const projectValid = projectTitle == null || typeof projectTitle === "string" && projectTitle.length <= 120;
    const course = { key, icon, name, desc, level, world, archived, revision, bundled: !!base, ...(mediaValid && summaryVideo ? { summaryVideo } : {}), ...(projectValid && projectTitle ? { projectTitle } : {}), ...(decodeArticle(projectArticle) ? { projectArticle } : {}) };
    const deleted = record.deleted === true && archived && Number.isInteger(record.count) && record.count > 0 && record.count <= 600
      && Number.isInteger(record.moduleCount) && record.moduleCount > 0 && record.moduleCount <= COURSE_LIMITS.modules;
    if (deleted) Object.assign(course, { deleted: true, moduleCount: record.moduleCount });
    else if (base) course.edits = record.edits;
    else if (validCurriculum(record.curriculum)) course.curriculum = record.curriculum;
    else continue;
    byKey.set(key, {
      ...course,
      slug: base?.slug || key,
      link: base?.link || "learn.html#" + key,
      count: deleted ? record.count : base?.count || record.curriculum.reduce((n, mod) => n + mod.lessons.length, 0)
    });
  }
  return [...byKey.values()];
}

export { courseIndex as listCourses };

export function publicCatalog(records) {
  const courses = courseIndex(records).filter(course => !course.archived);
  return CATALOG.map(world => ({
    ...world,
    programs: courses.filter(course => course.world === world.id).map(c =>
      [c.icon, c.name, c.desc, c.level, c.count, c.key, c.link])
  }));
}

export function learningCourses(records) {
  const bundled = new Map(window.LESSONS.map(course => [course.key, course]));
  return courseIndex(records).map(course => {
    const base = bundled.get(course.key);
    const color = base?.world === course.world && base.color || CATALOG.find(w => w.id === course.world).color;
    if (course.deleted) return { ...course, color, modules: [] };
    if (base) {
      return {
        ...base, ...course, color,
        blurb: course.revision ? course.desc : base.blurb,
        ...bundledCurriculum(base, course.edits)
      };
    }

    const L = [], modules = [];
    for (const mod of course.curriculum) {
      const start = L.length;
      for (const lesson of mod.lessons) {
        L.push({ i: course.icon, n: lesson.title, article: lesson.article, s: [
          ...(lesson.body ? [{ t: "teach", h: lesson.title, b: lesson.body }] : []),
          { t: "mc", q: lesson.question, o: [lesson.answer, lesson.wrongOne, lesson.wrongTwo], a: 0, e: lesson.body || "" }
        ] });
      }
      const intro = lessonArticle(L[start], false).find(block => block.type === "paragraph");
      modules.push({ name: mod.name, article: decodeArticle(mod.article) || (intro ? [intro] : []), start, end: L.length });
    }
    return { ...course, color, blurb: course.desc, modules, L };
  });
}

let courseRecords;
export function readCourses() {
  courseRecords ||= readSiteData("courses");
  return courseRecords;
}

// A category box: big colored card showing what's inside. Used on the homepage and programs page.
export function catBox(s, tag, attrs) {
  const lessons = s.programs.reduce((n, c) => n + c[4], 0);
  const peek = s.programs.slice(0, 4), more = s.programs.length - peek.length;
  const names = s.programs.map(c => c[1]).join(", ");
  const bookClub = s.id === "book-club";
  return `<${tag} class="cat${bookClub ? " cat-book-club" : ""}" style="--sec:${s.color}" ${attrs} aria-label="${bookClub ? "Book Club. Learn books in a fun way" : `${s.name}: ${s.programs.length} programs, ${lessons} lessons`}">` +
    `<span class="cat-mark" aria-hidden="true">${s.icon}</span>` +
    `<span class="cat-top"><span class="cat-ico" aria-hidden="true">${s.icon}</span><span class="cat-count">${bookClub ? "A new way to read" : `${s.programs.length} programs`}</span></span>` +
    `${bookClub ? `<span class="book-club-kicker">SEMICOLON BOOK CLUB</span><h3>Learn Books in a fun way</h3><p>Short videos, bite-sized chapter lessons, fun practice and real-life projects. Pick up one big idea at a time.</p>` : `<h3>${s.name}</h3><p>${s.blurb}</p>`}` +
    `<span class="cat-peek" title="${escapeMarkup(names)}" aria-hidden="true">${peek.map(c => `<i>${escapeMarkup(c[0])}</i>`).join("")}${more > 0 ? `<i class="more">+${more}</i>` : ""}` +
    `<small>${escapeMarkup(peek.slice(0, 2).map(c => c[1]).join(", "))}${s.programs.length > 2 ? " &amp; more" : ""}</small></span>` +
    `<span class="cat-foot"><span class="cat-lessons"><b>${lessons}</b> bite-sized lessons</span><span class="cat-go">Open <i aria-hidden="true">→</i></span></span></${tag}>`;
}
