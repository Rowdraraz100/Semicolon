import { LAB_MODES } from "../data/lab-modes.js";
import { KINDS, LEVELS } from "../data/lab/bug-cases.js";
import { LAB_PAYLOAD_LIMIT, LAB_PREFIX, MYSTERY_KINDS, labActivities, labActivityError, scheduledDay } from "../data/lab/content.js";
import { demoActivities, demoQuizError } from "../data/lab/demo.js";
import { localDay } from "../core/progress.js";

const languages = [["python", "Python"], ["javascript", "JavaScript"]];
const modeNames = { ...LAB_MODES, demo: "Guest demo quizzes" };
const levels = LEVELS.map(({ id, name }) => [id, name]);
const hints = ["hints", "Hints (three, one per line)", "list"];
const tags = ["concepts", "Skill tags (one per line)", "list"];
const fieldsByMode = {
  cases: [
    ["title", "Title"], ["lang", "Language", languages], ["level", "Difficulty", levels],
    ["kind", "Bug category", Object.entries(KINDS).map(([key, kind]) => [key, kind.name])],
    ["starter", "Show among starter cases", "checkbox"], tags,
    ["ticket.text", "Bug report", "long"], ["ticket.from", "Report sender (required for non-starter cases)"],
    ["ticket.severity", "Severity (required for non-starter cases)", ["", "Medium", "High", "Critical", "Blocker"].map(value => [value, value || "Choose severity"])],
    ["code", "Broken code", "code"], ["fix", "Reference fix", "code"],
    ["bugs", "Bug lines (one bug per row; commas for alternate lines)", "groups"],
    ["demo", "Run example (optional)", "code"], hints,
    ["why", "Why the bug happens", "long"], ["fixWhy", "Why the fix works", "long"]
  ],
  reverse: [
    ["title", "Title"], ["lang", "Language", languages], ["level", "Difficulty", levels],
    ["beginner", "Show among starter puzzles", "checkbox"], tags, ["prompt", "Prompt", "long"],
    ["output", "Target output", "code"], ["starter", "Starter code (optional)", "code"], ["solution", "Reference solution", "code"],
    ["vars", 'Given variables (JSON object, e.g. {"n": 4})', "json"],
    ["variants", 'Alternate inputs (JSON array, e.g. [{"n": 6}])', "json"], hints
  ],
  mystery: [
    ["title", "Title"], ["kind", "Category", Object.entries(MYSTERY_KINDS).map(([key, [, name]]) => [key, name])],
    ["ask", "Question", "long"], ["lang", "Snippet language", [["", "No snippet"], ...languages]], ["code", "Code snippet (for code puzzles)", "code"],
    ["choices", "Choices (one per line, or blank for a typed answer)", "list"],
    ["answer", "Accepted answers (one per line; match any choice exactly)", "list"],
    ["hint", "Hint", "long"], ["explain", "Answer explanation", "long"]
  ],
  sprint: [
    ["ask", "Prompt", "long"], ["lang", "Language", languages], ["code", "Broken snippet", "code"],
    ["lines", "Correct bug lines (separated by commas)", "numbers"], ["why", "Explanation", "long"]
  ],
  demo: [
    ["question", "Quiz question", "long"], ["code", "Code snippet (optional)", "code"],
    ["choices", "Choices (two to four, one per line)", "list"],
    ["answer", "Correct choice", [["0", "First"], ["1", "Second"], ["2", "Third"], ["3", "Fourth"]]],
    ["why", "Explanation shown after answering", "long"]
  ]
};
const testTypes = [["expect", "Returns a value"], ["prints", "Prints text"], ["raises", "Raises an error"]];
const rows = value => value.split("\n").map(line => line.trim()).filter(Boolean);
const numbers = value => value.split(",").map(n => /^\s*\d+\s*$/.test(n) ? Number(n) : 0);
const titleOf = item => item.title || item.ask || item.question;
const tomorrow = () => { const day = new Date(); day.setDate(day.getDate() + 1); return localDay(day); };

