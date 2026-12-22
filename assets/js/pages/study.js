import { currentAccess, onAccessChanged } from "../core/access.js";
import { siteDatabase, readSiteData, withSiteFallback } from "../core/site-data.js";
import { learningCall } from "../core/learning-api.js";
import { studyItems, saveStudyItem } from "../core/study-items.js";
import { learningCourses, readCourses } from "../data/site-courses.js";
import { blogPosts } from "../data/site-blog.js";
import { escapeMarkup as esc } from "../core/article.js";
import { readProgress, localDay } from "../core/progress.js";
import { dailyGoal, readAbout } from "../core/about.js";
import { listContentProgress } from "../core/content-progress.js";
import { translateLearningNodes } from "../core/learning-translation.js";
import { askBit } from "../core/tutor.js";

const $ = id => document.getElementById(id);
const tabs = ["search", "notes", "flashcards", "notifications", "portfolio", "cohort", "career"];
const activeTab = () => tabs.includes(location.hash.slice(1)) ? location.hash.slice(1) : "search";
function route() {
  const access = currentAccess(), tab = activeTab(), allowed = tab === "search" || access.status === "user" || (access.status === "admin" && access.role === "instructor");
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
window.addEventListener("semicolon:content-progress", () => drawPortfolioProjects());
window.addEventListener("storage", event => { if (event.key?.startsWith("semicolon-content-completion-")) drawPortfolioProjects(); });
drawItems();

let notifications = {}, read = {}, verified = {}, portfolio = null, issued = {}, projectReviews = {}, unsubscribe, currentUID;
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
function completedPortfolioProjects() {
  if (!currentUID) return [];
  return Object.entries(listContentProgress(currentUID)).flatMap(([contentId, state]) => Object.entries(state.projects || {}).filter(([, project]) => project.completed === true).map(([projectId, project]) => ({
    id: contentId + "/" + projectId, contentId, projectId, review: (() => { const record = projectReviews[contentId]?.[projectId] || {}; return { teacher: record.teacherReview || (record.rubric ? record : null), peerCount: Object.keys(record.peerReviews || {}).length }; })(), title: project.title || "Learning project", contentTitle: project.contentTitle || "Semicolon learning", skills: project.skills || [], url: /^https:\/\//i.test(project.resourceUrl || "") ? project.resourceUrl : ""
  })));
}
function drawPortfolioProjects() {
  const host = $("portfolioCompletedProjects"); if (!host) return;
  const completed = completedPortfolioProjects();
  if (!completed.length) { host.innerHTML = '<p class="upgrade-muted">Complete a learning project to add it to your portfolio here.</p>'; return; }
  host.innerHTML = '<h3>Completed learning projects</h3>' + completed.map((project, index) => '<label class="upgrade-field"><input type="checkbox" data-completed-project="' + index + '" checked> <b>' + esc(project.title) + '</b><small>' + esc(project.contentTitle) + (project.skills.length ? ' · ' + project.skills.map(esc).join(', ') : '') + (project.review.teacher ? ' · Teacher reviewed · ' + Object.values(project.review.teacher.rubric || {}).reduce((sum, score) => sum + Number(score || 0), 0) + '/16' : project.review.peerCount ? ' · Peer reviewed' : ' · Not reviewed yet') + (project.review.peerCount ? ' · ' + project.review.peerCount + ' peer reviews' : '') + '</small></label>').join("");
  void translateLearningNodes(host);
}
function drawPortfolio(fill = false) {
  drawPortfolioProjects();
  $("verifiedSummary").innerHTML = '<p class="upgrade-stat">' + (verified.xp || 0) + ' verified XP</p><ul class="upgrade-list">' + Object.values(issued).map(c => '<li><a href="verify-certificate.html#' + encodeURIComponent(c.id) + '">' + esc(c.title) + '</a></li>').join("") + '</ul><a class="btn ghost" href="assessment.html">Final assessments</a>';
  $("withdrawPortfolio").hidden = !portfolio || portfolio.published === false; $("portfolioLink").hidden = !portfolio || portfolio.published === false;
  if (portfolio) $("portfolioLink").href = "public-portfolio.html#" + encodeURIComponent(portfolio.id);
  if (fill) {
    const fields = $("portfolioForm").elements;
    fields.name.value = portfolio?.name || readAbout()?.name || "";
    fields.bio.value = portfolio?.bio || "";
    fields.projects.value = (portfolio?.projects || []).filter(item => item.source !== "completed-learning").map(item => item.title + (item.url ? " | " + item.url : "")).join("\n");
  }
}
$("portfolioForm").onsubmit = async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  const automatic = completedPortfolioProjects(), selected = [...$("portfolioCompletedProjects").querySelectorAll("[data-completed-project]:checked")].map(input => automatic[Number(input.dataset.completedProject)]).filter(Boolean).map(project => ({ title: project.title, url: project.url, skills: project.skills, source: "completed-learning", contentId: project.contentId, projectId: project.projectId }));
  const manual = data.projects.split("\n").filter(line => line.trim()).slice(0, 8).map(line => { const [title, url] = line.split("|").map(part => part.trim()); return { title, url, skills: [], source: "learner-link" }; });
  const projects = [...selected, ...manual].slice(0, 8);
  if (selected.length + manual.length > 8 || manual.some(item => !item.title || !/^https:\/\//i.test(item.url || ""))) { $("portfolioStatus").textContent = "Extra project links need a title and HTTPS URL; select up to 8 projects total."; return; }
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

// Private mentor-led cohort, with all writes validated by the callable endpoint.
let cohort = null;
const cohortStatus = value => { $(cohort ? "cohortGroupStatus" : "cohortStatus").textContent = value || ""; };
function drawCohort() {
  $("cohortSetup").hidden = !!cohort; $("cohortView").hidden = !cohort;
  if (!cohort) { $("peerReviewCard").hidden = true; return; }
  $("cohortName").textContent = cohort.name; $("cohortCode").textContent = cohort.code;
  const myRole = cohort.members.find(member => member.uid === currentUID)?.role;
  $("cohortRole").textContent = myRole === "teacher" ? "Teacher" : myRole === "mentor" ? "Mentor" : "Learner";
  const mine = cohort.members.find(member => member.uid === currentUID); $("cohortGoalForm").elements.goal.value = mine?.goal || 100;
  $("cohortMentorTools").hidden = !["mentor", "teacher"].includes(mine?.role);
  $("cohortMembers").innerHTML = cohort.members.map(member => '<li><b>' + esc(member.name) + '</b><small> · ' + (member.weekXP || 0) + '/' + member.goal + ' XP this week' + (member.role === "mentor" ? ' · mentor' : member.role === "teacher" ? ' · teacher' : '') + '</small></li>').join("");
  const challenge = cohort.challenge;
  $("cohortChallenge").innerHTML = challenge ? '<h4>' + esc(challenge.title) + '</h4><p>' + esc(challenge.description || "") + '</p><p>' + (challenge.completed || 0) + '/' + cohort.members.length + ' members complete</p>' : '<p>No group challenge is set this week yet.</p>';
  $("cohortComplete").hidden = !challenge || !!challenge.done; $("cohortComplete").textContent = challenge?.done ? "Completed ✓" : "Mark challenge complete";
  $("classAssignments").innerHTML = (cohort.assignments || []).length ? cohort.assignments.map(item => '<li><b>' + esc(item.title) + '</b><small> · Due ' + new Date(item.dueAt).toLocaleDateString() + ' · ' + item.completed + '/' + item.total + ' submitted</small><p>' + esc(item.description || "") + '</p>' + (!item.done && !["teacher", "mentor"].includes(myRole) ? '<button type="button" class="btn ghost" data-complete-assignment="' + esc(item.id) + '">Mark done</button>' : item.done ? '<small>' + (item.late ? 'Completed late' : 'Completed') + ' ✓</small>' : '') + '</li>').join("") : '<li>No assignments yet.</li>';
  $("classAssignments").querySelectorAll("[data-complete-assignment]").forEach(button => button.onclick = () => void cohortAction({ action: "assignmentComplete", assignmentId: button.dataset.completeAssignment }, "Assignment marked complete."));
  $("cohortFeedbackForm").elements.member.replaceChildren(...cohort.members.filter(member => member.uid !== currentUID).map(member => new Option(member.name, member.uid)));
  const reviewOptions = cohort.reviewQueue || [];
  $("projectReviewForm").elements.project.replaceChildren(...reviewOptions.map(project => new Option(project.name + " · " + project.title, [project.uid, project.contentId, project.projectId].join("|"))));
  const showSubmission = () => {
    const [target, contentId, projectId] = $("projectReviewForm").elements.project.value.split("|");
    const item = reviewOptions.find(project => project.uid === target && project.contentId === contentId && project.projectId === projectId);
    $("projectReviewSubmission").innerHTML = item ? '<p><b>' + esc(item.contentTitle) + '</b>' + (item.skills?.length ? '<small> · ' + item.skills.map(esc).join(", ") + '</small>' : '') + '</p><p>' + esc(item.response || "No written submission.") + '</p>' + (/^https:\/\//i.test(item.resourceUrl || "") ? '<a href="' + esc(item.resourceUrl) + '" target="_blank" rel="noopener noreferrer">Open submitted resource</a>' : '') : "";
  };
  showSubmission(); $("projectReviewForm").elements.project.onchange = () => { const form = $("projectReviewForm"); for (const key of ["problemSolving", "quality", "documentation", "reflection"]) form.elements[key].value = ""; form.elements.feedback.value = ""; showSubmission(); };
  $("projectReviewForm").hidden = !["mentor", "teacher"].includes(myRole) || !reviewOptions.length;
  const peerOptions = cohort.peerQueue || [];
  $("peerReviewForm").elements.project.replaceChildren(...peerOptions.map(project => new Option(project.name + " · " + project.title, [project.uid, project.contentId, project.projectId].join("|"))));
  $("peerReviewCard").hidden = !peerOptions.length;
  const showPeerSubmission = () => {
    const [target, contentId, projectId] = $("peerReviewForm").elements.project.value.split("|");
    const item = peerOptions.find(project => project.uid === target && project.contentId === contentId && project.projectId === projectId);
    $("peerReviewSubmission").innerHTML = item ? '<p><b>' + esc(item.contentTitle) + '</b>' + (item.skills?.length ? '<small> · ' + item.skills.map(esc).join(", ") + '</small>' : '') + '</p><p>' + esc(item.response || "No written submission.") + '</p>' + (/^https:\/\//i.test(item.resourceUrl || "") ? '<a href="' + esc(item.resourceUrl) + '" target="_blank" rel="noopener noreferrer">Open submitted resource</a>' : '') : "";
  };
  showPeerSubmission(); $("peerReviewForm").elements.project.onchange = () => { const form = $("peerReviewForm"); for (const key of ["problemSolving", "quality", "documentation", "reflection"]) form.elements[key].value = ""; form.elements.feedback.value = ""; showPeerSubmission(); };
  const ownReviews = Object.entries(projectReviews).flatMap(([contentId, values]) => Object.entries(values || {}).flatMap(([projectId, record]) => [
    ...(record.teacherReview ? [{ contentId, projectId, type: "Teacher", ...record.teacherReview }] : record.rubric ? [{ contentId, projectId, type: "Teacher", ...record }] : []),
    ...Object.values(record.peerReviews || {}).map(review => ({ contentId, projectId, type: "Peer", ...review }))
  ])).sort((a, b) => b.at - a.at);
  $("cohortReviews").innerHTML = ownReviews.length ? ownReviews.map(item => '<li><b>' + esc(item.reviewer) + ' · ' + item.type + ' review</b><small> · ' + Object.values(item.rubric || {}).reduce((sum, score) => sum + Number(score || 0), 0) + '/16 · ' + new Date(item.at).toLocaleDateString() + '</small><p>' + esc(item.feedback || "No written note.") + '</p></li>').join("") : '<li>No project reviews yet.</li>';
  $("cohortFeedback").innerHTML = cohort.feedback.length ? cohort.feedback.map(item => '<li><b>' + esc(item.from) + '</b><small> · ' + new Date(item.at).toLocaleDateString() + '</small><p>' + esc(item.text) + '</p></li>').join("") : '<li>No mentor feedback yet.</li>';
}
async function refreshCohort() {
  if (!currentUID) { cohort = null; drawCohort(); return; }
  try { const result = await learningCall("cohortAction", { action: "get" }); if (currentUID) { cohort = result.group || null; drawCohort(); } }
  catch (error) { cohortStatus(error.message || "Could not load your study group."); }
}
async function cohortAction(payload, done = "Saved.") {
  cohortStatus("Saving…");
  try { const result = await learningCall("cohortAction", payload); if (["create", "join"].includes(payload.action)) await refreshCohort(); else { cohort = result.group || null; drawCohort(); } cohortStatus(done); return true; }
  catch (error) { cohortStatus(error.message || "Could not save. Try again."); return false; }
}
$("cohortCreateForm").onsubmit = event => { event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget)); void cohortAction({ action: "create", name: data.name.trim(), goal: Number(data.goal) }, "Study group created. Share the invite code with your learners."); };
$("cohortJoinForm").onsubmit = event => { event.preventDefault(); void cohortAction({ action: "join", code: event.currentTarget.elements.code.value.trim().toUpperCase() }, "You joined the study group."); };
$("cohortGoalForm").onsubmit = event => { event.preventDefault(); void cohortAction({ action: "goal", goal: Number(event.currentTarget.elements.goal.value) }, "Weekly goal saved."); };
$("cohortChallengeForm").onsubmit = event => { event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget)); void cohortAction({ action: "challenge", title: data.title.trim(), description: data.description.trim() }, "This week’s challenge is live."); };
$("classAssignmentForm").onsubmit = event => { event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget)); void cohortAction({ action: "assign", title: data.title.trim(), description: data.description.trim(), dueAt: new Date(data.due + "T23:59:59").getTime() }, "Assignment added to the class."); };
$("projectReviewForm").onsubmit = event => { event.preventDefault(); const form = event.currentTarget, [member, contentId, projectId] = form.elements.project.value.split("|"); void cohortAction({ action: "projectReview", member, contentId, projectId, rubric: Object.fromEntries(["problemSolving", "quality", "documentation", "reflection"].map(key => [key, Number(form.elements[key].value)])), feedback: form.elements.feedback.value.trim() }, "Rubric review saved.").then(saved => { if (saved) form.reset(); }); };
$("peerReviewForm").onsubmit = event => { event.preventDefault(); const form = event.currentTarget, [member, contentId, projectId] = form.elements.project.value.split("|"); void cohortAction({ action: "peerReview", member, contentId, projectId, rubric: Object.fromEntries(["problemSolving", "quality", "documentation", "reflection"].map(key => [key, Number(form.elements[key].value)])), feedback: form.elements.feedback.value.trim() }, "Peer review saved.").then(saved => { if (saved) form.reset(); }); };
$("cohortFeedbackForm").onsubmit = event => { event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget)); void cohortAction({ action: "feedback", member: data.member, text: data.feedback.trim() }, "Feedback sent."); event.currentTarget.elements.feedback.value = ""; };
$("cohortComplete").onclick = () => void cohortAction({ action: "complete" }, "Challenge completion saved.");
$("cohortLeave").onclick = () => { if (confirm("Leave this study group?")) void cohortAction({ action: "leave" }, "You left the study group."); };

