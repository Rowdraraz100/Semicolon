// Keep the published starter lessons in place, then append the named modules.
// Each new lesson row is: title | explanation | question | answer | two distractors.
function addModules(key, foundation, ...modules) {
  const course = window.LESSONS.find(c => c.key === key);
  course.modules = [{ name: foundation, start: 0, end: course.L.length }];
  for (const [name, rows] of modules) {
    const start = course.L.length;
    for (const row of rows.trim().split("\n")) {
      const [n, b, q, correct, ...distractors] = row.trim().split("|").map(part => part.trim());
      const teach = { t: "teach", h: n, b };
      const check = distractors.length
        ? { t: "mc", q, o: [correct, ...distractors], a: 0, e: b }
        : { t: "type", q, a: correct };
      course.L.push({ i: course.icon, n, s: [teach, check] });
    }
    course.modules.push({ name, start, end: course.L.length });
  }
}
