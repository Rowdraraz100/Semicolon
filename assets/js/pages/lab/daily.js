// Daily Mystery: today's puzzle (the same for everyone today), three attempts, then the explanation.
import { createEditor } from "../../core/code-editor.js";
import { MYSTERY_KINDS as KIND, mysteryAnswer } from "../../data/lab/content.js";
import * as st from "./state.js";
import { $, $$, esc, sound, langName, clock, confetti } from "./ui.js";

const until = () => { const ms = st.msToTomorrow(); return ms > 3600e3 ? `${Math.floor(ms / 3600e3)}h ${Math.floor(ms % 3600e3 / 60e3)}m` : clock(ms / 1000); };
const STATE = day => "semicolon-mystery-tries:" + day; // wrong guesses so far today (this device)

export function renderMystery(main) {
  const day = st.today(), m = st.mysteryFor(day);
  let rec = st.progress().mystery[day] || null;
  let wrong = [];
  try {
    const saved = JSON.parse(localStorage.getItem(STATE(day)));
    if (Array.isArray(saved)) wrong = saved.filter(value => typeof value === "string");
  } catch { /* The puzzle can still be played without saved guesses. */ }
  let hint = !!rec?.h || wrong.includes("__hint");
  wrong = wrong.filter(w => w !== "__hint");
  let timer = null;

  main.innerHTML = `
  <div class="ws mystery">
    <nav class="crumbs"><a href="#">← The Lab</a></nav>
    <header class="ws-head">
      <div class="ws-tags"><span class="pill daily">☀️ Daily Mystery</span><span class="pill">${KIND[m.kind][0]} ${KIND[m.kind][1]}</span>${m.lang ? `<span class="pill">${langName(m.lang)}</span>` : ""}<span class="pill">${esc(new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }))}</span></div>
      <h1>${esc(m.title)}</h1>
    </header>
    <section class="mystery-card">
      <p class="mystery-ask">${esc(m.ask)}</p>
      ${m.code ? `<div class="mini-ed" id="myCode"></div>` : ""}
      <div id="myAnswer"></div>
      <p class="run-status" id="myStatus" role="status" aria-live="polite"></p>
      <div id="myResult"></div>
    </section>
  </div>`;
  if (m.code) createEditor($("#myCode", main), { value: m.code, lang: m.lang, readOnly: true, label: "Puzzle code" });

  const saveLocal = () => { try { localStorage.setItem(STATE(day), JSON.stringify([...wrong, ...(hint ? ["__hint"] : [])])); } catch {} };
  const triesLeft = () => st.MYSTERY_TRIES - wrong.length;

  function drawAnswer() {
    const box = $("#myAnswer", main);
    if (rec) { box.innerHTML = ""; return drawResult(); }
    const dots = Array.from({ length: st.MYSTERY_TRIES }, (_, i) => `<i class="${i < wrong.length ? "used" : ""}"></i>`).join("");
    const worth = st.mysteryReward(wrong.length + 1, hint);
    box.innerHTML = `
      ${m.choices
        ? `<div class="choices" role="group" aria-label="Answers">${m.choices.map((ch, i) => `<button type="button" class="choice" data-i="${i}" ${wrong.includes(ch) ? "disabled" : ""}>${esc(ch)}</button>`).join("")}</div>`
        : `<form class="answer-row" id="myForm"><label for="myInput" class="sr-only">Your answer</label><input id="myInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Your answer"><button class="btn-submit" type="submit">Check</button></form>`}
      <div class="mystery-meta"><span class="tries" aria-label="${triesLeft()} of ${st.MYSTERY_TRIES} attempts left">${dots}<small>${triesLeft()} ${triesLeft() === 1 ? "try" : "tries"} left</small></span>
        <span class="worth">Worth <b>+${worth} XP</b> now</span>
        ${hint ? "" : `<button type="button" class="btn-hint" id="myHint">Hint (−${st.MYSTERY_HINT_COST} XP)</button>`}</div>
      ${hint ? `<p class="mystery-hint">💡 ${esc(m.hint)}</p>` : ""}
      ${wrong.length && !m.choices ? `<p class="wrong-list">Already tried: ${wrong.map(w => `<code>${esc(w)}</code>`).join(", ")}</p>` : ""}`;
    $$(".choice", box).forEach(b => b.onclick = () => guess(m.choices[+b.dataset.i]));
    $("#myForm", box)?.addEventListener("submit", e => { e.preventDefault(); const v = $("#myInput", box).value; if (v.trim()) guess(v.trim()); });
    $("#myHint", box)?.addEventListener("click", () => { hint = true; saveLocal(); drawAnswer(); });
  }

  function guess(value) {
    const answerKey = m.choices ? answer => answer : mysteryAnswer;
    const right = m.answer.some(a => answerKey(a) === answerKey(value));
    if (right) {
      const x = st.mysteryReward(wrong.length + 1, hint);
      finish({ x, a: wrong.length + 1, ok: 1, h: hint ? 1 : 0 });
      sound("complete"); confetti();
      return;
    }
    sound("wrong");
    if (!wrong.some(w => answerKey(w) === answerKey(value))) wrong.push(value);
    saveLocal();
    if (triesLeft() <= 0) return finish({ x: 0, a: st.MYSTERY_TRIES, ok: 0, h: hint ? 1 : 0 });
    drawAnswer();
    $("#myStatus", main).innerHTML = `<span class="no">Not that. ${triesLeft()} ${triesLeft() === 1 ? "try" : "tries"} left.</span>`;
    $("#myInput", main)?.focus();
  }

  function finish(record) {
    st.update(p => {
      if (p.mystery[day]) return 0;
      p.mystery[day] = record;
      return record.x;
    });
    rec = st.progress().mystery[day];
    drawAnswer();
  }

  function drawResult() {
    const streak = st.mysteryStreak();
    $("#myStatus", main).innerHTML = rec.ok ? `<span class="ok">✅ Solved${rec.a === 1 ? " on the first try" : ` in ${rec.a} tries`}! +${rec.x} XP</span>` : `<span class="no">Out of tries. Here’s the answer.</span>`;
    $("#myResult", main).innerHTML = `
      <div class="reveal"><p><b>Answer:</b> <code>${esc(m.answer[0])}</code></p><p>${esc(m.explain)}</p></div>
      <div class="mystery-next"><span>🔥 Mystery streak: <b>${streak}</b> day${streak === 1 ? "" : "s"}</span><span>Next mystery in <b id="myNext">${until()}</b></span><a class="btn-quiet" href="#">Back to the Lab</a></div>`;
    clearInterval(timer);
    timer = setInterval(() => {
      const el = $("#myNext", main);
      if (!el) return clearInterval(timer);
      el.textContent = until();
      if (st.today() !== day) { clearInterval(timer); renderMystery(main); }
    }, 1000);
  }

  drawAnswer();
  return () => clearInterval(timer);
}