export function initLabEditor({ text, button, editorField, message, errorText, saveVersion }) {
  const $ = id => document.getElementById(id);
  const select = $("labActivityMode"), search = $("labActivitySearch"), add = $("addLabActivity");
  const list = $("labActivityList"), count = $("labActivityCount");
  const dialog = $("labActivityDialog"), form = $("labActivityForm"), box = $("labActivityFields");
  const save = $("saveLabActivity"), close = $("closeLabActivity");
  let records, demoRecords, editing, generation = 0;
  const modeRecords = mode => mode === "demo" ? demoRecords : records;

  function options(input, choices, value) {
    input.replaceChildren(...choices.map(([key, label]) => new Option(label, key)));
    input.value = value ?? choices[0][0];
  }
  options(select, Object.entries(modeNames));

  function draw() {
    const mode = select.value;
    const data = modeRecords(mode);
    add.disabled = data === undefined;
    add.hidden = mode === "demo";
    if (data === undefined) {
      count.textContent = "Loading activities…";
      list.replaceChildren();
      return;
    }
    const query = search.value.trim().toLowerCase();
    const entries = mode === "demo" ? demoActivities(data) : labActivities(mode, data);
    const visible = entries.filter(({ item }) => `${titleOf(item)} ${item.id}`.toLowerCase().includes(query));
    const shown = `${visible.length}${query ? ` of ${entries.length}` : ""}`;
    count.textContent = mode === "demo" ? `${shown} guest quizzes. Edit a slot to replace its question.`
      : `${shown} ${modeNames[mode]} ${entries.length === 1 ? "activity" : "activities"}`;
    list.replaceChildren(...visible.map(entry => {
      const { item, revision, builtIn } = entry;
      const row = document.createElement("li"), info = text("div", "", "admin-user-info");
      const status = mode === "demo" ? `Quiz ${item.id.slice(-1)}`
        : scheduledDay(item.id) || (builtIn ? (revision ? "Edited built-in" : "Built-in") : "Published");
      info.append(text("strong", titleOf(item)), text("small", status, "admin-status"));
      const edit = button("Edit", () => open(mode, entry));
      edit.setAttribute("aria-label", `Edit ${titleOf(item)}`);
      row.append(info, edit);
      return row;
    }));
    if (!visible.length) list.append(text("li", "No matching activities."));
  }

  function drawField([key, label, type], value) {
    if (type === "checkbox" || Array.isArray(type)) {
      const field = text("label", label, type === "checkbox" ? "admin-toggle" : "");
      const input = document.createElement(type === "checkbox" ? "input" : "select");
      input.name = key;
      if (type === "checkbox") { input.type = "checkbox"; input.checked = value === true; field.prepend(input); }
      else { options(input, type, value); field.append(input); }
      return field;
    }
    const formatted = type === "json" ? JSON.stringify(value ?? (key === "variants" ? [] : {}), null, 2)
      : type === "list" || type === "groups" ? value?.join("\n") : type === "numbers" ? value?.join(", ") : value;
    const code = type === "code" || type === "json";
    const field = editorField(label, key, code ? 12000 : type ? 3000 : 300, formatted, !!type);
    if (code) { field.lastElementChild.classList.add("admin-lab-code"); field.lastElementChild.spellcheck = false; }
    return field;
  }

  function drawTest(test = {}) {
    const group = text("div", "", "admin-lab-test");
    const controls = text("div", "", "admin-filters");
    const kind = testTypes.find(([key]) => Object.hasOwn(test, key))?.[0] || "expect";
    const kindLabel = drawField(["testType", "Check", testTypes], kind);
    controls.append(drawField(["testName", "Test name"], test.name), kindLabel);
    group.append(controls, drawField(["testCall", "Expression to run", "code"], test.call),
      drawField(["testResult", "Expected value, printed text or error type", "code"], test[kind]),
      drawField(["testHidden", "Hide expected result until solved", "checkbox"], test.hidden),
      button("Remove test", () => group.remove()));
    return group;
  }

  function open(mode, entry = null) {
    if (modeRecords(mode) === undefined || dialog.open || (mode === "demo" && !entry)) return;
    const item = entry?.item || {};
    editing = { mode, id: item.id, revision: entry?.revision || 0 };
    $("labActivityHeading").textContent = `${entry ? "Edit" : "Add"} · ${modeNames[mode]}`;
    box.replaceChildren();
    if (mode === "mystery" && !entry) {
      const field = editorField("Puzzle date (schedule for a future day)", "date", 10, tomorrow());
      field.lastElementChild.type = "date";
      field.lastElementChild.min = tomorrow();
      field.lastElementChild.required = true;
      box.append(field);
    }
    for (const field of fieldsByMode[mode]) {
      const [key] = field;
      const [parent, child] = key.split(".");
      box.append(drawField(field, child ? item[parent]?.[child] : item[key]));
    }
    if (mode === "cases") {
      const tests = text("div", "", "admin-lab-tests");
      const group = document.createElement("fieldset");
      tests.append(...(item.tests || [{}]).map(drawTest));
      group.append(text("legend", "Tests"), tests, button("+ Add test", () => {
        if (tests.children.length >= 30) return;
        const test = drawTest();
        tests.append(test);
        test.querySelector("input").focus();
      }));
      box.append(group);
    }
    message("", "labActivityError");
    box.disabled = close.disabled = save.disabled = false;
    save.textContent = entry ? "Save changes" : "Publish activity";
    dialog.showModal();
  }

  function readItem(mode) {
    const item = {};
    for (const [key, label, type] of fieldsByMode[mode]) {
      const input = form.elements.namedItem(key);
      let value = input.value;
      if (type === "checkbox") value = input.checked;
      if (type === "list") value = rows(value);
      if (type === "groups") value = rows(value).map(numbers);
      if (type === "numbers") value = numbers(value);
      if (type === "json") {
        try { value = JSON.parse(value); }
        catch { input.focus(); throw new Error(`${label}: enter valid JSON.`); }
      }
      const [parent, child] = key.split(".");
      if (child) (item[parent] ||= {})[child] = value;
      else item[key] = value;
    }
    if (mode === "mystery" && !item.choices.length) delete item.choices;
    if (mode === "demo") item.answer = Number(item.answer);
    if (mode === "cases") item.tests = [...box.querySelectorAll(".admin-lab-test")].map(test => {
      const field = name => test.querySelector(`[name="${name}"]`);
      return {
        name: field("testName").value.trim(), call: field("testCall").value.trim(),
        [field("testType").value]: field("testResult").value, hidden: field("testHidden").checked
      };
    });
    return item;
  }

  select.onchange = search.oninput = draw;
  add.onclick = () => open(select.value);
  close.onclick = () => dialog.close();
  dialog.oncancel = event => { if (save.disabled) event.preventDefault(); };
  form.onsubmit = async event => {
    event.preventDefault();
    if (!editing || save.disabled || modeRecords(editing.mode) === undefined) return;
    const check = generation;
    const { mode, revision } = editing;
    message("", "labActivityError");
    try {
      const id = editing.id || (mode === "mystery" ? `day-${form.elements.date.value}`
        : `${LAB_PREFIX[mode]}-${Array.from(crypto.getRandomValues(new Uint8Array(12)), byte => byte.toString(16).padStart(2, "0")).join("")}`);
      if (!editing.id && mode === "mystery" && scheduledDay(id) < tomorrow()) throw new Error("Choose a future puzzle date.");
      const item = readItem(mode);
      const problem = mode === "demo" ? demoQuizError(item) : labActivityError(mode, id, item);
      if (problem) throw new Error(problem);
      const payload = JSON.stringify(item);
      if (payload.length > LAB_PAYLOAD_LIMIT) throw new Error("This activity is too long. Shorten its code or text before saving.");
      box.disabled = close.disabled = save.disabled = true;
      const path = mode === "demo" ? `siteContent/labDemo/${id}` : `labActivities/${mode}/${id}`;
      const saved = await saveVersion(path, { payload }, revision);
      if (check !== generation) return;
      if (mode === "demo") demoRecords = { ...demoRecords, [id]: saved };
      else records = { ...records, [mode]: { ...records?.[mode], [id]: saved } };
      if (!editing.id) search.value = "";
      draw();
      dialog.close();
      message(revision || editing.id ? "Lab activity updated." : "Lab activity published.");
    } catch (error) {
      if (check === generation) message(errorText(error), "labActivityError");
    } finally {
      if (check === generation) box.disabled = close.disabled = save.disabled = false;
    }
  };

  return {
    update(value) { records = value; draw(); },
    updateDemo(value) { demoRecords = value; draw(); },
    unavailable() { count.textContent = "Lab activities couldn’t load."; },
    reset() {
      generation++;
      records = demoRecords = editing = undefined;
      add.disabled = true;
      if (dialog.open) dialog.close();
      list.replaceChildren();
      count.textContent = "Loading activities…";
    }
  };
}
