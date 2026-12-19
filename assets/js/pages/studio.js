import { attachVoiceControls, stopVoice } from "../core/voice-learning.js";
import { askBit } from "../core/tutor.js";
import { runCode } from "../core/sandbox.js";
import { onAccessChanged, currentAccess } from "../core/access.js";
import { siteDatabase } from "../core/site-data.js";
import { app } from "../core/firebase.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-functions.js";
import { escapeMarkup as esc } from "../core/article.js";

const $ = id => document.getElementById(id);
const coach = new URLSearchParams(location.search).get("coach");
if (coach) { $("bitQuestion").value = coach.slice(0, 1000); }
const voiceHost = $("studioVoiceControls");
if (voiceHost) attachVoiceControls(voiceHost, {
  input: $("bitQuestion"),
  text: () => [...$("bitChat").querySelectorAll(".bit")].at(-1)?.textContent || ""
});
const callCommunity = httpsCallable(getFunctions(app, "us-central1"), "communityAction");
const tabs = ["tutor", "playground", "community"];
function route() {
  const active = tabs.includes(location.hash.slice(1)) ? location.hash.slice(1) : "tutor";
  for (const tab of tabs) {
    $(tab).hidden = tab !== active;
    const link = document.querySelector('.upgrade-tabs a[href="#' + tab + '"]');
    if (tab === active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("hashchange", () => { stopVoice(); route(); }); route();

// Multi-turn tutor reuses the existing authenticated, rate-limited Cloud Function.
let history = [], busy = false;
const addMessage = (role, message) => {
  const p = document.createElement("p"); p.className = role === "user" ? "learner" : "bit";
  p.textContent = message; $("bitChat").append(p); p.scrollIntoView({ block: "nearest" });
};
$("bitForm").onsubmit = async event => {
  event.preventDefault();
  if (busy || currentAccess().status !== "user") return;
  const question = $("bitQuestion").value.trim();
  if (!question) return;
  busy = true; const button = event.submitter; button.disabled = true; $("bitClear").disabled = true;
  $("bitStatus").textContent = "Bit is thinking…"; addMessage("user", question);
  try {
    const reply = await askBit({ mode: $("bitMode").value, question, history: history.slice(-6), lang: window.SemicolonLang?.lang || "en" });
    addMessage("assistant", reply.reply); history.push({ role: "user", content: question }, { role: "assistant", content: reply.reply });
    history = history.slice(-12); $("bitStatus").textContent = reply.left + " AI requests left today."; $("bitQuestion").value = "";
  } catch (error) { $("bitStatus").textContent = error.reason === "limit" ? "Daily AI limit reached." : "Bit could not answer. Check your connection and try again."; }
  finally { busy = false; button.disabled = false; $("bitClear").disabled = false; }
};
$("bitClear").onclick = () => { history = []; $("bitChat").replaceChildren(); addMessage("assistant", "What would you like to learn?"); $("bitStatus").textContent = ""; };

const examples = {
  javascript: { code: 'console.log("Hello, Semicolon!");', challenge: "Print the sum of 12 and 30 (42)." },
  python: { code: 'print("Hello, Semicolon!")', challenge: "Print the sum of 12 and 30 (42)." },
  html: { code: '<style>body{font-family:system-ui;background:#fff4d8;padding:20px}h1{color:#7b4fd6}</style>\n<h1>Hello, Semicolon!</h1>\n<p>Make this page your own.</p>', challenge: "Create a heading and a paragraph, then preview your design." }
};
let lang = "javascript", running = false;
const draftKey = language => "semicolon-playground-" + (currentAccess().user?.uid || "guest") + "-" + language;
function loadDraft() {
  lang = $("codeLanguage").value;
  try { $("playCode").value = localStorage.getItem(draftKey(lang)) ?? examples[lang].code; }
  catch { $("playCode").value = examples[lang].code; }
  $("playChallenge").textContent = examples[lang].challenge;
  $("playPreview").hidden = true; $("playOutput").hidden = false; $("playOutput").textContent = "Ready to run.";
}
function saveDraft() { try { localStorage.setItem(draftKey(lang), $("playCode").value); } catch {} }
$("codeLanguage").onchange = loadDraft; $("playCode").oninput = saveDraft;
$("resetPlay").onclick = () => { $("playCode").value = examples[lang].code; saveDraft(); };
$("reviewCode").onclick = () => { location.hash = "tutor"; $("bitMode").value = "code-review"; $("bitQuestion").value = $("playCode").value.slice(0, 2500); $("bitQuestion").focus(); };
async function execute(check = false) {
  if (running) return;
  const code = $("playCode").value, language = lang;
  if (language === "html") {
    // No JavaScript or external network requests in the preview frame.
    $("playPreview").srcdoc = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'">' + code;
    $("playPreview").hidden = false; $("playOutput").hidden = true;
    if (check) {
      const doc = new DOMParser().parseFromString(code, "text/html");
      $("playStatus").textContent = doc.querySelector("h1,h2,h3") && doc.querySelector("p") ? "Challenge complete! Heading and paragraph found." : "Add both a heading and a paragraph.";
    } else $("playStatus").textContent = "HTML / CSS preview ready.";
    return;
  }
  running = true;
  for (const id of ["runPlay", "checkPlay", "codeLanguage", "resetPlay"]) $(id).disabled = true;
  $("playOutput").hidden = false; $("playPreview").hidden = true; $("playOutput").textContent = "Running…";
  try {
    const result = await runCode({ lang: language, code, mode: "run" }, { onStatus: status => { $("playStatus").textContent = status; } });
    $("playOutput").textContent = result.stdout + (result.error ? "\n" + result.error.type + ": " + result.error.message : "") || "(No output)";
    $("playStatus").textContent = check ? (!result.error && result.stdout.trim() === "42" ? "Challenge complete!" : "Try again. The expected output is 42.") : (result.error ? "Run finished with an error." : "Run complete.");
  } catch { $("playOutput").textContent = "Code runner unavailable. Try again."; }
  finally { running = false; for (const id of ["runPlay", "checkPlay", "codeLanguage", "resetPlay"]) $(id).disabled = false; }
}
$("runPlay").onclick = () => execute(); $("checkPlay").onclick = () => execute(true); loadDraft();

// Signed-in discussions. Writes go through a rate-limited server function;
// only aliases, not email addresses or account IDs, are shared.
let stopPosts, sdk, alias = "", activeUser;
async function myAlias(uid) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(uid));
  return "Learner " + Array.from(new Uint8Array(hash).slice(0, 3), value => value.toString(16).padStart(2, "0")).join("").toUpperCase();
}
const message = value => { $("communityStatus").textContent = value; };
async function communityAction(payload) {
  try { await callCommunity(payload); message(payload.action === "report" ? "Reported to the admin." : "Saved."); return true; }
  catch (error) { message(error.message || "Could not save. Check your connection."); return false; }
}
function moderationButtons(postId, row, replyId = "") {
  const actions = document.createElement("div"); actions.className = "upgrade-flex";
  const report = document.createElement("button"); report.type = "button"; report.textContent = "Report";
  report.onclick = () => communityAction({ action: "report", postId, replyId }); actions.append(report);
  if (row.alias === alias) {
    const remove = document.createElement("button"); remove.type = "button"; remove.textContent = "Delete";
    remove.onclick = () => { if (confirm("Delete this message?")) void communityAction({ action: "remove", postId, replyId }); }; actions.append(remove);
  }
  return actions;
}
async function loadReplies(postId, container) {
  container.textContent = "Loading replies…";
  try {
    const query = sdk.query(sdk.ref(sdk.db, "community/replies/" + postId), sdk.orderByChild("createdAt"), sdk.limitToLast(30));
    const snap = await sdk.get(query); container.replaceChildren();
    snap.forEach(child => {
      const row = child.val(), div = document.createElement("div"); div.className = "upgrade-post";
      div.innerHTML = "<small>" + esc(row.alias) + "</small><p>" + esc(row.body) + "</p>";
      div.append(moderationButtons(postId, row, child.key)); container.append(div);
    });
    if (!container.children.length) container.textContent = "No replies yet.";
  } catch { container.textContent = "Could not load replies."; }
}
function drawPosts(snapshot) {
  const host = $("communityPosts"), rows = [];
  snapshot.forEach(child => rows.push([child.key, child.val()])); host.replaceChildren();
  if (!rows.length) { host.textContent = "No discussions yet. Start one!"; return; }
  for (const [id, row] of rows.reverse()) {
    const post = document.createElement("article"); post.className = "upgrade-post";
    post.innerHTML = "<h3>" + esc(row.topic) + "</h3><small>" + esc(row.alias) + " · " + new Date(row.createdAt).toLocaleDateString() + "</small><p>" + esc(row.body) + "</p>";
    post.append(moderationButtons(id, row));
    const details = document.createElement("details"); details.innerHTML = '<summary>Replies</summary><div class="upgrade-list"></div><form><label class="upgrade-field">Reply<textarea maxlength="2000" required></textarea></label><button type="submit">Send reply</button></form>';
    const replies = details.querySelector("div"); details.ontoggle = () => { if (details.open) void loadReplies(id, replies); };
    details.querySelector("form").onsubmit = async event => {
      event.preventDefault(); const input = details.querySelector("textarea"); event.submitter.disabled = true;
      if (await communityAction({ action: "reply", postId: id, body: input.value.trim() })) { input.value = ""; await loadReplies(id, replies); }
      event.submitter.disabled = false;
    };
    post.append(details); host.append(post);
  }
}
$("communityForm").onsubmit = async event => {
  event.preventDefault(); event.submitter.disabled = true;
  if (await communityAction({ action: "post", topic: $("postTopic").value.trim(), body: $("postBody").value.trim() })) $("communityForm").reset();
  event.submitter.disabled = false;
};
onAccessChanged(async ({ status, user }) => {
  stopPosts?.(); stopPosts = null; activeUser = status === "user" ? user : null;
  $("communityPosts").textContent = "Sign in and connect to view discussions.";
  if (!activeUser) return;
  loadDraft();
  const account = activeUser;
  try {
    sdk = await siteDatabase(); alias = await myAlias(account.uid);
    if (account !== activeUser) return;
    const query = sdk.query(sdk.ref(sdk.db, "community/posts"), sdk.orderByChild("createdAt"), sdk.limitToLast(30));
    stopPosts = sdk.onValue(query, drawPosts, () => { $("communityPosts").textContent = "Discussions are unavailable right now."; });
  } catch { $("communityPosts").textContent = "Discussions are unavailable right now."; }
});
