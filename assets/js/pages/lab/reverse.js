// Reverse Learning: the output is the spec. Write code that prints it, and keeps working when the
// given values change (checked by running both your code and a reference with other values).
import { REVERSE } from "./content.js";
import { createEditor } from "../../core/code-editor.js";
import { runCode } from "../../core/sandbox.js";
import * as st from "./state.js";
import { $, $$, esc, sound, langName, fileName, consoleHTML, confetti, stopwatch, tabs } from "./ui.js";

export const reverseById = id => REVERSE.find(r => r.id === id);
const tidy = s => String(s).replace(/\s+$/, "").split("\n").map(l => l.replace(/\s+$/, ""));
function show(value, lang) {
  if (typeof value === "string") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(item => show(item, lang)).join(", ")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value).map(([key, item]) => `${JSON.stringify(key)}: ${show(item, lang)}`).join(", ")}}`;
  }
  if (lang === "python") {
    if (value === null) return "None";
    if (typeof value === "boolean") return value ? "True" : "False";
  }
  return String(value);
}
const given = (vars, lang) => Object.entries(vars).map(([k, v]) => lang === "javascript" ? `const ${k} = ${show(v, lang)};` : `${k} = ${show(v, lang)}`).join("\n");
const DRAFT = id => "semicolon-lab-draft:" + id;

// Line-by-line comparison of the learner's output with the target.
function compareHTML(got, want) {
  const g = tidy(got), w = tidy(want), n = Math.max(g.length, w.length);
  const rows = [];
  for (let i = 0; i < n; i++) {
    const ok = g[i] === w[i];
    rows.push(`<tr class="${ok ? "ok" : "no"}"><td aria-hidden="true">${ok ? "✓" : "✗"}</td><td><code>${g[i] === undefined ? "<i>(missing)</i>" : esc(g[i]) || "&nbsp;"}</code></td><td><code>${w[i] === undefined ? "<i>(nothing)</i>" : esc(w[i]) || "&nbsp;"}</code></td></tr>`);
  }
  const same = g.length === w.length && g.every((l, i) => l === w[i]);
  return `<p class="tests-sum ${same ? "pass" : "fail"}">${same ? "✅ Your output matches the target." : `❌ ${rows.filter(r => r.includes('class="no"')).length} line${rows.filter(r => r.includes('class="no"')).length === 1 ? "" : "s"} differ.`}</p>
    <table class="cmp"><thead><tr><th><span class="sr-only">Match</span></th><th>Your output</th><th>Target</th></tr></thead><tbody>${rows.join("")}</tbody></table>`;
}

export function renderReverse(main, r) {
  const p = st.progress();
  const level = st.levelOf(r.level);
  const solvedBefore = p.lab[r.id] || null;
  let hintsShown = p.labTries[r.id]?.h || 0, busy = false, solved = false;
  let draft = null;
  try { draft = localStorage.getItem(DRAFT(r.id)); } catch {}

  main.innerHTML = `
  <div class="ws">
    <nav class="crumbs"><a href="#reverse">← Reverse Learning</a></nav>
    <header class="ws-head">
      <div class="ws-tags">${r.beginner ? "" : `<span class="case-id">${r.id.toUpperCase()}</span>`}<span class="pill lvl" style="--c:${level.color}">${level.name}</span><span class="pill">🔁 Reverse</span><span class="pill">${langName(r.lang)}</span>${solvedBefore ? `<span class="pill done">✓ Solved</span>` : ""}</div>
      <h1>${esc(r.title)}</h1>
    </header>
    <p class="ws-lede">${esc(r.prompt)}${r.beginner ? "" : " <b>Write the code that printed this.</b>"}</p>
    <div class="ws-grid rev">
      <div class="rev-target">
        <h2 class="panel-title">🎯 Target output</h2>
        <pre class="term-out target">${esc(r.output)}</pre>
        <h2 class="panel-title">📦 Already set before your code runs</h2>
        <pre class="given">${esc(given(r.vars, r.lang))}</pre>
        <p class="note">Use the given variable in your code. <b>Check</b> tries other values too.</p>
      </div>
      <div class="ws-code">
        <div class="ed-bar"><span class="ed-file">${fileName(r.lang)}</span><div class="ed-actions">
          <button type="button" class="btn-run" id="rvRun">▶ Run</button>
          <button type="button" class="btn-submit" id="rvCheck">Check</button></div></div>
        <div id="rvEditor"></div>
        <p class="run-status" id="rvStatus" role="status"></p>
        <div class="side-tabs" role="tablist" aria-label="Results">
          <button type="button" role="tab" data-tab="compare" aria-selected="true">Compare</button>
          <button type="button" role="tab" data-tab="console" aria-selected="false">Console</button>
          <button type="button" role="tab" data-tab="hints" aria-selected="false">Hints <small id="rvHintCount">${hintsShown}/3</small></button>
        </div>
        <div class="side-panel" data-panel="compare" role="tabpanel" id="rvCompare"><p class="term-empty">Press <b>Run</b> to compare your output with the target, line by line.</p></div>
        <div class="side-panel term" data-panel="console" role="tabpanel" id="rvConsole" hidden>${consoleHTML(null)}</div>
        <div class="side-panel" data-panel="hints" role="tabpanel" id="rvHints" hidden></div>
      </div>
    </div>
    <section class="debrief" id="rvDebrief" hidden tabindex="-1"></section>
  </div>`;

  const ed = createEditor($("#rvEditor", main), {
    value: draft && !solvedBefore ? draft : r.starter, lang: r.lang, label: `${fileName(r.lang)} editor`,
    onChange: code => { if (ed?.marks.error) ed.mark({ error: null }); try { localStorage.setItem(DRAFT(r.id), code); } catch {} }
  });
  const showTab = tabs(main.querySelector(".ws-code"));
  const sw = stopwatch();

  function drawHints() {
    const free = solved || solvedBefore;
    $("#rvHints", main).innerHTML = `<ol class="hints">${r.hints.map((h, i) => i < hintsShown || free
      ? `<li class="shown"><b>Hint ${i + 1}</b><p>${esc(h)}</p></li>`
      : i === hintsShown ? `<li><button type="button" class="btn-hint" id="rvHintBtn">Show hint ${i + 1}</button>${free ? "" : `<small>Costs ${Math.round(st.HINT_PENALTY * 100)}% of the XP.</small>`}</li>`
        : `<li class="locked">Hint ${i + 1} 🔒</li>`).join("")}</ol>`;
    $("#rvHintCount", main).textContent = `${Math.min(hintsShown, 3)}/3`;
    $("#rvHintBtn", main)?.addEventListener("click", () => { hintsShown++; st.countTry(r.id, { hint: hintsShown }); drawHints(); });
  }

  async function go(check) {
    if (busy) return;
    busy = true;
    const status = $("#rvStatus", main);
    $$("#rvRun, #rvCheck", main).forEach(b => b.disabled = true);
    status.textContent = "Running…";
    const opts = { onStatus: t => { status.textContent = t; }, timeout: 4000 };
    const res = await runCode({ lang: r.lang, code: ed.value, vars: r.vars }, opts);
    let verdict = null;
    if (check && !res.error && tidy(res.stdout).join("\n") === tidy(r.output).join("\n")) {
      // Same code, other values: compare with the reference solution's output.
      verdict = { ok: true };
      for (const v of r.variants) {
        status.textContent = "Trying other values…";
        const [mine, ref] = [await runCode({ lang: r.lang, code: ed.value, vars: v }, opts), await runCode({ lang: r.lang, code: r.solution, vars: v }, opts)];
        if (mine.error || tidy(mine.stdout).join("\n") !== tidy(ref.stdout).join("\n")) { verdict = { ok: false, v, mine, ref }; break; }
      }
    }
    busy = false;
    $$("#rvRun, #rvCheck", main).forEach(b => b.disabled = solved);
    if (!main.isConnected) return;
    ed.mark({ error: res.error?.line || null });
    $("#rvConsole", main).innerHTML = consoleHTML(res);
    $("#rvCompare", main).innerHTML = res.error ? `<p class="tests-sum fail">💥 Your code stopped with an error. See the Console tab.</p>` : compareHTML(res.stdout, r.output);
    showTab(res.error ? "console" : "compare");
    if (!check) { status.textContent = res.error ? "Your code crashed." : "Compare your lines with the target."; return; }
    const pass = !!verdict?.ok;
    st.countTry(r.id, { submit: true, pass });
    if (pass) return solve();
    sound("wrong");
    if (verdict && !verdict.ok) {
      const vals = Object.entries(verdict.v).map(([k, x]) => `${k} = ${show(x, r.lang)}`).join(", ");
      status.innerHTML = `<span class="no">Your output matches for the given value${Object.keys(r.vars).length > 1 ? "s" : ""}, but not when ${esc(vals)}. Is something hard-coded?</span>`;
      $("#rvCompare", main).innerHTML = `<p class="tests-sum fail">❌ With ${esc(vals)} your code doesn’t print what it should.</p>` +
        (verdict.mine.error ? consoleHTML(verdict.mine) : compareHTML(verdict.mine.stdout, verdict.ref.stdout).replace("<th>Target</th>", "<th>Expected</th>").replace(/<p class="tests-sum[^]*?<\/p>/, ""));
    } else status.textContent = res.error ? "Your code has an error." : "Not a match yet. Look at the lines marked ✗.";
  }

  function solve() {
    solved = true;
    document.body.classList.add("ws-done");
    const seconds = Math.round(sw.stop());
    try { localStorage.removeItem(DRAFT(r.id)); } catch {}
    let reward = null, gained = 0;
    if (!solvedBefore) {
      reward = st.reverseReward(r, { hints: hintsShown });
      const t = st.progress().labTries[r.id] || { a: 1 };
      gained = st.recordSolve(r.id, { x: reward.total, h: hintsShown, a: t.a, s: seconds });
    }
    sound("complete"); confetti(); drawHints();
    ed.setReadOnly(true);
    $$("#rvRun, #rvCheck", main).forEach(b => b.disabled = true);
    $("#rvStatus", main).innerHTML = `<span class="ok">✅ Matches the target, and works for other values too.</span>`;
    const next = REVERSE.find(x => !st.progress().lab[x.id]);
    const box = $("#rvDebrief", main);
    box.hidden = false;
    box.innerHTML = `<div class="debrief-head"><div><h2>Reverse-engineered! 🔁</h2><p>You rebuilt a program from its output alone. That’s how developers read unfamiliar code and logs.</p></div>
      ${reward ? `<div class="xp-card"><b>+${gained} XP</b><ul>${reward.parts.map(([l, x]) => `<li><span>${esc(l)}</span><span>+${x}</span></li>`).join("")}</ul></div>` : `<div class="xp-card practice"><b>Practice run</b><small>XP is only awarded the first time.</small></div>`}</div>
      <article><h3>One way to write it</h3><p>There are many correct answers. Here’s one to compare with yours:</p><div class="mini-ed" id="rvRef"></div></article>
      <div class="debrief-actions">${next ? `<a class="btn-submit" href="#reverse/${next.id}">Next: ${esc(next.title)} →</a>` : `<span class="all-done">🏆 All reverse challenges solved!</span>`}<a class="btn-quiet" href="#reverse">All challenges</a></div>`;
    createEditor($("#rvRef", box), { value: r.solution, lang: r.lang, readOnly: true, label: "Reference solution" });
    box.focus({ preventScroll: true });
    box.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("#rvRun", main).onclick = () => go(false);
  $("#rvCheck", main).onclick = () => go(true);
  drawHints();
  return () => sw.stop();
}
