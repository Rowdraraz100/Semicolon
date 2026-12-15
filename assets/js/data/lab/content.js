import { CASES, KINDS, LEVELS } from "./bug-cases.js";
import { REVERSE } from "./reverse.js";
import { MYSTERIES, STARTER_MYSTERIES } from "./mysteries.js";
import { SPOTS } from "./spots.js";

const bundled = { cases: CASES, reverse: REVERSE, mystery: [...STARTER_MYSTERIES, ...MYSTERIES], sprint: SPOTS };
export const LAB_PREFIX = { cases: "bh", reverse: "rv", sprint: "sp" };
export const MYSTERY_KINDS = { code: ["💻", "Code"], math: ["➗", "Maths"], logic: ["🧩", "Logic"] };
export const LAB_PAYLOAD_LIMIT = 50000;
export const mysteryAnswer = value => value.trim().toLowerCase().replace(/\s+/g, "").replace(/["“”‘’`]/g, "'");

export function scheduledDay(id) {
  const day = /^day-(\d{4}-\d{2}-\d{2})$/.exec(id)?.[1];
  if (!day) return "";
  const date = new Date(`${day}T00:00:00Z`);
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === day ? day : "";
}

const text = value => typeof value === "string" && !!value.trim();
const object = value => !!value && typeof value === "object" && !Array.isArray(value);
const list = (values, test, min = 1, max = 30) => Array.isArray(values) && values.length >= min && values.length <= max && values.every(test);
const language = value => ["python", "javascript"].includes(value);
const level = value => LEVELS.some(item => item.id === value);
const jsName = /^[A-Za-z_$][\w$]*$/;
const pyName = /^[A-Za-z_]\w*$/;

function lineNumbers(values, code) {
  const count = code.split(/\r\n?|\n/).length;
  return list(values, n => Number.isInteger(n) && n > 0 && n <= count);
}

function testCheck(test) {
  if (!object(test) || !text(test.name) || !text(test.call)) return false;
  const checks = ["expect", "prints", "raises"].filter(key => Object.hasOwn(test, key));
  return checks.length === 1 && (checks[0] === "prints" ? typeof test.prints === "string" : text(test[checks[0]]));
}

function validVars(vars, lang) {
  const name = lang === "python" ? pyName : jsName;
  const jsonValue = (value, depth = 0) => {
    if (value === null || ["string", "boolean"].includes(typeof value) || Number.isFinite(value)) return true;
    if (depth >= 5) return false;
    if (Array.isArray(value)) return value.every(item => jsonValue(item, depth + 1));
    return object(value) && Object.values(value).every(item => jsonValue(item, depth + 1));
  };
  return object(vars) && Object.entries(vars).every(([key, value]) => name.test(key) && jsonValue(value));
}

export function labActivityError(mode, id, item) {
  const validId = mode === "mystery" ? bundled.mystery.some(entry => entry.id === id) || scheduledDay(id)
    : Object.hasOwn(LAB_PREFIX, mode) && id.length <= 40 && /^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(id) && id.startsWith(LAB_PREFIX[mode] + "-");
  if (!validId || !object(item)) return "Invalid activity ID or content.";
  if (!text(mode === "sprint" ? item.ask : item.title)) return mode === "sprint" ? "Enter a prompt." : "Enter a title.";
  if (mode !== "mystery" && !language(item.lang)) return "Choose a programming language.";
  if (mode === "sprint") {
    if (!text(item.code) || !text(item.why)) return "Enter the snippet and explanation.";
    if (!lineNumbers(item.lines, item.code)) return "Enter valid line numbers from the snippet.";
    return "";
  }
  if (mode === "mystery") {
    if (!Object.hasOwn(MYSTERY_KINDS, item.kind) || !text(item.ask) || !text(item.hint) || !text(item.explain)) return "Enter a category, question, hint and explanation.";
    if ((item.kind === "code" || item.code) && (!text(item.code) || !language(item.lang))) return "Enter the snippet and choose its language.";
    if (!list(item.answer, answer => text(answer) && !!mysteryAnswer(answer))) return "Enter at least one accepted answer.";
    if (item.choices !== undefined) {
      if (!list(item.choices, text, 2) || new Set(item.choices).size !== item.choices.length) return "Enter at least two distinct choices, or leave choices blank for typed answers.";
      if (!item.answer.every(answer => item.choices.includes(answer))) return "Accepted answers must match the text of the choices exactly.";
    }
    return "";
  }
  if (!level(item.level) || !list(item.hints, text, 3, 3) || !list(item.concepts, text, 0)) return "Choose a difficulty and enter three hints. Enter any skill tags on separate lines.";
  if (mode === "cases") {
    if (!Object.hasOwn(KINDS, item.kind) || !text(item.ticket?.text)) return "Choose a bug category and enter the bug report.";
    if (!item.starter && (!text(item.ticket.from) || !text(item.ticket.severity))) return "Enter the bug report’s sender and severity, or mark it as a starter case.";
    if (!text(item.code) || !text(item.fix) || typeof item.demo !== "string" || !text(item.why) || !text(item.fixWhy)) return "Enter the broken code, reference fix and both explanations.";
    if (!list(item.bugs, group => lineNumbers(group, item.code))) return "Enter valid bug lines from the broken code, with one group per bug.";
    if (!list(item.tests, testCheck)) return "Add at least one complete test with a name, expression and expected result.";
  } else {
    if (!text(item.prompt) || !text(item.solution) || typeof item.output !== "string" || typeof item.starter !== "string") return "Enter the prompt and reference solution.";
    if (!validVars(item.vars, item.lang) || !list(item.variants, vars => validVars(vars, item.lang), 0, 12)) return "Enter variables as a JSON object and alternate inputs as a JSON array of objects, using valid variable names.";
  }
  return "";
}

function readActivity(mode, id, record) {
  if (!Number.isInteger(record?.revision) || record.revision < 1 || typeof record.payload !== "string" || record.payload.length > LAB_PAYLOAD_LIMIT) return null;
  try {
    const item = JSON.parse(record.payload);
    return labActivityError(mode, id, item) ? null : { ...item, id };
  } catch { return null; }
}

export function labActivities(mode, records) {
  const saved = records?.[mode] || {};
  const activities = new Map(bundled[mode].map(item => [item.id, { item, revision: 0, builtIn: true }]));
  for (const [id, record] of Object.entries(saved)) {
    const item = readActivity(mode, id, record);
    if (item) activities.set(id, { item, revision: record.revision, builtIn: activities.has(id) });
    // A malformed override shouldn't hide a built-in or prevent an admin from repairing it.
    else if (activities.has(id)) activities.get(id).revision = record?.revision || 0;
  }
  return [...activities.values()];
}

export function mysteryPools(records) {
  const items = new Map(labActivities("mystery", records).map(({ item }) => [item.id, item]));
  return {
    classic: MYSTERIES.map(({ id }) => items.get(id)),
    starter: STARTER_MYSTERIES.map(({ id }) => items.get(id)),
    scheduled: new Map([...items.values()].filter(item => scheduledDay(item.id)).map(item => [scheduledDay(item.id), item]))
  };
}
