// Small pieces shared by every Lab screen.
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const sound = name => window.SemicolonSound?.play(name); // assets/js/pages/sound.js
export const langName = l => l === "javascript" ? "JavaScript" : "Python";
export const fileName = l => l === "javascript" ? "main.js" : "main.py";

export function clock(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

// The program's output and error, drawn like a terminal.
export function consoleHTML(result, { emptyText = "No output." } = {}) {
  if (!result) return `<p class="term-empty">Press <b>Run</b> to see what the code does.</p>`;
  let html = "";
  if (result.stdout) html += `<pre class="term-out">${esc(result.stdout.replace(/\n$/, ""))}</pre>`;
  if (result.error) {
    const e = result.error;
    const head = e.type === "TimeoutError" ? "⏱️ Stopped: too slow" : e.type === "LoadError" || e.type === "SandboxError" ? "⚠️ The runner had a problem" : `💥 ${esc(e.type)}${e.line ? ` on line ${e.line}` : ""}`;
    html += `<div class="term-err"><b>${head}</b><pre>${esc(e.trace || e.message)}</pre></div>`;
  }
  if (!html) html = `<p class="term-empty">${esc(emptyText)}</p>`;
  if (result.ms != null && !result.error) html += `<p class="term-meta">Finished in ${result.ms} ms</p>`;
  return html;
}

// Test results. Hidden tests show only pass/fail until the case is solved.
export function testsHTML(tests, { reveal = false, timedOut = false } = {}) {
  if (timedOut) return `<p class="tests-sum fail">⏱️ The tests were stopped: your code took longer than the time limit. Something is too slow, or a loop never ends.</p>`;
  if (!tests?.length) return `<p class="term-empty">Press <b>Submit fix</b> to run the tests.</p>`;
  const passed = tests.filter(t => t.pass).length;
  let hiddenNo = 0;
  return `<p class="tests-sum ${passed === tests.length ? "pass" : "fail"}" role="status">${passed === tests.length ? "✅" : "❌"} ${passed} of ${tests.length} tests passing</p><ul class="tests">` +
    tests.map(t => {
      const hidden = t.hidden && !reveal;
      const name = hidden ? `Hidden test ${++hiddenNo}` : esc(t.name);
      const detail = hidden ? (t.pass ? "" : `<small>An edge case you can’t see yet. Think about unusual input.</small>`)
        : t.pass ? "" : t.error ? `<small><b>Error:</b> <code>${esc(t.error)}</code></small>`
          : `<small><b>Expected</b> <code>${esc(t.expected)}</code> <b>got</b> <code>${esc(t.got)}</code></small>`;
      return `<li class="${t.pass ? "ok" : "no"}"><span aria-hidden="true">${t.pass ? "✓" : "✗"}</span><div>${name}${hidden ? ' <i class="tag-hidden">hidden</i>' : ""}<span class="sr-only">: ${t.pass ? "passed" : "failed"}</span>${detail}</div></li>`;
    }).join("") + `</ul>`;
}

// Line-by-line difference (longest common subsequence), for “what you changed”.
export function diffLines(a, b) {
  const A = a.replace(/\s+$/, "").split("\n"), B = b.replace(/\s+$/, "").split("\n");
  const n = A.length, m = B.length;
  const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = [];
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && A[i] === B[j]) { out.push([" ", A[i]]); i++; j++; }
    else if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) out.push(["+", B[j++]]);
    else out.push(["-", A[i++]]);
  }
  return out;
}
export function diffHTML(a, b) {
  return `<pre class="diff">${diffLines(a, b).map(([k, l]) => `<span class="d${k === "+" ? "add" : k === "-" ? "del" : "same"}">${k === " " ? " " : k} ${esc(l)}</span>`).join("")}</pre>`;
}

export function confetti(className = "conf") {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 24; i++) {
    const c = document.createElement("span");
    c.className = className;
    c.setAttribute("aria-hidden", "true");
    c.textContent = ["🎉", "⭐", "✨", "🐞", "🟡"][i % 5];
    c.style.left = Math.random() * 100 + "vw";
    c.style.animationDelay = Math.random() * 0.6 + "s";
    document.body.append(c);
    setTimeout(() => c.remove(), 3200);
  }
}

// A stopwatch that pauses while the tab is hidden.
export function stopwatch(onTick) {
  let total = 0, since = document.hidden ? null : performance.now(), timer = null;
  const now = () => total + (since == null ? 0 : (performance.now() - since) / 1000);
  const vis = () => {
    if (document.hidden && since != null) { total += (performance.now() - since) / 1000; since = null; }
    else if (!document.hidden && since == null) since = performance.now();
  };
  document.addEventListener("visibilitychange", vis);
  if (onTick) timer = setInterval(() => onTick(now()), 1000);
  return { seconds: now, stop() { clearInterval(timer); document.removeEventListener("visibilitychange", vis); return now(); } };
}

// Keyboard-friendly tabs: [role=tablist] with buttons[data-tab] and panels[data-panel].
export function tabs(root, onChange) {
  const btns = $$("[data-tab]", root);
  const show = name => {
    btns.forEach(b => { const on = b.dataset.tab === name; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    $$("[data-panel]", root).forEach(p => { p.hidden = p.dataset.panel !== name; });
    onChange?.(name);
  };
  btns.forEach((b, i) => {
    b.addEventListener("click", () => show(b.dataset.tab));
    b.addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      const next = btns[(i + d + btns.length) % btns.length];
      next.focus(); show(next.dataset.tab);
    });
  });
  return show;
}
