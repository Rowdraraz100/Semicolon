// Generate the server's private question bank and the identical progress merge logic
// from the bundled browser curriculum. Run when bundled lessons change.
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
import vm from "node:vm";
const ctx = vm.createContext({ window: {}, document: { documentElement: { lang: "en" } } });
for (const file of ["catalog.js", "curriculum.js", "lessons/technology.js", "lessons/soft-skills.js", "lessons/basic-skills.js", "lessons/subjects.js"]) {
  vm.runInContext(readFileSync(new URL("../assets/js/data/" + file, import.meta.url), "utf8"), ctx);
}
const question = step => ({ t: step.t, q: step.q, a: step.a, ...(step.o ? { o: step.o } : {}), ...(step.k ? { k: step.k } : {}) });
const bank = Object.fromEntries(ctx.window.LESSONS.map(course => [course.key, {
  title: course.name, lessons: course.L.map(lesson => lesson.s.filter(step => step.t !== "teach").map(question))
}]));
writeFileSync(new URL("../functions/course-questions.json", import.meta.url), JSON.stringify(bank, null, 2) + "\n");
const counts = Object.fromEntries(Object.entries(bank).map(([key, value]) => [key, { title: value.title, count: value.lessons.length }]));
writeFileSync(new URL("../functions/course-catalog.js", import.meta.url), "// Bundled course completion requirements, matching the published lesson catalog.\nexport const BUNDLED_COURSES = " + JSON.stringify(counts, null, 2) + ";\n");
copyFileSync(new URL("../assets/js/core/progress.js", import.meta.url), new URL("../functions/shared-progress.js", import.meta.url));
console.log("Built server learning data for", Object.keys(bank).length, "courses.");
for (const file of ["lab/bug-cases.js", "lab/reverse.js"]) {
  vm.runInContext(readFileSync(new URL("../assets/js/data/" + file, import.meta.url), "utf8").replace(/export const /g, "const "), ctx);
}
const lab = vm.runInContext("Object.fromEntries([...CASES.map(item => [item.id, { level: item.level, mode: 'cases' }]), ...REVERSE.map(item => [item.id, { level: item.level, mode: 'reverse' }])])", ctx);
writeFileSync(new URL("../functions/lab-rewards.json", import.meta.url), JSON.stringify(lab, null, 2) + "\n");
const playContext = vm.createContext({});
vm.runInContext(readFileSync(new URL("../assets/js/data/play-games.js", import.meta.url), "utf8").replace(/export const /g, "const "), playContext);
writeFileSync(new URL("../functions/play-catalog.json", import.meta.url), JSON.stringify(vm.runInContext("({ games: PLAY_GAMES, items: BIT_ITEMS })", playContext), null, 2) + "\n");
copyFileSync(new URL("../assets/js/core/game-rules.js", import.meta.url), new URL("../functions/game-rules.js", import.meta.url));
