import { currentAccess, onAccessChanged } from "../core/access.js";
import { siteDatabase, readSiteData, withSiteFallback } from "../core/site-data.js";
import { learningCall } from "../core/learning-api.js";
import { studyItems, saveStudyItem } from "../core/study-items.js";
import { learningCourses, readCourses } from "../data/site-courses.js";
import { blogPosts } from "../data/site-blog.js";
import { escapeMarkup as esc } from "../core/article.js";
import { readProgress, localDay } from "../core/progress.js";
import { dailyGoal, readAbout } from "../core/about.js";

const $ = id => document.getElementById(id);
const tabs = ["search", "notes", "flashcards", "notifications", "portfolio"];
const activeTab = () => tabs.includes(location.hash.slice(1)) ? location.hash.slice(1) : "search";
function route() {
  const tab = activeTab(), allowed = tab === "search" || currentAccess().status === "user";
  for (const id of tabs) {
    $(id).hidden = id !== tab || !allowed;
    const link = document.querySelector('.upgrade-tabs a[href="#' + id + '"]');
    if (id === tab) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
  }
  $("studySignIn").hidden = allowed || currentAccess().status === "checking";
}
window.addEventListener("hashchange", route); route();
const pages = [["Home", "index.html"], ["Learning Programs", "programs.html"], ["About Us", "about.html"], ["How It Works", "how-it-works.html"], ["The Lab", "lab.html"], ["Learning Studio", "studio.html"], ["Team", "team.html"], ["Contact", "contact.html"], ["Join the Team", "join-team.html"], ["Verify a certificate", "verify-certificate.html"]].map(([title, href]) => ({ title, href, type: "Page" }));
let index = [...pages];
const params = new URLSearchParams(location.search);
$("studySignIn").querySelector("a").href = "login.html?mode=signin&next=" + encodeURIComponent("study.html" + location.hash);
$("globalSearch").value = params.get("q") || "";
function search() {
  const query = $("globalSearch").value.trim().toLocaleLowerCase(), type = $("searchType").value;
  const matches = index.filter(item => (type === "all" || item.type === type) && (item.title + " " + (item.detail || "")).toLocaleLowerCase().includes(query));
  $("searchStatus").textContent = matches.length + " results" + (matches.length > 80 ? " · showing first 80" : "");
  $("searchResults").innerHTML = matches.slice(0, 80).map(item => '<li><a href="' + esc(item.href) + '"><b>' + esc(item.title) + '</b></a><small> · ' + esc(item.type) + (item.detail ? " · " + esc(item.detail.slice(0, 120)) : "") + '</small></li>').join("") || "<li>No results found.</li>";
}
$("globalSearch").oninput = search; $("searchType").onchange = search;
async function buildIndex() {
  const [records, content, blog] = await Promise.all([withSiteFallback(readCourses(), null), withSiteFallback(readSiteData("learningContentIndex"), {}), withSiteFallback(readSiteData("blogPosts"), null)]);
  const courses = learningCourses(records).filter(c => !c.archived);
  index = [...pages, ...courses.flatMap(c => [{ type: "Course", title: c.name, detail: c.desc, href: c.link }, ...(c.L || []).map((lesson, i) => ({ type: "Lesson", title: lesson.n, detail: c.name, href: "learn.html?lesson=" + i + "#" + c.slug }))])];
  for (const [id, record] of Object.entries(content || {})) {
    try { const meta = JSON.parse(record.meta); if (meta.status !== "published") continue; index.push({ type: meta.type === "book" ? "Book" : meta.type === "course" ? "Course" : "Program", title: meta.title, detail: (meta.description || "") + " " + (meta.outline || ""), href: "content-viewer.html#" + encodeURIComponent(id) }); } catch {}
  }
  index.push(...blogPosts(blog).map(post => ({ type: "Article", title: post.title, detail: post.excerpt, href: "blog.html#" + post.id })));
  search();
}
search(); void buildIndex();

