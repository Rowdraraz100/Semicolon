// Bug Sprint: 90 seconds, one snippet at a time. Click the buggy line. A wrong click costs 5 seconds.
// Scores are personal bests on this account; XP (up to 20) once a day, for your best run that day.
import { SPOTS } from "../../data/lab/spots.js";
import { highlight } from "../../core/code-editor.js";
import * as st from "./state.js";
import { $, $$, esc, sound, langName } from "./ui.js";

const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function renderSprint(main) {
  let timer = null, endAt = 0, score = 0, deck = [], cur = null, missed = [], locked = false;

  function intro() {
    const p = st.progress(), s = st.stats(p), todayRec = p.sprint[st.today()];
    main.innerHTML = `
    <div class="ws sprint">
      <nav class="crumbs"><a href="#">← The Lab</a></nav>
      <section class="sprint-intro">
        <h1>⚡ Bug Sprint</h1>
        <p>You get <b>${st.SPRINT_SECONDS} seconds</b>. Each snippet has exactly one buggy line: click it. A right answer is +1, a wrong click costs <b>${st.SPRINT_PENALTY} seconds</b>. ${SPOTS.length} snippets in Python and JavaScript.</p>
        <div class="sprint-records"><span>🏆 Personal best <b>${s.sprintBest}</b></span><span>Today <b>${todayRec ? todayRec.b : 0}</b></span><span>XP today <b>${todayRec ? todayRec.x : 0} / ${st.sprintXP(99)}</b></span></div>
        <button type="button" class="btn-submit big" id="spStart">Start sprint</button>
        <p class="note">Scores are your own personal records. A shared leaderboard needs scores checked by a server first, so it isn’t switched on yet.</p>
      </section>
    </div>`;
    $("#spStart", main).onclick = start;
    $("#spStart", main).focus();
  }

  function start() {
    score = 0; missed = []; deck = shuffle(SPOTS);
    endAt = performance.now() + st.SPRINT_SECONDS * 1000;
    main.innerHTML = `
    <div class="ws sprint">
      <div class="sprint-hud"><span class="sp-score" aria-live="polite">Score <b id="spScore">0</b></span><div class="sp-time" aria-hidden="true"><i id="spBar"></i></div><b class="sp-left" id="spLeft">${st.SPRINT_SECONDS}s</b><button type="button" class="btn-quiet" id="spStop">End</button></div>
      <p class="sp-ask">Click the line with the bug <span class="pill" id="spLang"></span></p>
      <ol class="spot-code" id="spCode"></ol>
      <p class="run-status" id="spMsg" role="status"></p>
    </div>`;
    $("#spStop", main).onclick = end;
    next();
    timer = setInterval(tick, 100);
  }

  function tick() {
    const left = Math.max(0, endAt - performance.now());
    const bar = $("#spBar", main);
    if (!bar) return clearInterval(timer);
    bar.style.width = left / (st.SPRINT_SECONDS * 10) + "%";
    bar.classList.toggle("low", left < 15000);
    $("#spLeft", main).textContent = Math.ceil(left / 1000) + "s";
    if (left <= 0) end();
  }

  function next() {
    if (!deck.length) deck = shuffle(SPOTS);
    cur = deck.pop();
    locked = false;
    $("#spLang", main).textContent = langName(cur.lang);
    const lines = highlight(cur.code, cur.lang).split("\n");
    $("#spCode", main).innerHTML = lines.map((html, i) => `<li><button type="button" data-l="${i + 1}"><span class="ln">${i + 1}</span><code>${html || " "}</code></button></li>`).join("");
    $$("#spCode button", main).forEach(b => b.onclick = () => pick(+b.dataset.l, b));
    $("#spCode button", main)?.focus();
  }

  function pick(line, btn) {
    if (locked) return;
    locked = true;
    const right = cur.lines.includes(line);
    const msg = $("#spMsg", main);
    if (right) {
      score++; sound("correct");
      btn.classList.add("ok");
      $("#spScore", main).textContent = score;
      msg.innerHTML = `<span class="ok">+1 · ${esc(cur.why)}</span>`;
    } else {
      sound("wrong");
      endAt -= st.SPRINT_PENALTY * 1000;
      btn.classList.add("no");
      $$("#spCode button", main).filter(b => cur.lines.includes(+b.dataset.l)).forEach(b => b.classList.add("ok"));
      missed.push(cur);
      msg.innerHTML = `<span class="no">−${st.SPRINT_PENALTY}s · ${esc(cur.why)}</span>`;
    }
    setTimeout(() => { if ($("#spCode", main) && timer) next(); }, right ? 650 : 1600);
  }

  function end() {
    clearInterval(timer); timer = null;
    const day = st.today();
    let gained = 0, best = 0;
    const before = st.stats().sprintBest;
    st.update(p => {
      const rec = p.sprint[day] || { b: 0, x: 0, n: 0 };
      const x = Math.max(rec.x, st.sprintXP(score));
      gained = x - rec.x;
      p.sprint[day] = { b: Math.max(rec.b, score), x, n: rec.n + 1 };
      best = Math.max(before, score);
      return gained;
    });
    sound("complete");
    main.innerHTML = `
    <div class="ws sprint">
      <section class="sprint-intro">
        <h1>${score > before ? "🏆 New personal best!" : "⏱️ Time!"}</h1>
        <p class="sprint-big"><b>${score}</b> bug${score === 1 ? "" : "s"} spotted</p>
        <div class="sprint-records"><span>Best <b>${best}</b></span><span>XP <b>+${gained}</b>${gained ? "" : " (today’s XP is from your best run)"}</span></div>
        ${missed.length ? `<details class="missed" open><summary>Review the ${missed.length} you missed</summary>${missed.map(s => `<div class="missed-item"><pre class="code-snip">${s.code.split("\n").map((l, i) => `<span class="${s.lines.includes(i + 1) ? "bad" : ""}">${esc(l) || " "}</span>`).join("\n")}</pre><p>Line ${s.lines.join(" or ")}: ${esc(s.why)}</p></div>`).join("")}</details>` : ""}
        <div class="debrief-actions"><button type="button" class="btn-submit" id="spAgain">Sprint again</button><a class="btn-quiet" href="#">Back to the Lab</a></div>
      </section>
    </div>`;
    $("#spAgain", main).onclick = start;
  }

  intro();
  return () => { clearInterval(timer); timer = null; };
}
