// The Lab (lab.html): where learners break code, debug it and find out why it works.
// Routes (in the URL hash):
//   #              the hub: today's challenges, the case board, Reverse Learning, your record
//   #case/<id>     a Bug Hunter case            #reverse/<id>   a Reverse Learning challenge
//   #reverse       the hub, scrolled to Reverse Learning
//   #mystery       today's Daily Mystery        #sprint         Bug Sprint (timed)
import { LEVELS, KINDS } from "../data/lab/bug-cases.js";
import { LAB_COPY, LAB_MODES, labModeEnabled } from "../data/lab-modes.js";
import { readProgress, localDay } from "../core/progress.js";
import { warmUp } from "../core/sandbox.js";
import { currentAccess, onAccessChanged } from "../core/access.js";
import { CASES, REVERSE, canOpenLab, settings } from "./lab/content.js";
import * as st from "./lab/state.js";
import { $, $$, esc, langName, clock } from "./lab/ui.js";
import { renderCase, caseById } from "./lab/bug-hunter.js";
import { renderReverse, reverseById } from "./lab/reverse.js";
import { renderMystery } from "./lab/daily.js";
import { renderSprint } from "./lab/sprint.js";

const main = $("#labMain");
const enabled = mode => labModeEnabled(settings, mode);
const hideMode = mode => enabled(mode) ? "" : "hidden";
const copy = key => esc(settings?.copy?.[key] || LAB_COPY[key][1]);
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
    <span class="case-main">${!c.starter ? `<span class="case-line"><span class="case-id">${c.id.toUpperCase()}</span></span>` : ""}
      <b>${esc(c.title)}</b>
      <span class="case-tags">${langName(c.lang)} · ${c.starter ? esc(c.concepts[1]) : kind.name}${botd?.id === c.id ? " · Daily pick" : ""}</span></span>
    <span class="case-side"><span class="pill lvl" style="--c:${level.color}">${level.name}</span>
    <span class="case-xp">${rec ? `<b>+${rec.x} XP</b><small>${rec.s ? clock(rec.s) : ""}${rec.h ? ` · ${rec.h} hint${rec.h > 1 ? "s" : ""}` : " · no hints"}</small>` : `<b>${level.xp}+ XP</b><small>${status === "tried" ? `${t.a} submit${t.a === 1 ? "" : "s"}` : "Not started"}</small>`}</span></span>
    <span class="sr-only">${rec ? "Solved" : status === "tried" ? "In progress" : "Not started"}</span>
  </a></li>`;
}

function reverseRow(r, p) {
  const rec = p.lab[r.id], t = p.labTries[r.id], level = st.levelOf(r.level);
  return `<li><a class="case-row ${rec ? "solved" : t?.a ? "tried" : "new"}" href="#reverse/${r.id}">
    <span class="case-status" aria-hidden="true">${rec ? "✓" : t?.a ? "◐" : ""}</span>
    <span class="case-main">${!r.beginner ? `<span class="case-line"><span class="case-id">${r.id.toUpperCase()}</span></span>` : ""}<b>${esc(r.title)}</b>
      <span class="case-tags">${langName(r.lang)} · output: <code>${esc(r.output.split("\n")[0])}${r.output.includes("\n") ? " …" : ""}</code></span></span>
    <span class="case-side"><span class="pill lvl" style="--c:${level.color}">${level.name}</span>
    <span class="case-xp">${rec ? `<b>+${rec.x} XP</b><small>Solved</small>` : `<small>${t?.a ? `${t.a} check${t.a === 1 ? "" : "s"}` : "Not started"}</small>`}</span></span>
  </a></li>`;
}

function recordHTML(s) {
  const any = s.submits || s.casesSolved || s.mysteriesSolved || s.sprintBest;
  const maxDay = Math.max(1, ...s.last14.map(d => d.submits));
  return `
    <h2>⭐ My Lab progress</h2>
    ${any ? "" : `<p class="note">Solve your first problem to earn XP.</p>`}
    <dl class="rec-grid">
      <div><dt>Bugs fixed</dt><dd>${s.casesSolved}</dd></div>
      <div><dt>Lab XP</dt><dd>${s.labXp}</dd></div>
    </dl>
    <details class="more-cases" id="moreRecord">
      <summary>More progress details</summary>
    <dl class="rec-grid">
      <div><dt title="Submits that passed every test or check">Accuracy</dt><dd>${pct(s.accuracy)}<small>${s.submits ? `${s.submits} submits` : ""}</small></dd></div>
      <div><dt title="Cases solved without opening a hint">Clean fixes</dt><dd>${s.cleanFixes}</dd></div>
      <div><dt title="Buggy line flagged correctly before editing">Bug located</dt><dd>${s.diagnosed ? `${s.diagnosedRight}<small>/${s.diagnosed}</small>` : "–"}</dd></div>
      <div><dt>Avg. time to fix</dt><dd>${s.avgSeconds == null ? "–" : clock(s.avgSeconds)}</dd></div>
    </dl>
    <h3>Cases by level</h3>
    <ul class="lvl-bars">${s.byLevel.map(l => `<li><span>${l.name}</span><i style="--c:${l.color}"><i style="width:${l.total ? l.solved / l.total * 100 : 0}%"></i></i><small>${l.solved}/${l.total}</small></li>`).join("")}</ul>
    <h3>Last 14 days</h3>
    <div class="acc-chart" role="img" aria-label="Submits and passing submits per day for the last 14 days">${s.last14.map(d => `<span class="${d.submits ? "" : "zero"}" title="${esc(new Date(d.day + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" }))}: ${d.passes}/${d.submits} passed" style="--h:${d.submits / maxDay * 100}%;--p:${d.submits ? d.passes / d.submits * 100 : 0}%"><i></i></span>`).join("")}</div>
    <p class="legend"><i class="lg-pass"></i>passed <i class="lg-fail"></i>failed <span>· one bar per day</span></p>
    <table class="sr-only"><caption>Lab submits per day</caption><tr><th>Day</th><th>Submits</th><th>Passed</th></tr>${s.last14.filter(d => d.submits).map(d => `<tr><td>${d.day}</td><td>${d.submits}</td><td>${d.passes}</td></tr>`).join("")}</table>
    <p class="rec-foot">🔥 Mystery streak <b>${s.mysteryStreak}</b> · ⚡ Sprint best <b>${s.sprintBest}</b> · 🔁 Reverse <b>${s.reverseSolved}/${s.reverseTotal}</b></p></details>`;
}

function hub(scrollTo) {
  const p = readProgress(), s = st.stats(p), botd = st.bugOfTheDay(p);
  const m = st.mysteryFor(st.today()), mrec = p.mystery[st.today()], srec = p.sprint[st.today()];
  const starters = CASES.filter(c => c.starter);
  const nextStarter = starters.find(c => !p.lab[c.id]);
  const casesOpen = $("#moreCases", main)?.open;
  const reverseOpen = $("#moreReverse", main)?.open;
  const show = c => (filter.level === "all" || c.level === filter.level) && (filter.kind === "all" || c.kind === filter.kind) &&
    (filter.status === "all" || (filter.status === "open" ? !p.lab[c.id] : !!p.lab[c.id]));
  const list = CASES.filter(c => !c.starter && show(c));
  const seg = (name, opts) => `<div class="seg" role="group" aria-label="${name}">${opts.map(([v, label]) => `<button type="button" data-f="${name}" data-v="${v}" aria-pressed="${filter[name] === v}">${label}</button>`).join("")}</div>`;

  main.innerHTML = `
  <div class="hub">
    <section class="hub-hero">
      <div class="hero-copy">
        <h1>${copy("heading")} <b>${copy("accent")}</b></h1>
        <p>${copy("intro")}</p>
        <div class="hub-start">
          <a class="hub-secondary" href="studio.html#playground">Code playground →</a>
          <a class="hub-secondary" href="play.html#labs">Virtual learning labs →</a>
          <a class="hub-secondary" href="play.html#games">Game arcade →</a>
          <a class="btn yellow" href="${nextStarter ? `#case/${nextStarter.id}` : "#cases"}" ${hideMode("cases")}>${copy(nextStarter ? "start" : "practice")} <span aria-hidden="true">→</span></a>
          <a class="hub-secondary" href="#reverse" ${hideMode("reverse")}>${copy("output")}</a>
        </div>
      </div>
      <div class="hub-buddy" aria-hidden="true">
        <svg viewBox="0 0 100 100"><circle cx="50" cy="54" r="39" fill="#f9a912" stroke="#23232b" stroke-width="3"/><circle cx="50" cy="56" r="28" fill="#1c2133"/><ellipse cx="40" cy="51" rx="5" ry="7" fill="#19d3e6"/><ellipse cx="60" cy="51" rx="5" ry="7" fill="#19d3e6"/><path d="M40 66Q50 76 60 66" stroke="#19d3e6" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M27 24L19 8M73 24L81 8" stroke="#ec2a5c" stroke-width="6" stroke-linecap="round"/></svg>
      </div>
    </section>

    <div class="hub-strip" aria-label="Your Lab at a glance">
      <a href="#cases" ${hideMode("cases")}><b>${s.casesSolved}<small>/${s.casesTotal}</small></b><span>🐞 Cases</span></a>
      <a href="#reverse" ${hideMode("reverse")}><b>${s.reverseSolved}<small>/${s.reverseTotal}</small></b><span>🔁 Reverse</span></a>
      <a href="#record"><b>${s.labXp}</b><span>⭐ Lab XP</span></a>
    </div>

    <section class="today" aria-label="Games and daily practice" ${enabled("mystery") || enabled("cases") || enabled("sprint") ? "" : "hidden"}>
      <a class="today-tile t-mystery" href="#mystery" ${hideMode("mystery")}>
        <span class="tt-top"><span class="tt-ico" aria-hidden="true">🕵️</span><span class="tt-label">Daily Mystery</span>${mrec ? `<span class="tt-state ${mrec.ok ? "ok" : ""}">${mrec.ok ? "Solved ✓" : "Revealed"}</span>` : `<span class="tt-state">Up to +30 XP</span>`}</span>
        <b>${esc(m.title)}</b>
        <small>${esc(m.kind === "code" ? "What does this code print?" : m.kind === "math" ? "A maths puzzle" : "A logic puzzle")} · 🔥 ${s.mysteryStreak}-day streak</small>
      </a>
      ${botd ? `<a class="today-tile t-bug" href="#case/${botd.id}" ${hideMode("cases")}>
        <span class="tt-top"><span class="tt-ico" aria-hidden="true">☀️</span><span class="tt-label">Bug of the Day</span><span class="tt-state${p.lab[botd.id] ? " ok" : ""}">${p.lab[botd.id] ? "Solved ✓" : `+${st.DAILY_BONUS} XP bonus`}</span></span>
        <b>${esc(botd.title)}</b><small>${st.levelOf(botd.level).name} · ${KINDS[botd.kind].name} · ${langName(botd.lang)}</small></a>`
      : `<a class="today-tile t-bug" href="#cases" ${hideMode("cases")}><span class="tt-top"><span class="tt-ico">🏆</span><span class="tt-label">Bug of the Day</span></span><b>Beginner cases complete!</b><small>Browse more cases for your next challenge.</small></a>`}
      <a class="today-tile t-sprint" href="#sprint" ${hideMode("sprint")}>
        <span class="tt-top"><span class="tt-ico" aria-hidden="true">⚡</span><span class="tt-label">Bug Sprint</span><span class="tt-state">${srec ? `Today: ${srec.b}` : "90 seconds"}</span></span>
        <b>${copy("sprintIntro")}</b><small>Personal best: ${s.sprintBest}</small></a>
    </section>

    <div class="hub-grid">
      <div class="hub-main">
        ${Object.keys(LAB_MODES).some(enabled) ? "" : '<p class="note">There are no Lab activities available right now. Your progress is still saved.</p>'}
        <section class="board" id="cases" aria-labelledby="casesTitle" ${hideMode("cases")}>
          <header class="board-head"><h2 id="casesTitle">🐞 Bug Hunter</h2><p>${copy("casesIntro")}</p></header>
          <ul class="case-list">${starters.map(c => caseRow(c, p, botd)).join("")}</ul>
          <details class="more-cases" id="moreCases" ${casesOpen ? "open" : ""}>
            <summary>More debugging cases</summary>
            <div class="filters">
              ${seg("level", [["all", "All levels"], ...LEVELS.map(l => [l.id, l.name])])}
              ${seg("kind", [["all", "All bugs"], ...Object.entries(KINDS).map(([k, v]) => [k, v.icon + " " + v.name])])}
              ${seg("status", [["all", "All"], ["open", "Open"], ["solved", "Solved"]])}
            </div>
            <ul class="case-list">${list.map(c => caseRow(c, p, botd)).join("") || `<li class="empty">No cases match these filters.</li>`}</ul>
          </details>
        </section>
        <section class="board" id="reverse" aria-labelledby="revTitle" ${hideMode("reverse")}>
          <header class="board-head"><h2 id="revTitle">🔁 Reverse Learning</h2><p>${copy("reverseIntro")}</p></header>
          <ul class="case-list">${REVERSE.filter(r => r.beginner).map(r => reverseRow(r, p)).join("")}</ul>
          <details class="more-cases" id="moreReverse" ${reverseOpen ? "open" : ""}>
            <summary>More Reverse Learning problems</summary>
            <ul class="case-list">${REVERSE.filter(r => !r.beginner).map(r => reverseRow(r, p)).join("")}</ul>
          </details>
        </section>
      </div>
      <aside class="hub-side" id="record" aria-label="My Lab progress">${recordHTML(s)}</aside>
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
  if (!canOpenLab || currentAccess().status !== "user") return;
  let hash = location.hash.slice(1);
  try { hash = decodeURIComponent(hash); } catch { /* Treat a malformed fragment as an unknown route. */ }
  const footerLink = document.getElementById(hash)?.closest("#site-footer");
  if (footerLink && main.childElementCount) return;
  if (hash === route && main.childElementCount) return;
  route = hash;
  cleanup?.(); cleanup = null;
  const [view, id] = hash.split("/");
  const mode = view === "case" ? "cases" : view;
  const unavailable = Object.hasOwn(LAB_MODES, mode) && !enabled(mode);
  let title = "The Lab";
  if (unavailable) {
    main.innerHTML = `<div class="hub"><section class="board"><h1>${LAB_MODES[mode]} is unavailable</h1><p class="note">Your progress is still saved.</p><a class="btn yellow" href="#">Back to the Lab</a></section></div>`;
  } else if (view === "case" && caseById(id)) {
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
  if (footerLink) document.getElementById(hash).scrollIntoView();
  else if (!["reverse", "cases", "record"].includes(hash)) window.scrollTo(0, 0);
  // Inside a workspace the phone layout swaps the bottom tab bar for the workspace's own action bar.
  document.body.classList.toggle("in-ws", !unavailable && (view === "case" || view === "reverse") && !!id);
  document.body.classList.remove("ws-done");
  if (!footerLink) main.focus({ preventScroll: true });
}

window.addEventListener("hashchange", go);
if (!canOpenLab) onAccessChanged(({ status }) => { if (status === "user") location.replace("lab.html"); });
// Progress changed (this tab, another tab, or the cloud): refresh the numbers; redraw the hub if it's open.
const refresh = () => { head(); if (route != null && !route.includes("/") && !["mystery", "sprint"].includes(route)) { const y = scrollY; route = null; go(); window.scrollTo(0, y); } };
window.addEventListener("semicolon:progress", head);
window.addEventListener("semicolon:synced", refresh);
window.addEventListener("storage", e => { if (e.key === "coding-py") refresh(); });
head();
go();