// Notes, bookmarks and flashcards are scoped to the signed-in account.
const safeLink = href => /^[a-z][a-z0-9-]*\.html(?:[?#][^\s]*)?$/.test(href || "") ? href : "";
function editItem(form, id, item) {
  for (const key of ["id", "kind", "title", "body", "answer", "href"]) if (form.elements[key]) form.elements[key].value = key === "id" ? id : item[key] || "";
  form.elements.title.focus();
}
function itemRow(id, item, form) {
  const row = document.createElement("li"); row.innerHTML = "<b data-no-i18n>" + esc(item.title) + "</b><p data-no-i18n class=\"study-text\">" + esc(item.body || (item.kind === "flashcard" ? item.answer : "")) + "</p>";
  const href = safeLink(item.href);
  if (href) { const link = document.createElement("a"); link.href = href; link.textContent = "Open learning item"; row.append(link); }
  const actions = document.createElement("div"); actions.className = "upgrade-flex";
  const edit = document.createElement("button"); edit.type = "button"; edit.className = "btn ghost"; edit.textContent = "Edit"; edit.onclick = () => editItem(form, id, item);
  const remove = document.createElement("button"); remove.type = "button"; remove.className = "btn ghost"; remove.textContent = "Delete"; remove.onclick = () => { if (confirm("Delete this saved item?")) saveStudyItem({ id, ...item, deleted: true }); };
  actions.append(edit, remove); row.append(actions); return row;
}
let flashIndex = 0, cards = [];
function flashPractice() {
  $("flashReveal").hidden = $("flashNext").hidden = !cards.length;
  if (!cards.length) { $("flashPractice").textContent = "Create a flashcard to begin practising."; return; }
  flashIndex %= cards.length;
  $("flashPractice").innerHTML = "<small>" + (flashIndex + 1) + " / " + cards.length + "</small><h3 data-no-i18n>" + esc(cards[flashIndex][1].title) + "</h3><p data-no-i18n id=\"revealedAnswer\" class=\"study-text\" hidden>" + esc(cards[flashIndex][1].answer) + "</p>";
}
$("flashReveal").onclick = () => { if ($("revealedAnswer")) $("revealedAnswer").hidden = false; };
$("flashNext").onclick = () => { flashIndex++; flashPractice(); };
function drawItems() {
  const items = Object.entries(studyItems()).filter(([, item]) => !item.deleted).sort((a, b) => b[1].at - a[1].at);
  cards = items.filter(([, item]) => item.kind === "flashcard");
  const notes = items.filter(([, item]) => item.kind !== "flashcard");
  $("notesList").replaceChildren(...notes.map(([id, item]) => itemRow(id, item, $("noteForm"))));
  $("flashList").replaceChildren(...cards.map(([id, item]) => itemRow(id, item, $("flashForm"))));
  if (!notes.length) $("notesList").textContent = "No saved notes or bookmarks yet.";
  if (!cards.length) $("flashList").textContent = "No flashcards yet.";
  flashPractice();
}
function wireForm(id, kind, statusId) {
  const form = $(id);
  form.onsubmit = event => {
    event.preventDefault(); const data = Object.fromEntries(new FormData(form));
    if (!data.title.trim()) return;
    if (data.href && !safeLink(data.href)) { $(statusId).textContent = "Use a Semicolon page link."; return; }
    try { saveStudyItem({ ...data, kind: kind || data.kind }); form.reset(); form.elements.id.value = ""; $(statusId).textContent = "Saved on this device; synced when connected."; }
    catch (error) { $(statusId).textContent = error.message; }
  };
}
wireForm("noteForm", null, "noteStatus"); wireForm("flashForm", "flashcard", "flashStatus");
$("noteCancel").onclick = () => { $("noteForm").reset(); $("noteForm").elements.id.value = ""; };
$("flashCancel").onclick = () => { $("flashForm").reset(); $("flashForm").elements.id.value = ""; };
if (activeTab() === "notes") {
  $("noteForm").elements.title.value = params.get("title") || "";
  $("noteForm").elements.href.value = safeLink(params.get("href")) || "";
  if (params.get("kind") === "bookmark") $("noteForm").elements.kind.value = "bookmark";
}
window.addEventListener("semicolon:study-items", drawItems);
window.addEventListener("semicolon:study-sync-error", () => { $("noteStatus").textContent = "Saved locally. Account sync will retry when connected."; });
drawItems();

let notifications = {}, read = {}, verified = {}, portfolio = null, issued = {}, unsubscribe, currentUID;
let notice = null;
readSiteData("notice").then(value => { notice = value; drawNotifications(); }).catch(() => {});
function notificationRows() {
  const rows = { ...notifications };
  if (notice?.enabled && notice.text) rows["announcement-" + (notice.revision || 0)] = { title: "Announcement", body: notice.text, href: "index.html", at: 0 };
  if ((readProgress().days[localDay()] || 0) < dailyGoal()) rows["goal-" + localDay()] = { title: "Daily learning goal", body: "Keep learning to reach today's XP goal.", href: "learn.html", at: Date.now() };
  return Object.entries(rows).sort((a, b) => b[1].at - a[1].at);
}
async function markRead(ids) {
  const uid = currentUID; if (!uid) return;
  try { const sdk = await siteDatabase(); if (uid !== currentUID) return; await sdk.update(sdk.ref(sdk.db, "users/" + uid + "/notificationRead"), Object.fromEntries(ids.map(id => [id, true]))); }
  catch { $("notificationStatus").textContent = "Unable to update notifications. Try again."; }
}
function drawNotifications() {
  if (!currentUID) return;
  const rows = notificationRows();
  $("notificationCount").textContent = String(rows.filter(([id]) => !read[id]).length || "");
  $("notificationList").replaceChildren(...rows.map(([id, record]) => {
    const item = document.createElement("li"); item.innerHTML = '<b>' + esc(record.title) + (read[id] ? "" : " •") + '</b><p>' + esc(record.body) + '</p>';
    const href = safeLink(record.href);
    if (href) { const link = document.createElement("a"); link.href = href; link.textContent = "Open"; item.append(link); }
    if (!read[id]) { const mark = document.createElement("button"); mark.type = "button"; mark.className = "btn ghost"; mark.textContent = "Mark as read"; mark.onclick = () => markRead([id]); item.append(mark); }
    return item;
  }));
  if (!rows.length) $("notificationList").textContent = "No notifications yet.";
}
$("readAll").onclick = () => markRead(notificationRows().filter(([id]) => !read[id]).map(([id]) => id));
function drawPortfolio(fill = false) {
  $("verifiedSummary").innerHTML = '<p class="upgrade-stat">' + (verified.xp || 0) + ' verified XP</p><ul class="upgrade-list">' + Object.values(issued).map(c => '<li><a href="verify-certificate.html#' + encodeURIComponent(c.id) + '">' + esc(c.title) + '</a></li>').join("") + '</ul><a class="btn ghost" href="assessment.html">Final assessments</a>';
  $("withdrawPortfolio").hidden = !portfolio; $("portfolioLink").hidden = !portfolio;
  if (portfolio) $("portfolioLink").href = "public-portfolio.html#" + encodeURIComponent(portfolio.id);
  if (fill) {
    const fields = $("portfolioForm").elements;
    fields.name.value = portfolio?.name || readAbout()?.name || "";
    fields.bio.value = portfolio?.bio || "";
    fields.projects.value = (portfolio?.projects || []).map(item => item.title + " | " + item.url).join("\n");
  }
}
$("portfolioForm").onsubmit = async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  const projects = data.projects.split("\n").filter(line => line.trim()).slice(0, 8).map(line => { const [title, url] = line.split("|").map(part => part.trim()); return { title, url }; });
  if (projects.some(item => !item.title || !/^https:\/\//i.test(item.url || ""))) { $("portfolioStatus").textContent = "Enter each project title and a valid HTTPS link."; return; }
  event.submitter.disabled = true;
  try { await learningCall("publishPortfolio", { publish: true, name: data.name, bio: data.bio, projects }); $("portfolioStatus").textContent = "Portfolio published. Share your public link."; }
  catch (error) { $("portfolioStatus").textContent = error.message || "Could not publish."; }
  finally { event.submitter.disabled = false; }
};
$("withdrawPortfolio").onclick = async () => {
  if (!confirm("Unpublish your public portfolio?")) return;
  try { await learningCall("publishPortfolio", { publish: false }); $("portfolioStatus").textContent = "Portfolio unpublished."; }
  catch (error) { $("portfolioStatus").textContent = error.message; }
};
onAccessChanged(async ({ status, user }) => {
  unsubscribe?.(); unsubscribe = null; currentUID = status === "user" ? user.uid : null;
  notifications = {}; read = {}; verified = {}; portfolio = null; issued = {}; route(); drawItems(); drawPortfolio(true);
  if (!currentUID) return;
  const uid = currentUID;
  try {
    const sdk = await siteDatabase(); if (uid !== currentUID) return;
    const stops = [];
    const watch = (field, apply) => stops.push(sdk.onValue(sdk.ref(sdk.db, "users/" + uid + "/" + field), snap => { if (uid === currentUID) apply(snap.val()); }, () => {}));
    watch("notifications", value => { notifications = value || {}; drawNotifications(); });
    watch("notificationRead", value => { read = value || {}; drawNotifications(); });
    watch("verifiedProgress", value => { verified = value || {}; drawPortfolio(); });
    watch("issuedCertificates", value => { issued = value || {}; drawPortfolio(); });
    watch("portfolio", value => { portfolio = value; drawPortfolio(true); });
    unsubscribe = () => stops.forEach(stop => stop());
  } catch {}
});
