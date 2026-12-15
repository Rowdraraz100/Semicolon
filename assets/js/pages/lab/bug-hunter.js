// Bug Hunter: one case, worked like a real bug ticket.
//   1 Reproduce: run the broken code and watch it fail.
//   2 Locate:    flag the line(s) you think are wrong, before touching the code.
//   3 Fix:       edit, run, read the errors.
//   4 Verify:    submit; real tests run in the sandbox. All green closes the case.
import { KINDS } from "../../data/lab/bug-cases.js";
import { CASES } from "./content.js";
import { createEditor } from "../../core/code-editor.js";
import { runCode } from "../../core/sandbox.js";
import * as st from "./state.js";
import { $, $$, esc, sound, langName, fileName, clock, consoleHTML, testsHTML, diffHTML, confetti, stopwatch, tabs } from "./ui.js";

const DRAFT = id => "semicolon-lab-draft:" + id;
const readDraft = id => { try { return localStorage.getItem(DRAFT(id)); } catch { return null; } };
const writeDraft = (id, code) => { try { code == null ? localStorage.removeItem(DRAFT(id)) : localStorage.setItem(DRAFT(id), code); } catch {} };
const same = (a, b) => a.replace(/\s+/g, "") === b.replace(/\s+/g, "");

export const caseById = id => CASES.find(c => c.id === id);

export function nextCase(afterId) {
  const p = st.progress();
  const pool = caseById(afterId)?.starter ? CASES.filter(c => c.starter) : CASES;
  const i = pool.findIndex(c => c.id === afterId);
  return [...pool.slice(i + 1), ...pool.slice(0, i)].find(c => !p.lab[c.id]) || null;
}

