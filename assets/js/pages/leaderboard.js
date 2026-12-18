// Weekly league on the profile page. Opt-in: only learners who join appear, and others see just a
// first name and initial with this week's XP. The board itself (leaderboard/{week}) is written by
// Cloud Functions (functions/index.js) from progress, so learners can't post their own score.
import { onAccessChanged } from "../core/access.js";
import { siteDatabase } from "../core/site-data.js";

const box = document.getElementById("pfLeague");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const SHOW = 20;

// Bangladesh time, Monday start. Must match weekStart() in functions/dates.js.
const dayIn = (date = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
const shiftDay = (day, n) => { const d = new Date(day + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const weekStart = (day = dayIn()) => shiftDay(day, -((new Date(day + "T00:00:00Z").getUTCDay() + 6) % 7));
const shortDate = day => new Date(day + "T12:00:00Z").toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" });

let stop = null, uid = null;

function shell(inner) {
  box.innerHTML = `<div class="pf-sec-head"><h2 id="pfLeagueTitle">🏆 Weekly league</h2><span class="pf-count">Week of ${esc(shortDate(weekStart()))} · resets Monday</span></div>${inner}`;
}

function invite(db, sdk) {
  shell(`<article class="pf-tile pf-league-join"><div><h3>Race other learners this week</h3>
    <p>Earn verified XP by completing server-checked lessons and final assessments to climb the board. It starts fresh every Monday (Bangladesh time).</p>
    <p class="pf-league-note">Other signed-in learners will see your first name, an initial and your XP for the week. You can leave any time.</p></div>
    <button type="button" class="btn yellow" id="pfLeagueJoin">Join the league</button></article>`);
  document.getElementById("pfLeagueJoin").onclick = async e => {
    e.currentTarget.disabled = true;
    try { await sdk.set(sdk.ref(db, `users/${uid}/leaderboard`), { optIn: true }); }
    catch { e.currentTarget.disabled = false; e.currentTarget.textContent = "Couldn’t join. Try again"; }
  };
}

function board(db, sdk, rows) {
  const mine = rows.findIndex(r => r.uid === uid);
  const list = rows.slice(0, SHOW);
  const medal = i => ["🥇", "🥈", "🥉"][i] || String(i + 1);
  const row = (r, i) => `<li class="${r.uid === uid ? "me" : ""}"><span class="pf-league-rank">${medal(i)}</span><span class="pf-league-name">${esc(r.name)}${r.uid === uid ? " <small>(you)</small>" : ""}</span><b>${r.xp} XP</b></li>`;
  const empty = `<p class="pf-league-empty">No one has earned XP this week yet. Complete a verified lesson or final assessment to get on the board!</p>`;
  const you = mine >= SHOW ? `<ol class="pf-league-list" start="${mine + 1}">${row(rows[mine], mine)}</ol>`
    : mine < 0 ? `<p class="pf-league-note">You’ll appear here after you earn XP this week. It can take a minute to update.</p>` : "";
  shell(`<article class="pf-tile pf-league">${list.length ? `<ol class="pf-league-list">${list.map(row).join("")}</ol>` : empty}${you}
    <button type="button" class="pf-league-leave" id="pfLeagueLeave">Leave the league</button></article>`);
  document.getElementById("pfLeagueLeave").onclick = async e => {
    if (!confirm("Leave the weekly league? Your name will be removed from the board.")) return;
    e.currentTarget.disabled = true;
    try { await sdk.set(sdk.ref(db, `users/${uid}/leaderboard`), { optIn: false }); }
    catch { e.currentTarget.disabled = false; }
  };
}

async function start(user) {
  uid = user.uid;
  const sdk = await siteDatabase(), { db } = sdk;
  let optedIn = null, rows = [];
  const draw = () => { if (optedIn === false) invite(db, sdk); else if (optedIn) board(db, sdk, rows); };
  const stopOpt = sdk.onValue(sdk.ref(db, `users/${uid}/leaderboard/optIn`), snap => { optedIn = snap.val() === true; draw(); }, () => box.hidden = true);
  const top = sdk.query(sdk.ref(db, `leaderboard/${weekStart()}`), sdk.orderByChild("xp"), sdk.limitToLast(100));
  const stopBoard = sdk.onValue(top, snap => {
    rows = [];
    snap.forEach(child => { const v = child.val(); if (v?.verified === true && typeof v.xp === "number") rows.push({ uid: child.key, name: String(v.name || "Learner"), xp: v.xp }); });
    rows.sort((a, b) => b.xp - a.xp);
    draw();
  }, () => {});
  stop = () => { stopOpt(); stopBoard(); };
}

if (box) {
  onAccessChanged(({ status, user }) => {
    stop?.(); stop = null;
    box.hidden = status !== "user";
    if (status === "user") void start(user).catch(() => { box.hidden = true; });
  });
}
