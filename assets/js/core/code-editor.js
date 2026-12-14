// A small code editor: line numbers, syntax colours, auto-indent and line marks. No libraries.
// A transparent <textarea> (which does the typing, selection, undo and mobile keyboards) sits on top
// of a highlighted <pre> with exactly the same font and size, so the colours line up with the text.
//
//   const ed = createEditor(host, { value, lang: "python" | "javascript", readOnly, label, onChange, onLineClick });
//   ed.value / ed.value = "..."     the code
//   ed.mark({ error: 3, flags: [2, 5], current: 4 })   highlight lines (error: red, flags: yellow, current: blue)
//   ed.focus() · ed.setReadOnly(true | false)
//
// Keyboard: Tab indents, Shift+Tab un-indents, Enter keeps the indent (and adds one after ":" or "{").
// Press Esc first to move on with Tab, so the editor never traps keyboard users.
const PY_KEYWORDS = new Set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
const PY_BUILTINS = new Set("print len range int str float list dict set tuple bool input sum min max abs sorted reversed enumerate zip map filter round type isinstance open any all super self".split(" "));
const JS_KEYWORDS = new Set("break case catch class const continue default delete do else export extends finally for function if import in instanceof let new return switch this throw try typeof var void while yield async await of true false null undefined".split(" "));
const JS_BUILTINS = new Set("console Math Array Object String Number JSON Promise setTimeout parseInt parseFloat Map Set Date".split(" "));

const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

