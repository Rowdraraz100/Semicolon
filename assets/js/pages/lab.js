// The Lab (lab.html): where learners break code, debug it and find out why it works.
// Routes (in the URL hash):
//   #              the hub: today's challenges, the case board, Reverse Learning, your record
//   #case/<id>     a Bug Hunter case            #reverse/<id>   a Reverse Learning challenge
//   #reverse       the hub, scrolled to Reverse Learning
//   #mystery       today's Daily Mystery        #sprint         Bug Sprint (timed)
import { CASES, LEVELS, KINDS } from "../data/lab/bug-cases.js";
import { REVERSE } from "../data/lab/reverse.js";
import { readProgress, localDay } from "../core/progress.js";
import { warmUp } from "../core/sandbox.js";
import * as st from "./lab/state.js";
import { $, $$, esc, langName, clock } from "./lab/ui.js";
import { renderCase, caseById } from "./lab/bug-hunter.js";
import { renderReverse, reverseById } from "./lab/reverse.js";
import { renderMystery } from "./lab/daily.js";
import { renderSprint } from "./lab/sprint.js";

const main = $("#labMain");
let cleanup = null, route = "";
const FILTER_KEY = "semicolon-lab-filter";
let filter = (() => { try { return { level: "all", kind: "all", status: "all", ...JSON.parse(sessionStorage.getItem(FILTER_KEY)) }; } catch { return { level: "all", kind: "all", status: "all" }; } })();

// ---------- Top bar ----------
function head() {
  const p = readProgress();
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  const live = p.last === st.today() || p.last === localDay(yesterday) ? p.streak : 0;
  $("#labXp").textContent = p.xp;
  $("#labStreak").textContent = live;
}

// ---------- Hub ----------
const pct = x => x == null ? "–" : Math.round(x * 100) + "%";

function caseRow(c, p, botd) {
  const rec = p.lab[c.id], t = p.labTries[c.id], level = st.levelOf(c.level), kind = KINDS[c.kind];
  const status = rec ? "solved" : t?.a || t?.d ? "tried" : "new";
  return `<li><a class="case-row ${status}" href="#case/${c.id}">
    <span class="case-status" aria-hidden="true">${rec ? "✓" : status === "tried" ? "◐" : ""}</span>
    <span class="case-main"><span class="case-line"><span class="case-id">${c.id.toUpperCase()}</span>${botd?.id === c.id ? '<span class="pill daily sm">☀️ Today</span>' : ""}</span>
      <b>${esc(c.title)}</b>
      <span class="case-tags">${kind.icon} ${kind.name} · ${langName(c.lang)} · ${c.concepts.slice(0, 2).map(esc).join(", ")}</span></span>
    <span class="case-side"><span class="pill lvl" style="--c:${level.color}">${level.name}</span>
    <span class="case-xp">${rec ? `<b>+${rec.x} XP</b><small>${rec.s ? clock(rec.s) : ""}${rec.h ? ` · ${rec.h} hint${rec.h > 1 ? "s" : ""}` : " · no hints"}</small>` : `<b>${level.xp}+ XP</b><small>${status === "tried" ? `${t.a} submit${t.a === 1 ? "" : "s"}` : "Not started"}</small>`}</span></span>
    <span class="sr-only">${rec ? "Solved" : status === "tried" ? "In progress" : "Not started"}</span>
  </a></li>`;
}

function reverseRow(r, p) {
  const rec = p.lab[r.id], t = p.labTries[r.id], level = st.levelOf(r.level);
  return `<li><a class="case-row ${rec ? "solved" : t?.a ? "tried" : "new"}" href="#reverse/${r.id}">
    <span class="case-status" aria-hidden="true">${rec ? "✓" : t?.a ? "◐" : ""}</span>
    <span class="case-main"><span class="case-line"><span class="case-id">${r.id.toUpperCase()}</span></span><b>${esc(r.title)}</b>
      <span class="case-tags">${langName(r.lang)} · output: <code>${esc(r.output.split("\n")[0])}${r.output.includes("\n") ? " …" : ""}</code></span></span>
    <span class="case-side"><span class="pill lvl" style="--c:${level.color}">${level.name}</span>
    <span class="case-xp">${rec ? `<b>+${rec.x} XP</b><small>Solved</small>` : `<small>${t?.a ? `${t.a} check${t.a === 1 ? "" : "s"}` : "Not started"}</small>`}</span></span>
  </a></li>`;
}

