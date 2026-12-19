// Shared browser/server game definitions. Practice rewards are not competitive XP.
export const GAME_KINDS = ["mc", "blank", "match", "order", "memory"];
const cleanText = (value, max = 300) => typeof value === "string" ? value.trim().slice(0, max) : "";
const strings = value => Array.isArray(value) ? value.slice(0, 8).map(item => cleanText(item)).filter(Boolean) : [];
const distinct = values => new Set(values).size === values.length;
export function normalizeGameQuestion(value) {
  if (!value || !GAME_KINDS.includes(value.kind)) return null;
  const prompt = cleanText(value.prompt || value.text, 600), explanation = cleanText(value.explanation, 1000);
  if (!prompt) return null;
  const base = { kind: value.kind, prompt, explanation };
  if (value.kind === "mc") {
    const options = strings(value.options || value.items);
    return options.length >= 2 && distinct(options) && Number.isInteger(value.correct) && value.correct >= 0 && value.correct < options.length ? { ...base, options, correct: value.correct } : null;
  }
  if (value.kind === "blank") {
    const answers = strings(value.answers);
    return answers.length ? { ...base, answers } : null;
  }
  if (value.kind === "order") {
    const items = strings(value.items);
    return items.length >= 2 && distinct(items) ? { ...base, items } : null;
  }
  const pairs = (Array.isArray(value.pairs) ? value.pairs : []).slice(0, 6).map(pair => ({ left: cleanText(pair?.left), right: cleanText(pair?.right) })).filter(pair => pair.left && pair.right);
  if (pairs.length < 2 || !distinct(pairs.map(p => p.left)) || !distinct(pairs.map(p => p.right))) return null;
  return { ...base, pairs };
}
const same = (a, b) => Array.isArray(a) && a.length === b.length && a.every((value, i) => value === b[i]);
const answerText = value => String(value ?? "").trim().replace(/\s+/g, " ").toLocaleLowerCase();
export function checkGameAnswer(question, answer) {
  const q = normalizeGameQuestion(question);
  if (!q) return false;
  if (q.kind === "mc") return Number.isInteger(answer) && answer === q.correct;
  if (q.kind === "blank") return typeof answer === "string" && q.answers.some(value => answerText(value) === answerText(answer));
  if (q.kind === "order") return same(answer, q.items.map((_, i) => i));
  if (q.kind === "match") return same(answer, q.pairs.map((_, i) => i));
  // A memory answer is the collection of completed left/right pairs in any order.
  return Array.isArray(answer) && answer.length === q.pairs.length && new Set(answer).size === answer.length && q.pairs.every((_, i) => answer.includes(i));
}
export function gameExamQuestions(value) {
  const q = normalizeGameQuestion(value);
  if (!q) return [];
  if (q.kind === "mc") return [{ t: "mc", q: q.prompt, o: q.options, a: q.correct }];
  if (q.kind === "blank") return [{ t: "type", q: q.prompt, a: q.answers[0], accepted: q.answers }];
  if (q.kind === "order") return [{ t: "ord", q: q.prompt, k: q.items, a: q.items }];
  return q.pairs.map(pair => ({ t: "mc", q: q.prompt + " — " + pair.left, o: q.pairs.map(p => p.right), a: q.pairs.indexOf(pair) }));
}