// One pass over the whole text, so strings and comments that span lines still colour correctly.
export function highlight(code, lang) {
  const py = lang !== "javascript";
  const KW = py ? PY_KEYWORDS : JS_KEYWORDS, BI = py ? PY_BUILTINS : JS_BUILTINS;
  const token = py
    ? /("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|[rbfRBF]{0,2}"(?:\\.|[^"\\\n])*"?|[rbfRBF]{0,2}'(?:\\.|[^'\\\n])*'?)|(#[^\n]*)|(\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?\b)|([A-Za-z_]\w*)|(\s+|[^\w\s])/g
    : /(`(?:\\[\s\S]|[^`\\])*`?|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?\b)|([A-Za-z_$][\w$]*)|(\s+|[^\w\s$])/g;
  let html = "", m, prevWord = "";
  token.lastIndex = 0;
  while ((m = token.exec(code))) {
    const [all, str, comment, num, word] = m;
    if (str) html += `<span class="t-str">${esc(all)}</span>`;
    else if (comment) html += `<span class="t-com">${esc(all)}</span>`;
    else if (num) html += `<span class="t-num">${esc(all)}</span>`;
    else if (word) {
      const next = code.slice(token.lastIndex).match(/^\s*\(/);
      const cls = KW.has(word) ? "t-kw" : (prevWord === "def" || prevWord === "function" || prevWord === "class") ? "t-def"
        : BI.has(word) ? "t-bi" : next ? "t-fn" : "";
      html += cls ? `<span class="${cls}">${esc(all)}</span>` : esc(all);
      prevWord = word;
      continue;
    } else html += esc(all);
    if (!/^\s+$/.test(all)) prevWord = "";
  }
  return html;
}

export function createEditor(host, { value = "", lang = "python", readOnly = false, label = "Code editor", onChange, onLineClick } = {}) {
  const unit = lang === "javascript" ? "  " : "    ";
  host.classList.add("ed");
  host.classList.toggle("ed-ro", readOnly);
  host.innerHTML = `<div class="ed-scroll"><div class="ed-inner">
    <div class="ed-gutter"${onLineClick ? ' role="group" aria-label="Line numbers. Choose a line to flag it."' : ' aria-hidden="true"'}></div>
    <div class="ed-code"><div class="ed-marks" aria-hidden="true"></div><pre class="ed-hl" aria-hidden="true"></pre>
    <textarea class="ed-input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea></div>
  </div></div>`;
  const gutter = host.querySelector(".ed-gutter"), marksEl = host.querySelector(".ed-marks");
  const pre = host.querySelector(".ed-hl"), ta = host.querySelector(".ed-input");
  ta.value = value;
  ta.readOnly = readOnly;
  ta.setAttribute("aria-label", label + (readOnly ? " (read only)" : ". Tab indents; press Escape, then Tab, to leave the editor."));
  if (readOnly) ta.tabIndex = -1;
  let marks = { error: null, flags: [], current: null };
  let lastLines = -1;

  function drawGutter(n) {
    if (n === lastLines) return syncGutter();
    lastLines = n;
    gutter.innerHTML = Array.from({ length: n }, (_, i) => onLineClick
      ? `<button type="button" class="ed-ln" data-line="${i + 1}" aria-pressed="false" aria-label="Line ${i + 1}">${i + 1}</button>`
      : `<span class="ed-ln">${i + 1}</span>`).join("");
    syncGutter();
  }
  function syncGutter() {
    gutter.querySelectorAll(".ed-ln").forEach(b => {
      const n = +b.textContent;
      const flagged = marks.flags.includes(n);
      b.classList.toggle("flag", flagged);
      b.classList.toggle("err", marks.error === n);
      b.classList.toggle("cur", marks.current === n);
      if (b.tagName === "BUTTON") b.setAttribute("aria-pressed", String(flagged));
    });
  }
  function drawMarks() {
    const rows = [];
    const add = (n, cls) => { if (n) rows.push(`<i class="${cls}" style="--l:${n - 1}"></i>`); };
    marks.flags.forEach(n => add(n, "m-flag"));
    add(marks.current, "m-cur");
    add(marks.error, "m-err");
    marksEl.innerHTML = rows.join("");
    syncGutter();
  }
  function draw() {
    const code = ta.value;
    pre.innerHTML = highlight(code, lang) + "\n"; // trailing newline keeps the last empty line's height
    drawGutter(code.split("\n").length);
  }
  if (onLineClick) gutter.addEventListener("click", e => {
    const b = e.target.closest(".ed-ln");
    if (b) onLineClick(+b.dataset.line);
  });

  // Replace the selection with text and keep the textarea's own undo history (execCommand does that).
  function insert(text) {
    if (!document.execCommand("insertText", false, text)) {
      const { selectionStart: s, selectionEnd: e } = ta;
      ta.setRangeText(text, s, e, "end");
      ta.dispatchEvent(new Event("input"));
    }
  }
  function lineStart(pos) { return ta.value.lastIndexOf("\n", pos - 1) + 1; }

  ta.addEventListener("input", () => { draw(); onChange?.(ta.value); });
  ta.addEventListener("keydown", e => {
    if (ta.readOnly) return;
    if (e.key === "Escape") { ta.dataset.leave = "1"; return; }
    if (e.key === "Tab") {
      if (ta.dataset.leave) { delete ta.dataset.leave; return; } // let focus move on
      e.preventDefault();
      const { selectionStart: s, selectionEnd: end } = ta;
      const from = lineStart(s);
      const multi = ta.value.slice(s, end).includes("\n");
      if (!e.shiftKey && !multi) return insert(unit);
      // Indent or un-indent every selected line.
      const to = end;
      const block = ta.value.slice(from, to);
      const changed = block.split("\n").map(l => e.shiftKey ? l.replace(new RegExp("^ {1," + unit.length + "}"), "") : unit + l).join("\n");
      ta.setSelectionRange(from, to);
      insert(changed);
      ta.setSelectionRange(from, from + changed.length);
      return;
    }
    delete ta.dataset.leave;
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      const s = ta.selectionStart;
      const line = ta.value.slice(lineStart(s), s);
      let indent = line.match(/^\s*/)[0];
      if (/[:{\[(]\s*$/.test(line)) indent += unit;
      insert("\n" + indent);
    } else if (e.key === "Backspace" && ta.selectionStart === ta.selectionEnd) {
      // Delete a whole indent step when the caret sits in leading spaces.
      const s = ta.selectionStart, before = ta.value.slice(lineStart(s), s);
      if (before.length && /^ +$/.test(before) && before.length % unit.length === 0) {
        e.preventDefault();
        ta.setSelectionRange(s - unit.length, s);
        insert("");
      }
    }
  });

  draw();
  return {
    get value() { return ta.value; },
    set value(v) { ta.value = v; draw(); },
    mark(next) { marks = { ...marks, ...next, flags: next.flags ?? marks.flags }; drawMarks(); },
    get marks() { return marks; },
    setReadOnly(v) { ta.readOnly = !!v; host.classList.toggle("ed-locked", !!v); },
    focus() { ta.focus(); },
    textarea: ta
  };
}