function recordHTML(s) {
  const any = s.submits || s.casesSolved || s.mysteriesSolved || s.sprintBest;
  const maxDay = Math.max(1, ...s.last14.map(d => d.submits));
  return `
    <h2>📈 Your debugging record</h2>
    ${any ? "" : `<p class="note">Nothing here yet. Every number below comes from what you actually do in the Lab, so solve a case to start your record.</p>`}
    <dl class="rec-grid">
      <div><dt>Cases closed</dt><dd>${s.casesSolved}<small>/${s.casesTotal}</small></dd></div>
      <div><dt title="Submits that passed every test or check">Accuracy</dt><dd>${pct(s.accuracy)}<small>${s.submits ? `${s.submits} submits` : ""}</small></dd></div>
      <div><dt title="Cases solved without opening a hint">Clean fixes</dt><dd>${s.cleanFixes}</dd></div>
      <div><dt title="Buggy line flagged correctly before editing">Bug located</dt><dd>${s.diagnosed ? `${s.diagnosedRight}<small>/${s.diagnosed}</small>` : "–"}</dd></div>
      <div><dt>Avg. time to fix</dt><dd>${s.avgSeconds == null ? "–" : clock(s.avgSeconds)}</dd></div>
      <div><dt>Lab XP</dt><dd>${s.labXp}</dd></div>
    </dl>
    <h3>Cases by level</h3>
    <ul class="lvl-bars">${s.byLevel.map(l => `<li><span>${l.name}</span><i style="--c:${l.color}"><i style="width:${l.total ? l.solved / l.total * 100 : 0}%"></i></i><small>${l.solved}/${l.total}</small></li>`).join("")}</ul>
    <h3>Last 14 days</h3>
    <div class="acc-chart" role="img" aria-label="Submits and passing submits per day for the last 14 days">${s.last14.map(d => `<span class="${d.submits ? "" : "zero"}" title="${esc(new Date(d.day + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" }))}: ${d.passes}/${d.submits} passed" style="--h:${d.submits / maxDay * 100}%;--p:${d.submits ? d.passes / d.submits * 100 : 0}%"><i></i></span>`).join("")}</div>
    <p class="legend"><i class="lg-pass"></i>passed <i class="lg-fail"></i>failed <span>· one bar per day</span></p>
    <table class="sr-only"><caption>Lab submits per day</caption><tr><th>Day</th><th>Submits</th><th>Passed</th></tr>${s.last14.filter(d => d.submits).map(d => `<tr><td>${d.day}</td><td>${d.submits}</td><td>${d.passes}</td></tr>`).join("")}</table>
    <p class="rec-foot">🔥 Mystery streak <b>${s.mysteryStreak}</b> · ⚡ Sprint best <b>${s.sprintBest}</b> · 🔁 Reverse <b>${s.reverseSolved}/${s.reverseTotal}</b></p>`;
}

function hub(scrollTo) {
  const p = readProgress(), s = st.stats(p), botd = st.bugOfTheDay(p);
  const m = st.mysteryFor(st.today()), mrec = p.mystery[st.today()], srec = p.sprint[st.today()];
  const show = c => (filter.level === "all" || c.level === filter.level) && (filter.kind === "all" || c.kind === filter.kind) &&
    (filter.status === "all" || (filter.status === "open" ? !p.lab[c.id] : !!p.lab[c.id]));
  const list = CASES.filter(show);
  const seg = (name, opts) => `<div class="seg" role="group" aria-label="${name}">${opts.map(([v, label]) => `<button type="button" data-f="${name}" data-v="${v}" aria-pressed="${filter[name] === v}">${label}</button>`).join("")}</div>`;

  main.innerHTML = `
  <div class="hub">
    <section class="hub-hero">
      <div class="hero-copy">
        <p class="eyebrow">The Lab</p>
        <h1>Break code. Fix it. <b>Understand why.</b></h1>
        <p>Lessons show you how to write code. The Lab is where you find out how it breaks. Every Run here executes real Python or JavaScript, safely sandboxed in your browser.</p>
      </div>
      <ol class="cycle" aria-label="The Semicolon learning cycle">
        ${["Learn", "Experiment", "Break", "Debug", "Understand", "Build", "Prove"].map(w => `<li class="${["Experiment", "Break", "Debug", "Understand"].includes(w) ? "on" : ""}">${w}</li>`).join("")}
      </ol>
    </section>

    <div class="hub-strip" aria-label="Your Lab at a glance">
      <a href="#cases"><b>${s.casesSolved}<small>/${s.casesTotal}</small></b><span>🐞 Cases</span></a>
      <a href="#reverse"><b>${s.reverseSolved}<small>/${s.reverseTotal}</small></b><span>🔁 Reverse</span></a>
      <a href="#record"><b>${pct(s.accuracy)}</b><span>🎯 Accuracy</span></a>
      <a href="#record"><b>${s.labXp}</b><span>⭐ Lab XP</span></a>
    </div>

    <section class="today" aria-label="Today">
      <a class="today-tile t-mystery" href="#mystery">
        <span class="tt-top"><span class="tt-ico" aria-hidden="true">🕵️</span><span class="tt-label">Daily Mystery</span>${mrec ? `<span class="tt-state ${mrec.ok ? "ok" : ""}">${mrec.ok ? "Solved ✓" : "Revealed"}</span>` : `<span class="tt-state">Up to +30 XP</span>`}</span>
        <b>${esc(m.title)}</b>
        <small>${esc(m.kind === "code" ? "What does this code print?" : m.kind === "math" ? "A maths puzzle" : "A logic puzzle")} · 🔥 ${s.mysteryStreak}-day streak</small>
      </a>
      ${botd ? `<a class="today-tile t-bug" href="#case/${botd.id}">
        <span class="tt-top"><span class="tt-ico" aria-hidden="true">☀️</span><span class="tt-label">Bug of the Day</span><span class="tt-state${p.lab[botd.id] ? " ok" : ""}">${p.lab[botd.id] ? "Solved ✓" : `+${st.DAILY_BONUS} XP bonus`}</span></span>
        <b>${esc(botd.title)}</b><small>${st.levelOf(botd.level).name} · ${KINDS[botd.kind].name} · ${langName(botd.lang)}</small></a>`
      : `<div class="today-tile t-bug"><span class="tt-top"><span class="tt-ico">🏆</span><span class="tt-label">Bug of the Day</span></span><b>Every case closed!</b><small>New cases are on the way.</small></div>`}
      <a class="today-tile t-sprint" href="#sprint">
        <span class="tt-top"><span class="tt-ico" aria-hidden="true">⚡</span><span class="tt-label">Bug Sprint</span><span class="tt-state">${srec ? `Today: ${srec.b}` : "90 seconds"}</span></span>
        <b>Spot bugs against the clock</b><small>Personal best: ${s.sprintBest}</small></a>
    </section>

    <div class="hub-grid">
      <div class="hub-main">
        <section class="board" id="cases" aria-labelledby="casesTitle">
          <header class="board-head"><div><h2 id="casesTitle">🐞 Bug Hunter</h2><p>Real broken code, a bug report and tests. Reproduce it, locate the bug, fix it, prove it.</p></div></header>
          <div class="filters">
            ${seg("level", [["all", "All levels"], ...LEVELS.map(l => [l.id, l.name])])}
            ${seg("kind", [["all", "All bugs"], ...Object.entries(KINDS).map(([k, v]) => [k, v.icon + " " + v.name])])}
            ${seg("status", [["all", "All"], ["open", "Open"], ["solved", "Solved"]])}
          </div>
          <ul class="case-list">${list.map(c => caseRow(c, p, botd)).join("") || `<li class="empty">No cases match these filters.</li>`}</ul>
        </section>
        <section class="board" id="reverse" aria-labelledby="revTitle">
          <header class="board-head"><div><h2 id="revTitle">🔁 Reverse Learning</h2><p>You get the output. Write the program that printed it, and make sure it works for other inputs too.</p></div></header>
          <ul class="case-list">${REVERSE.map(r => reverseRow(r, p)).join("")}</ul>
        </section>
      </div>
      <aside class="hub-side" id="record" aria-label="Your debugging record">${recordHTML(s)}</aside>
    </div>
  </div>`;

  $$("[data-f]", main).forEach(b => b.onclick = () => {
    filter[b.dataset.f] = b.dataset.v;
    try { sessionStorage.setItem(FILTER_KEY, JSON.stringify(filter)); } catch {}
    const y = scrollY;
    hub();
    window.scrollTo(0, y);
    $(`[data-f="${b.dataset.f}"][data-v="${b.dataset.v}"]`, main)?.focus();
  });
  if (scrollTo) $("#" + scrollTo, main)?.scrollIntoView({ block: "start" });
}

// ---------- Router ----------
function go() {
  const hash = decodeURIComponent(location.hash.slice(1));
  if (hash === route && main.childElementCount) return;
  route = hash;
  cleanup?.(); cleanup = null;
  const [view, id] = hash.split("/");
  let title = "The Lab";
  if (view === "case" && caseById(id)) {
    const c = caseById(id);
    warmUp(c.lang);
    cleanup = renderCase(main, c); title = c.title;
  } else if (view === "reverse" && id && reverseById(id)) {
    const r = reverseById(id);
    warmUp(r.lang);
    cleanup = renderReverse(main, r); title = r.title;
  } else if (view === "mystery") { cleanup = renderMystery(main); title = "Daily Mystery"; }
  else if (view === "sprint") { cleanup = renderSprint(main); title = "Bug Sprint"; }
  else hub(["reverse", "cases", "record"].includes(view) ? view : null);
  document.title = `${title} – Semicolon Lab`;
  if (!["reverse", "cases", "record"].includes(hash)) window.scrollTo(0, 0);
  // Inside a workspace the phone layout swaps the bottom tab bar for the workspace's own action bar.
  document.body.classList.toggle("in-ws", (view === "case" || view === "reverse") && !!id);
  document.body.classList.remove("ws-done");
  $("#labMain").focus({ preventScroll: true });
}

window.addEventListener("hashchange", go);
// Progress changed (this tab, another tab, or the cloud): refresh the numbers; redraw the hub if it's open.
const refresh = () => { head(); if (route != null && !route.includes("/") && !["mystery", "sprint"].includes(route)) { const y = scrollY; route = null; go(); window.scrollTo(0, y); } };
window.addEventListener("semicolon:progress", head);
window.addEventListener("semicolon:synced", refresh);
window.addEventListener("storage", e => { if (e.key === "coding-py") refresh(); });
head();
go();