export function renderCase(main, c) {
  const p = st.progress();
  const level = st.levelOf(c.level), kind = KINDS[c.kind];
  const solvedBefore = p.lab[c.id] || null;
  const tries = p.labTries[c.id] || { a: 0, f: 0, h: 0, d: 0, k: 0 };
  const botd = st.bugOfTheDay(p);
  const isDaily = botd?.id === c.id;
  let hintsShown = tries.h, located = !!tries.k, diagnosed = !!tries.d || !!solvedBefore;
  let flags = [], phase = c.starter || diagnosed ? "fix" : "locate", ran = false, solved = false, busy = false, lastTests = null;

  main.innerHTML = `
  <div class="ws${c.starter ? " ws-starter" : ""}">
    <nav class="crumbs"><a href="#cases">← Case board</a><span class="ws-timer" title="Time on this case (pauses when you leave the tab)">⏱️ <b id="wsClock">0:00</b></span></nav>
    <header class="ws-head">
      <div class="ws-tags">
        ${c.starter ? "" : `<span class="case-id">${c.id.toUpperCase()}</span>`}
        <span class="pill lvl" style="--c:${level.color}">${level.name}</span>
        ${c.starter ? "" : `<span class="pill">${kind.icon} ${kind.name}</span>`}
        <span class="pill">${langName(c.lang)}</span>
        ${isDaily ? `<span class="pill daily">☀️ Bug of the Day · +${st.DAILY_BONUS} XP</span>` : ""}
        ${solvedBefore ? `<span class="pill done">✓ Solved</span>` : ""}
      </div>
      <h1>${esc(c.title)}</h1>
    </header>
    <section class="ticket" aria-label="${c.starter ? "What to fix" : "Bug report"}">
      <div class="ticket-meta">${c.starter ? "<b>🎯 What to fix</b>" : `<b>🐞 Bug report</b><span>From: ${esc(c.ticket.from)}</span><span class="sev sev-${esc(c.ticket.severity.toLowerCase())}">${esc(c.ticket.severity)}</span>`}</div>
      <p>${esc(c.ticket.text)}</p>
    </section>
    ${c.starter ? "" : `<ol class="stepper" aria-label="Debugging steps">
      <li data-step="reproduce"><b>1</b>Reproduce<small>Run it, watch it fail</small></li>
      <li data-step="locate"><b>2</b>Locate<small>Flag the bad line</small></li>
      <li data-step="fix"><b>3</b>Fix<small>Change the code</small></li>
      <li data-step="verify"><b>4</b>Verify<small>Pass every test</small></li>
    </ol>`}
    <div class="ws-grid">
      <div class="ws-code">
        <div class="ed-bar">
          <span class="ed-file">${fileName(c.lang)}</span>
          <div class="ed-actions">
            <button type="button" class="btn-run" id="bhRun">▶ Run</button>
            <button type="button" class="btn-submit" id="bhSubmit">${c.starter ? "Check fix" : "Submit fix"}</button>
            <button type="button" class="btn-quiet" id="bhReset" title="Put the original broken code back">↺ Reset</button>
          </div>
        </div>
        <div id="bhEditor"></div>
        <div class="locate-bar" id="bhLocate" aria-live="polite"></div>
        <p class="run-status" id="bhStatus" role="status"></p>
      </div>
      <div class="ws-side">
        <div class="side-tabs" role="tablist" aria-label="Output">
          <button type="button" role="tab" data-tab="console" aria-selected="true">Console</button>
          <button type="button" role="tab" data-tab="tests" aria-selected="false">Tests <small id="bhTestCount">${c.tests.length}</small></button>
          <button type="button" role="tab" data-tab="hints" aria-selected="false">Hints <small id="bhHintCount">${hintsShown}/3</small></button>
        </div>
        <div class="side-panel term" data-panel="console" role="tabpanel" id="bhConsole" aria-live="polite">${consoleHTML(null)}</div>
        <div class="side-panel" data-panel="tests" role="tabpanel" id="bhTests" hidden>${testsHTML(null)}</div>
        <div class="side-panel" data-panel="hints" role="tabpanel" id="bhHints" hidden></div>
        ${c.starter ? "" : `<details class="demo-peek"><summary>What does Run do?</summary><p>It runs your code, then this to reproduce the report:</p><pre>${esc(c.demo)}</pre><p>Submit fix runs ${c.tests.length} tests instead (${c.tests.filter(t => t.hidden).length} of them hidden).</p></details>`}
      </div>
    </div>
    <section class="debrief" id="bhDebrief" hidden tabindex="-1"></section>
  </div>`;

  const draft = readDraft(c.id);
  const ed = createEditor($("#bhEditor", main), {
    value: draft && !solvedBefore ? draft : c.code, lang: c.lang, label: `${fileName(c.lang)} editor`,
    onChange: code => {
      if (ed?.marks.error) ed.mark({ error: null });
      // Flags point at lines of the original code; once it's edited they'd point at the wrong lines.
      if (phase !== "locate" && ed?.marks.flags.length) ed.mark({ flags: [] });
      if (!solved) writeDraft(c.id, same(code, c.code) ? null : code);
    },
    onLineClick: c.starter ? undefined : n => {
      if (phase !== "locate") return;
      flags = flags.includes(n) ? flags.filter(x => x !== n) : [...flags, n].sort((a, b) => a - b);
      ed.mark({ flags });
      drawLocate();
    }
  });
  if (draft && !solvedBefore && draft !== c.code) $("#bhStatus", main).textContent = "Restored your last edit. Reset puts the original back.";

  const showTab = tabs($(".ws-side", main));
  const sw = stopwatch(s => { const el = $("#wsClock", main); if (el) el.textContent = clock(s); });

  // ----- Steps -----
  function drawSteps() {
    const state = { reproduce: ran || diagnosed ? "done" : "now", locate: diagnosed ? "done" : ran ? "now" : "", fix: solved ? "done" : diagnosed ? "now" : "", verify: solved ? "done" : "" };
    $$(".stepper li", main).forEach(li => { li.className = state[li.dataset.step] || ""; li.toggleAttribute("aria-current", state[li.dataset.step] === "now"); });
  }

  function drawLocate() {
    const bar = $("#bhLocate", main);
    ed.setReadOnly(phase === "locate");
    main.querySelector(".ws-code").classList.toggle("locating", phase === "locate");
    if (phase !== "locate") { bar.hidden = true; return; }
    bar.hidden = false;
    bar.innerHTML = `<p><b>🎯 Locate the bug first.</b> Click the line number${c.bugs.length > 1 ? "s" : ""} where you think the problem is. ${c.bugs.length > 1 ? `There ${c.bugs.length === 2 ? "are two bugs" : "are " + c.bugs.length + " bugs"}: flag one line for each.` : ""} Editing unlocks after this.</p>
      <div class="locate-actions"><span>${flags.length ? `Flagged: line${flags.length > 1 ? "s" : ""} ${flags.join(", ")}` : "No lines flagged yet"}</span>
      <button type="button" class="btn-submit" id="bhDiag" ${flags.length ? "" : "disabled"}>Check diagnosis (+${st.LOCATE_BONUS} XP)</button>
      <button type="button" class="btn-quiet" id="bhSkip">Skip</button></div>`;
    $("#bhDiag", main).onclick = checkDiagnosis;
    // Skipping isn't a wrong answer, so it isn't counted towards “bug located”.
    $("#bhSkip", main).onclick = () => { phase = "fix"; diagnosed = true; drawLocate(); drawSteps(); ed.focus(); };
  }

  function checkDiagnosis() {
    const all = c.bugs.flat();
    const right = c.bugs.every(group => group.some(l => flags.includes(l))) && flags.every(l => all.includes(l));
    const found = c.bugs.filter(group => group.some(l => flags.includes(l))).length;
    located = right; diagnosed = true; phase = "fix";
    st.countTry(c.id, { diagnosis: right });
    sound(right ? "correct" : "wrong");
    drawLocate(); drawSteps();
    const msg = right ? `🎯 Spot on: ${flags.length > 1 ? "lines " + flags.join(", ") : "line " + flags[0]}. Now fix it.`
      : found ? `Partly right: you found ${found} of ${c.bugs.length} bug${c.bugs.length > 1 ? "s" : ""}${flags.some(l => !all.includes(l)) ? ", but some flagged lines are fine" : ""}. Keep looking as you fix.`
      : "Not quite: the bug isn’t on the flagged line. Run the code and read the error or output again. The answer is shown when the case closes.";
    $("#bhStatus", main).innerHTML = `<span class="${right ? "ok" : "no"}">${esc(msg)}</span>`;
    ed.focus();
  }

  // ----- Hints -----
  function drawHints() {
    const box = $("#bhHints", main);
    const free = solved || solvedBefore;
    box.innerHTML = `<ol class="hints">${c.hints.map((h, i) => i < hintsShown || free
      ? `<li class="shown"><b>Hint ${i + 1}</b><p>${esc(h)}</p></li>`
      : i === hintsShown ? `<li><button type="button" class="btn-hint" id="bhHintBtn">Show hint ${i + 1}</button><small>${free ? "" : `Costs ${Math.round(st.HINT_PENALTY * 100)}% of this case’s base XP and the clean-fix bonus.`}</small></li>`
        : `<li class="locked">Hint ${i + 1} 🔒</li>`).join("")}</ol>`;
    $("#bhHintCount", main).textContent = `${Math.min(hintsShown, 3)}/3`;
    $("#bhHintBtn", main)?.addEventListener("click", () => {
      hintsShown++;
      st.countTry(c.id, { hint: hintsShown });
      drawHints();
      $(".hints li.shown:last-of-type", box)?.focus?.();
    });
  }

  // ----- Run & submit -----
  async function exec(mode) {
    if (busy) return;
    busy = true;
    const btns = [$("#bhRun", main), $("#bhSubmit", main)];
    btns.forEach(b => b.disabled = true);
    const status = $("#bhStatus", main);
    status.textContent = mode === "test" ? "Running the tests…" : "Running…";
    main.classList.add("is-running");
    const res = await runCode({ lang: c.lang, code: ed.value, demo: c.demo, tests: c.tests, mode },
      { onStatus: t => { status.textContent = t; }, timeout: mode === "test" ? 6000 : 4000 });
    main.classList.remove("is-running");
    busy = false;
    btns.forEach(b => b.disabled = false);
    if (!main.isConnected) return;
    ed.mark({ error: res.error?.line || null });
    if (mode === "run" || res.error && !res.tests.length) {
      $("#bhConsole", main).innerHTML = consoleHTML(res);
    }
    if (mode === "run") {
      if (!ran) { ran = true; drawSteps(); }
      status.textContent = res.error ? "The program crashed. Read the error from the bottom up." : "Done. Compare the output with what the bug report expects.";
      showTab("console");
      return;
    }
    // Tests
    lastTests = res;
    if (res.error && !res.timedOut) $("#bhConsole", main).innerHTML = consoleHTML(res);
    const pass = !res.timedOut && !res.error && res.tests.length === c.tests.length && res.tests.every(t => t.pass);
    st.countTry(c.id, { submit: true, pass });
    $("#bhTests", main).innerHTML = testsHTML(res.tests, { reveal: pass, timedOut: res.timedOut });
    showTab(res.error && !res.timedOut ? "console" : "tests");
    if (pass) return solve();
    sound("wrong");
    const n = res.tests.filter(t => t.pass).length;
    status.textContent = res.timedOut ? "Too slow: the tests were stopped." : res.error ? "Your code has an error, so the tests couldn’t run." : `${n} of ${c.tests.length} tests pass. Read a failing test and run the code again.`;
  }

  function solve() {
    solved = true;
    document.body.classList.add("ws-done"); phase = "done";
    const seconds = Math.round(sw.stop());
    writeDraft(c.id, null);
    const t = st.progress().labTries[c.id] || tries;
    let reward = null, gained = 0;
    if (!solvedBefore) {
      reward = st.caseReward(c, { hints: hintsShown, located, daily: isDaily });
      gained = st.recordSolve(c.id, { x: reward.total, h: hintsShown, a: t.a, s: seconds, k: located ? 1 : 0, b: isDaily ? 1 : 0 });
    }
    sound("complete"); confetti();
    drawSteps(); drawHints();
    ed.setReadOnly(true);
    $("#bhStatus", main).innerHTML = `<span class="ok">✅ All ${c.tests.length} tests pass. Case closed.</span>`;
    $$("#bhRun, #bhSubmit, #bhReset", main).forEach(b => b.disabled = true);
    const next = nextCase(c.id);
    const changed = !same(ed.value, c.code);
    const box = $("#bhDebrief", main);
    box.hidden = false;
    box.innerHTML = `
      <div class="debrief-head">
        <div><h2>Case closed! 🎉</h2><p>${clock(seconds)} on the clock · ${t.a} submit${t.a === 1 ? "" : "s"} · ${hintsShown} hint${hintsShown === 1 ? "" : "s"}</p></div>
        ${reward ? `<div class="xp-card"><b>+${gained} XP</b><ul>${reward.parts.map(([l, x]) => `<li><span>${esc(l)}</span><span>+${x}</span></li>`).join("")}</ul></div>`
          : `<div class="xp-card practice"><b>Practice run</b><small>You first solved this on ${esc(new Date(solvedBefore.d + "T12:00").toLocaleDateString(undefined, { dateStyle: "medium" }))}. XP is only awarded once.</small></div>`}
      </div>
      <div class="debrief-grid">
        <article><h3>💥 Why it broke</h3><p>${esc(c.why)}</p><div class="mini-ed" id="bhOrig"></div><p class="caption">The bug${c.bugs.length > 1 ? "s were" : " was"} on line${c.bugs.flat().length > 1 ? "s" : ""} ${[...new Set(c.bugs.map(g => g[0]))].join(", ")}${located ? ". You spotted it before changing anything. 🎯" : "."}</p></article>
        <article><h3>🔧 Why the fix works</h3><p>${esc(c.fixWhy)}</p>
          <h4>Your change</h4>${changed ? diffHTML(c.code, ed.value) : "<p>No change.</p>"}
          ${same(ed.value, c.fix) ? "" : `<details class="ref"><summary>See another correct fix</summary>${diffHTML(c.code, c.fix)}</details>`}
        </article>
      </div>
      <div class="debrief-actions">
        ${next ? `<a class="btn-submit" href="#case/${next.id}">Next case: ${esc(next.title)} →</a>` : `<span class="all-done">🏆 ${c.starter ? "You’ve finished the starter cases!" : "You’ve closed every case!"}</span>`}
        <a class="btn-quiet" href="#cases">Back to the case board</a>
      </div>`;
    const orig = createEditor($("#bhOrig", box), { value: c.code, lang: c.lang, readOnly: true, label: "Original code" });
    orig.mark({ flags: [...new Set(c.bugs.map(g => g[0]))] });
    box.focus({ preventScroll: true });
    box.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  $("#bhRun", main).onclick = () => exec("run");
  $("#bhSubmit", main).onclick = () => {
    if (phase === "locate") { $("#bhStatus", main).textContent = "Flag the buggy line first (or skip), then fix it."; return; }
    exec("test");
  };
  let resetArmed = null;
  $("#bhReset", main).onclick = e => {
    const b = e.currentTarget;
    if (!resetArmed) {
      b.textContent = "Sure? Reset";
      resetArmed = setTimeout(() => { resetArmed = null; b.textContent = "↺ Reset"; }, 3000);
      return;
    }
    clearTimeout(resetArmed); resetArmed = null; b.textContent = "↺ Reset";
    ed.value = c.code; ed.mark({ error: null }); writeDraft(c.id, null);
    $("#bhStatus", main).textContent = "Original code restored.";
  };

  drawLocate(); drawSteps(); drawHints();
  if (solvedBefore) $("#bhStatus", main).textContent = "You’ve solved this case before. Play it again for practice (no XP).";
  return () => sw.stop();
}