const CAREER_STEPS = [
  ["foundations", "Finish a beginner course and practise explaining three core concepts."],
  ["git", "Create a GitHub repository; practise commits, branches, README files and pull requests."],
  ["projects", "Build two small projects, add screenshots and clear setup instructions, then publish them in your portfolio."],
  ["communication", "Prepare a one-page CV and three short stories about learning, teamwork and solving a problem."],
  ["interview", "Practise a technical explanation and a project walkthrough with Bit."],
  ["applications", "Choose suitable internships or entry-level roles and track each application." ]
];
let careerChecks = {};
function drawCareer() {
  $("careerChecklist").innerHTML = '<ol class="upgrade-list">' + CAREER_STEPS.map(([id, label]) => '<li><label class="upgrade-field"><input type="checkbox" data-career-step="' + id + '"' + (careerChecks[id] ? ' checked' : '') + '> ' + label + '</label></li>').join("") + '</ol><p>' + Object.values(careerChecks).filter(Boolean).length + '/' + CAREER_STEPS.length + ' steps complete</p>';
  $("careerChecklist").querySelectorAll("[data-career-step]").forEach(input => input.onchange = async () => {
    input.disabled = true;
    try { const result = await learningCall("careerAction", { action: "toggle", step: input.dataset.careerStep, done: input.checked }); careerChecks = result.checks || {}; drawCareer(); }
    catch (error) { input.checked = !input.checked; $("careerStatus").textContent = error.message || "Could not save this step."; input.disabled = false; }
  });
}
$("careerCoach").onclick = async () => {
  const answer = $("careerAnswer").value.trim(); if (!answer) { $("careerStatus").textContent = "Write a short answer first."; return; }
  const button = $("careerCoach"); button.disabled = true; $("careerStatus").textContent = "Bit is reviewing your answer…";
  try {
    const prompt = $("careerPrompt").value;
    const result = await askBit({ mode: "chat", course: "Career interview practice", question: "Interview prompt: " + prompt + "\nMy answer: " + answer + "\nGive concise, kind feedback: one strength, one specific improvement, and one follow-up question. Do not invent work experience for me.", lang: window.SemicolonLang?.lang || "en" });
    $("careerReply").hidden = false; $("careerReply").textContent = result.reply; $("careerStatus").textContent = "Interview practice complete.";
  } catch (error) { $("careerStatus").textContent = error.reason === "limit" ? "Daily AI limit reached." : "Bit could not review this answer. Try again."; }
  finally { button.disabled = false; }
};
onAccessChanged(async ({ status, user, role }) => {
  unsubscribe?.(); unsubscribe = null; currentUID = status === "user" || (status === "admin" && role === "instructor") ? user.uid : null;
  notifications = {}; read = {}; verified = {}; portfolio = null; issued = {}; projectReviews = {}; route(); drawItems(); drawPortfolio(true);
  if (!currentUID) return;
  const uid = currentUID;
  cohort = null; careerChecks = {}; drawCohort(); drawCareer();
  void refreshCohort();
  if (role === "user") learningCall("careerAction", { action: "get" }).then(result => { if (uid === currentUID) { careerChecks = result.checks || {}; drawCareer(); } }).catch(() => {});
  try {
    const sdk = await siteDatabase(); if (uid !== currentUID) return;
    const stops = [];
    const watch = (field, apply) => stops.push(sdk.onValue(sdk.ref(sdk.db, "users/" + uid + "/" + field), snap => { if (uid === currentUID) apply(snap.val()); }, () => {}));
    watch("notifications", value => { notifications = value || {}; drawNotifications(); });
    watch("notificationRead", value => { read = value || {}; drawNotifications(); });
    watch("verifiedProgress", value => { verified = value || {}; drawPortfolio(); });
    watch("issuedCertificates", value => { issued = value || {}; drawPortfolio(); });
    watch("projectReviews", value => { projectReviews = value || {}; drawPortfolio(); drawCohort(); });
    watch("portfolio", value => { portfolio = value; drawPortfolio(true); });
    unsubscribe = () => stops.forEach(stop => stop());
  } catch {}
});
