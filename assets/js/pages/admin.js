import { auth } from "../core/firebase.js";
import { signOut } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { onAccessChanged } from "../core/access.js";
import { canManageSite, canEditLearning, siteDatabase } from "../core/site-data.js";
import { bundledCurriculum, COURSE_LIMITS, LESSON_FIELDS, lessonArticle, listCourses, paragraph, validBundledLesson, validCurriculum } from "../data/site-courses.js";
import { decodeArticle } from "../core/article.js";
import { SITE_PAGES } from "../data/site-pages.js";
import { AGES, GOALS, ROLES, WORLDS } from "../core/about.js";
import { cleanProgress, labXP, localDay } from "../core/progress.js";
import { LAB_COPY, LAB_MODES, labModeEnabled } from "../data/lab-modes.js";
import { initLabEditor } from "./admin-lab.js";
import { articleEditor } from "./article-editor.js";
import { initBlogEditor } from "./admin-blog.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-functions.js";
import { app } from "../core/firebase.js";
import { uploadLearningMedia, listLearningMedia } from "../core/media.js";
import { initContentBuilder } from "./admin-content-builder.js";

const $ = id => document.getElementById(id);
const { db, ref, onValue, runTransaction, update, get, serverTimestamp, query, orderByChild, limitToLast } = await siteDatabase();
const coursePath = "siteContent/courses";
const courseForm = $("courseForm"), courseDialog = $("courseDialog"), modulesBox = $("courseModules");
const archiveDialog = $("archiveDialog");
const noticeForm = $("noticeForm"), pageForm = $("pageForm"), pageSelect = $("sitePage");
const labForm = $("labForm");
const labEditor = initLabEditor({ text, button, editorField, message, errorText, saveVersion });
const userForm = $("userForm"), userDialog = $("userDialog"), deleteUserDialog = $("deleteUserDialog");
let user, role, subscriptions = [], accessCheck = 0;
let records, courseEdit, readBundledEdits, toArchive, pages, notice, noticeRevision, pageRevision, pageRequest = 0;
let labSettings, labRevision;
let userRecords, userEmails, editingUser, deletingUser, submissionRecords, contentIndex;
let accountRequestRecords = {};
const communityModerate = httpsCallable(getFunctions(app, "us-central1"), "communityAction");
const productionHealth = httpsCallable(getFunctions(app, "us-central1"), "getProductionHealth", { timeout: 20000 });
const contentWorkflow = httpsCallable(getFunctions(app, "us-central1"), "contentWorkflow", { timeout: 30000 });

async function readHostingRelease() {
  const response = await fetch(new URL(`release.json?check=${Date.now()}`, location.href), { cache: "no-store" });
  if (!response.ok) throw new Error("Hosting release stamp unavailable.");
  const release = await response.json();
  if (!release?.release || !/^[a-f0-9]{64}$/.test(release.sourceFingerprint || "")) throw new Error("Hosting release stamp is invalid.");
  $("releaseVersionStatus").textContent = `Deployed Hosting: ${release.release} · source ${release.sourceFingerprint.slice(0, 12)} · built ${new Date(release.builtAt).toLocaleString()}`;
  return release;
}

async function smokeHostingAssets() {
  const routes = ["index.html", "learn.html", "content-viewer.html", "play.html", "profile.html", "study.html"];
  const modules = ["assets/js/pages/learn.js", "assets/js/core/progress.js", "assets/js/core/sync.js", "assets/js/pages/content-viewer.js", "assets/js/pages/play-hub.js", "assets/js/pages/account-controls.js", "assets/js/core/firebase.js"];
  const checks = await Promise.all([...routes, ...modules].map(async path => {
    const response = await fetch(new URL(path, location.href), { cache: "no-store" });
    return [path, response.ok ? "ok" : `HTTP ${response.status}`];
  }));
  const failed = checks.filter(([, result]) => result !== "ok");
  if (failed.length) throw new Error("Hosting smoke-check failed: " + failed.map(([path, result]) => `${path} (${result})`).join(", "));
  return { routes: routes.length, modules: modules.length };
}

void readHostingRelease().catch(() => { $("releaseVersionStatus").textContent = "Hosting release stamp unavailable. Deploy Hosting with the release preflight enabled."; });

$("checkProductionHealth")?.addEventListener("click", async event => {
  const button = event.currentTarget, status = $("productionHealthStatus");
  button.disabled = true; status.textContent = "Checking learner pages, Firebase services and deployed build parity…";
  try {
    const [hosting, smoke, response] = await Promise.all([readHostingRelease(), smokeHostingAssets(), productionHealth()]);
    const data = response.data || {};
    const parity = hosting.sourceFingerprint === data.sourceFingerprint;
    const rulesParity = hosting.rulesFingerprint === data.rulesFingerprint && hosting.storageRulesFingerprint === data.storageRulesFingerprint;
    const projectParity = hosting.projectId === data.projectId && hosting.projectId === app.options.projectId;
    const lines = [
      `Learner routes/assets: ${smoke.routes} routes + ${smoke.modules} modules ok`,
      `Functions: ${data.release || "unknown"} · ${data.functionRevision || "revision unknown"}`,
      `Firebase project: ${projectParity ? hosting.projectId : "MISMATCH"}`,
      `Hosting/Functions source: ${parity ? "match" : "MISMATCH"}`,
      `Rules config artifact: ${rulesParity ? "match" : "MISMATCH"}`,
      ...Object.entries(data.checks || {}).map(([name, value]) => `${name}: ${value}`)
    ];
    status.textContent = lines.join(" · ");
    status.dataset.state = parity && rulesParity && projectParity && data.healthy ? "ok" : "warning";
    const operations = data.operations || {}, ageHours = Number.isFinite(operations.backupAgeMs) ? Math.floor(operations.backupAgeMs / 3600000) : null;
    $("operationsStatus").textContent = `Database backup: ${operations.backupStatus || "unknown"}${ageHours === null ? "" : ` · ${ageHours}h ago`}${operations.monitorCheckedAt ? ` · monitor checked ${new Date(operations.monitorCheckedAt).toLocaleString()}` : " · hourly monitor has not run yet"}`;
    $("operationsStatus").dataset.state = ["fresh", "not-run"].includes(operations.backupStatus) ? "ok" : "warning";
  } catch (error) {
    status.textContent = /permission/i.test(`${error?.code || ""} ${error?.message || ""}`)
      ? "Release smoke-check requires the admin role and deployed health function."
      : error?.message || "Release smoke-check unavailable. Confirm Hosting and Cloud Functions deployment.";
    status.dataset.state = "error";
  } finally { button.disabled = false; }
});
const contentBuilder = initContentBuilder({ db, ref, onValue, get, role: () => role, uid: () => user?.uid, workflow: data => contentWorkflow(data).then(result => result.data) });
const articleReaders = new WeakMap();
let projectReader;
const blogEditor = initBlogEditor({ addOptions, button, courses: () => listCourses(records), errorText, message, saveVersion, text });

function text(tag, value, className) {
  const el = document.createElement(tag);
  el.textContent = value;
  if (className) el.className = className;
  return el;
}

function button(label, action) {
  const el = text("button", label, "admin-action");
  el.type = "button";
  el.onclick = action;
  return el;
}

function message(value, id = "adminMessage") {
  const el = $(id);
  el.textContent = value;
  el.hidden = !value;
}

function errorText(error) {
  return /permission/i.test(error?.code || "")
    ? "Firebase denied the change. Check your role and the published database rules."
    : (error?.message || "Could not reach Firebase. Try again.");
}

function addOptions(select, options) {
  select.replaceChildren(...options.map(([value, label]) => new Option(label, value)));
}

async function saveVersion(path, value, revision) {
  const result = await runTransaction(ref(db, path), current => {
    if ((current?.revision || 0) !== revision) return;
    return { ...value, revision: revision + 1 };
  }, { applyLocally: false });
  if (!result.committed) throw new Error("Another admin changed this while you were editing. Reload the latest version before saving again.");
  return result.snapshot.val();
}

const adminMenu = $("adminNavigation"), menuToggle = $("adminMenuToggle");
const mobileAdmin = matchMedia("(max-width: 740px)");
function positionSignOut() {
  const button = $("adminSignOut");
  const inMenu = mobileAdmin.matches;
  const destination = inMenu ? adminMenu : menuToggle.parentElement;
  if (button.parentElement !== destination) destination.append(button);
}
function setAdminMenu(open, focus = false) {
  adminMenu.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close admin menu" : "Open admin menu");
  if (focus) menuToggle.focus();
}
menuToggle.onclick = () => setAdminMenu(menuToggle.getAttribute("aria-expanded") !== "true");
adminMenu.addEventListener("click", event => { if (event.target.closest("a")) setAdminMenu(false); });
document.addEventListener("click", event => {
  if (!adminMenu.contains(event.target) && !menuToggle.contains(event.target)) setAdminMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") setAdminMenu(false, true);
});
mobileAdmin.addEventListener("change", () => { setAdminMenu(false); positionSignOut(); });

function drawAnalytics() {
  if (userRecords === undefined) return;
  const learners = Object.values(userRecords || {}).filter(record => record.role === "user");
  const progress = learners.map(record => cleanProgress(record.progress));
  const sevenDays = new Date(); sevenDays.setDate(sevenDays.getDate() - 6);
  const recent = localDay(sevenDays);
  const allSubmissions = Object.values(submissionRecords || {}).flatMap(users => Object.values(users || {}).flatMap(projects => Object.values(projects || {})));
  const customDone = learners.reduce((sum, record) => sum + Object.values(record.contentProgress || {}).reduce((count, item) => count + Object.values(item.lessons || {}).filter(lesson => lesson.done).length, 0), 0);
  const metrics = [
    ["Active learners (7 days)", progress.filter(p => p.last >= recent).length],
    ["Lessons completed", progress.reduce((n, p) => n + Object.values(p.done).reduce((sum, c) => sum + c, 0), 0) + customDone],
    ["Courses completed", progress.reduce((n, p) => n + Object.keys(p.completed).length, 0)],
    ["Lab challenges solved", progress.reduce((n, p) => n + Object.keys(p.lab).length, 0)],
    ["Projects awaiting review", allSubmissions.filter(item => item.status === "submitted").length],
    ["Total learning XP", progress.reduce((n, p) => n + p.xp, 0)]
  ];
  $("analyticsMetrics").replaceChildren(...metrics.map(([label, value]) => {
    const card = document.createElement("div"); card.className = "admin-summary";
    card.append(text("span", label), text("strong", value.toLocaleString())); return card;
  }));
  const rows = listCourses(records).filter(course => !course.archived).map(course => {
    const started = progress.filter(p => p.enrolled[course.key] || p.done[course.key]).length;
    const completed = progress.filter(p => (p.done[course.key] || 0) >= course.count).length;
    return { title: course.name, started, completed, dropOff: started ? Math.max(0, 100 - Math.round(completed / started * 100)) : 0 };
  });
  for (const [id, record] of Object.entries(contentIndex || {})) {
    let meta; try { meta = JSON.parse(record.meta); } catch { continue; }
    if (meta.status !== "published") continue;
    const states = learners.map(record => record.contentProgress?.[id]).filter(Boolean);
    const completed = states.filter(state => meta.lessonCount > 0 && Object.values(state.lessons || {}).filter(lesson => lesson.done).length >= meta.lessonCount).length;
    rows.push({ title: meta.title, started: states.length, completed, dropOff: states.length ? Math.max(0, 100 - Math.round(completed / states.length * 100)) : 0 });
  }
  rows.sort((a, b) => b.started - a.started);
  $("analyticsCourses").replaceChildren(...rows.map(row => {
    const li = document.createElement("li"), details = document.createElement("div");
    details.append(text("strong", row.title), text("small", row.started + " started · " + row.completed + " completed · " + row.dropOff + "% drop-off", "admin-status"));
    const meter = document.createElement("progress"); meter.max = Math.max(1, row.started); meter.value = row.completed; meter.setAttribute("aria-label", "Completion rate");
    li.append(details, meter, text("b", row.started ? Math.round(row.completed / row.started * 100) + "%" : "—")); return li;
  }));
}

async function drawReports(records) {
  const host = $("moderationReports");
  host.replaceChildren();
  for (const [postId, targets] of Object.entries(records || {})) {
    for (const [target, reports] of Object.entries(targets || {})) {
      const replyId = target === "post" ? "" : target;
      const li = document.createElement("li"); const details = document.createElement("div");
      details.append(text("strong", (replyId ? "Reply" : "Discussion") + " · " + Object.keys(reports || {}).length + " reports"));
      const body = text("small", "Loading message…", "admin-status"); details.append(body);
      const path = replyId ? "community/replies/" + postId + "/" + replyId : "community/posts/" + postId;
      get(ref(db, path)).then(snapshot => { body.textContent = snapshot.val()?.body || "Message already removed."; }).catch(() => { body.textContent = "Message could not load."; });
      const remove = button("Remove message", async () => {
        if (!confirm("Remove this reported message?")) return;
        remove.disabled = true;
        try { await communityModerate({ action: "remove", postId, replyId }); }
        catch (error) { message(errorText(error)); remove.disabled = false; }
      });
      li.append(details, remove); host.append(li);
    }
  }
  if (!host.children.length) host.append(text("li", "No community reports."));
}

const adminPanels = ["library", "analytics", "courses", "content-builder", "lab", "blog", "pages", "submissions", "community", "media", "audit", "users"];
const rolePanels = {
  admin: adminPanels,
  instructor: ["library", "courses", "content-builder", "lab", "submissions", "media"],
  editor: ["library", "content-builder", "blog", "pages", "media"],
  moderator: ["community"]
};
const roleLabels = { admin: "Super Admin", instructor: "Instructor", editor: "Editor", moderator: "Moderator", user: "User" };
function allowed(panel) { return (rolePanels[role] || []).includes(panel); }
function showPanel() {
  const panels = rolePanels[role] || adminPanels;
  const hash = location.hash.slice(1);
  const active = panels.includes(hash) ? hash : role === "admin" || !role ? "courses" : panels[0];
  for (const id of adminPanels) {
    $(id).hidden = id !== active;
    const link = document.querySelector(`.admin-nav a[href="#${id}"]`);
    link.hidden = !panels.includes(id);
    if (id === active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (active === "media" && allowed("media")) void loadMedia();
  if (active === "audit" && allowed("audit")) void loadAudit();
  message("");
}
function drawLibrary() {
  const host = $("libraryList"), search = $("librarySearch").value.trim().toLowerCase(), filter = $("libraryType").value;
  const courses = listCourses(records).map(course => ({
    key: course.key, title: course.name, type: "course", status: course.archived ? "Archived" : "Published", details: course.count + " lessons · " + course.level,
    edit: allowed("courses") ? () => openCourse(course) : null
  }));
  const content = Object.entries(contentIndex || {}).flatMap(([id, record]) => {
    let meta; try { meta = JSON.parse(record.meta); } catch { return []; }
    return [{ key: id, title: meta.title, type: meta.type, status: meta.status, details: (meta.lessonCount || 0) + " lessons · " + (meta.difficulty || "Self-paced"), edit: allowed("content-builder") ? () => { location.hash = "content-builder"; void contentBuilder.open(id); } : null }];
  });
  host.replaceChildren(...[...courses, ...content].filter(item => (filter === "all" || item.type === filter) && (item.title + " " + item.details + " " + item.status).toLowerCase().includes(search)).map(item => {
    const row = text("li", ""), info = text("div", "", "admin-user-info");
    info.append(text("strong", item.title), text("small", item.type + " · " + item.status + " · " + item.details, "admin-status"));
    row.append(info);
    if (item.edit) row.append(button("Edit", item.edit));
    return row;
  }));
  if (!host.children.length) host.append(text("li", "No learning content matches."));
}
$("librarySearch").oninput = drawLibrary; $("libraryType").onchange = drawLibrary;
let mediaRequest = 0;
async function loadMedia() {
  const request = ++mediaRequest; $("mediaStatus").textContent = "Loading media…";
  try {
    const files = await listLearningMedia();
    if (request !== mediaRequest || !allowed("media")) return;
    $("mediaList").replaceChildren(...files.map(file => {
      const row = text("li", ""), info = text("div", "", "admin-user-info");
      info.append(text("strong", file.name), text("small", file.type + " · " + Math.round(file.size / 1024) + " KB", "admin-status"));
      const copy = button("Copy URL", async () => { try { await navigator.clipboard.writeText(file.url); copy.textContent = "Copied"; } catch { prompt("Copy media URL", file.url); } });
      const open = text("a", "Open", "admin-action"); open.href = file.url; open.target = "_blank"; open.rel = "noopener noreferrer";
      row.append(info, copy, open); return row;
    }));
    $("mediaStatus").textContent = files.length + " reusable assets";
  } catch (error) { if (request === mediaRequest) $("mediaStatus").textContent = errorText(error); }
}
$("refreshMedia").onclick = loadMedia;
$("uploadMedia").onclick = async () => {
  const btn = $("uploadMedia"); btn.disabled = true;
  try { await uploadLearningMedia($("mediaFile").files?.[0], pct => { $("mediaStatus").textContent = "Uploading " + pct + "%"; }); $("mediaFile").value = ""; await loadMedia(); }
  catch (error) { $("mediaStatus").textContent = errorText(error); }
  finally { btn.disabled = false; }
};
async function loadAudit() {
  $("auditList").replaceChildren(text("li", "Loading audit logs…"));
  try {
    const snapshot = await get(query(ref(db, "auditLogs"), orderByChild("at"), limitToLast(100)));
    if (!allowed("audit")) return;
    const rows = Object.values(snapshot.val() || {}).sort((a, b) => b.at - a.at);
    $("auditList").replaceChildren(...rows.map(row => {
      const li = text("li", ""), info = text("div", "", "admin-user-info");
      info.append(text("strong", row.area + " · " + row.action), text("small", row.target + " · " + new Date(row.at).toLocaleString(), "admin-status"), text("small", "Actor: " + row.actor, "admin-status"));
      li.append(info); return li;
    }));
    if (!rows.length) $("auditList").append(text("li", "No audit logs yet."));
  } catch (error) { $("auditList").replaceChildren(text("li", errorText(error))); }
}
$("refreshAudit").onclick = loadAudit;

function drawSubmissions() {
  const list = $("submissionList"), query = $("submissionSearch").value.trim().toLowerCase(), filter = $("submissionStatus").value;
  const entries = Object.entries(submissionRecords || {}).flatMap(([contentId, users]) => Object.entries(users || {}).flatMap(([uid, projects]) => Object.entries(projects || {}).map(([projectId, record]) => ({ contentId, uid, projectId, ...record }))));
  const matches = entries.filter(item => (filter === "all" || item.status === filter) && (!query || `${item.contentTitle} ${item.projectTitle} ${item.studentName} ${item.uid} ${item.response}`.toLowerCase().includes(query)));
  $("submissionCount").textContent = `${matches.length} submission${matches.length === 1 ? "" : "s"}`;
  list.replaceChildren();
  if (!matches.length) { list.append(text("li", "No project submissions match these filters.")); return; }
  for (const item of matches.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")))) {
    const row = document.createElement("li"), info = document.createElement("div"), actions = document.createElement("div");
    info.className = "admin-user-info"; actions.className = "admin-submission-actions";
    info.append(text("strong", item.projectTitle || "Module project"), text("small", `${item.contentTitle || item.contentId} · ${item.studentName || item.uid}`, "admin-status"));
    if (item.response) info.append(text("p", item.response, "admin-submission-response"));
    if (item.resourceUrl) { const link = document.createElement("a"); link.href = item.resourceUrl; link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = "Open student resource"; info.append(link); }
    const status = document.createElement("select"); [["submitted", "Submitted"], ["reviewed", "Reviewed"]].forEach(([value, label]) => status.add(new Option(label, value))); status.value = item.status === "reviewed" ? "reviewed" : "submitted";
    const feedback = document.createElement("textarea"); feedback.rows = 2; feedback.placeholder = "Feedback for the student"; feedback.value = item.feedback || "";
    const save = button("Save review", async () => {
      save.disabled = true;
      try { await update(ref(db, `contentSubmissions/${item.contentId}/${item.uid}/${item.projectId}`), { status: status.value, feedback: feedback.value.trim(), reviewedAt: serverTimestamp() }); }
      catch (error) { message(errorText(error)); }
      finally { save.disabled = false; }
    });
    actions.append(status, feedback, save); row.append(info, actions); list.append(row);
  }
}

$("submissionSearch").oninput = drawSubmissions;
$("submissionStatus").onchange = drawSubmissions;
window.addEventListener("hashchange", showPanel);
showPanel();
$("adminHome").onclick = event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const dest = allowed("courses") ? "courses" : (rolePanels[role] || ["courses"])[0];
  if (location.hash !== "#" + dest) history.pushState(null, "", "#" + dest);
  showPanel();
  window.scrollTo({ top: 0, behavior: "instant" });
};

addOptions(courseForm.elements.world, CATALOG.map(world => [world.id, world.name]));
addOptions(pageSelect, Object.entries(SITE_PAGES).map(([key, [label]]) => [key, label]));

for (const [key, label] of Object.entries(LAB_MODES)) {
  const input = document.createElement("input");
  input.type = "checkbox";
  input.name = key;
  const option = text("label", label, "admin-toggle");
  option.prepend(input);
  $("labModes").append(option);
}
for (const [key, [label, fallback]] of Object.entries(LAB_COPY)) {
  const field = editorField(label, key, 300, "", key.endsWith("Intro") || key === "intro");
  field.lastElementChild.placeholder = fallback;
  $("labCopy").append(field);
}

for (const [key, , label] of WORLDS) {
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.value = key;
  const option = text("label", label, "admin-toggle");
  option.prepend(checkbox);
  $("userInterests").append(option);
}

function fillLabSettings() {
  for (const key of Object.keys(LAB_MODES)) labForm.elements[key].checked = labModeEnabled(labSettings, key);
  for (const key of Object.keys(LAB_COPY)) labForm.elements[key].value = labSettings?.copy?.[key] || "";
  labRevision = labSettings?.revision || 0;
}

labForm.onsubmit = async event => {
  event.preventDefault();
  if (!canManageSite(role)) return;
  const check = accessCheck;
  const modes = Object.fromEntries(Object.keys(LAB_MODES).map(key => [key, labForm.elements[key].checked]));
  const copy = Object.fromEntries(Object.keys(LAB_COPY).map(key => [key, labForm.elements[key].value.trim()]).filter(([, value]) => value));
  $("labFields").disabled = true;
  message("Saving Lab settings…");
  try {
    const saved = await saveVersion("siteContent/lab", { modes, ...(Object.keys(copy).length ? { copy } : {}) }, labRevision);
    if (check !== accessCheck) return;
    labSettings = saved;
    fillLabSettings();
    message("Lab settings saved.");
  } catch (error) {
    if (check === accessCheck) message(errorText(error));
  } finally {
    if (check === accessCheck) $("labFields").disabled = !canManageSite(role);
  }
};

function drawCourses() {
  if (records === undefined) return;
  const courses = listCourses(records).filter(course => !course.deleted);
  const archived = courses.filter(c => c.archived).length;
  $("courseCount").textContent = `${courses.length - archived} published · ${archived} archived`;
  const query = $("courseSearch").value.trim().toLowerCase();
  const status = $("courseStatus").value;
  const rows = courses.filter(c => (status === "all" || c.archived === (status === "archived")) &&
    `${c.name} ${c.world} ${c.level}`.toLowerCase().includes(query));
  $("courseList").replaceChildren(...rows.map(course => {
    const row = document.createElement("li");
    const title = text("div", "", "admin-course-name");
    const details = document.createElement("div");
    const category = CATALOG.find(world => world.id === course.world).name;
    details.append(text("strong", course.name), text("small", `${course.archived ? "Archived" : "Published"} · ${category} · ${course.count} lesson${course.count === 1 ? "" : "s"}`, "admin-status"));
    title.append(text("span", course.icon, "admin-course-icon"), details);
    const actions = text("div", "", "admin-row-actions");
    const remove = button("Delete", () => askArchive(course, true));
    remove.classList.add("admin-delete-course");
    actions.append(button("Edit", () => openCourse(course)), button(course.archived ? "Restore" : "Archive", () => askArchive(course)), remove);
    row.append(title, actions);
    return row;
  }));
  if (!rows.length) $("courseList").append(text("li", "No courses match your filters."));
}
$("courseSearch").oninput = drawCourses;
$("courseStatus").onchange = drawCourses;

function courseRecord(course) {
  const { name, icon, desc, world, level, archived, curriculum, edits, summaryVideo, projectTitle, projectArticle } = course;
  return { name, icon, desc, world, level, archived, ...(summaryVideo ? { summaryVideo } : {}), ...(projectTitle ? { projectTitle } : {}), ...(projectArticle ? { projectArticle } : {}), ...(curriculum ? { curriculum } : {}), ...(edits ? { edits } : {}) };
}

function editorField(label, name, max, value, multiline = false) {
  const field = text("label", label);
  const input = document.createElement(multiline ? "textarea" : "input");
  if (multiline) input.rows = 3;
  input.name = name;
  input.maxLength = max;
  input.value = value ?? "";
  field.append(input);
  return field;
}

function addLesson(target, lesson = {}) {
  if (target.children.length >= COURSE_LIMITS.lessons) return;
  const row = text("details", "", "admin-lesson");
  row.open = !courseEdit;
  const heading = text("summary", lesson.title || "New lesson");
  const fields = Object.entries(LESSON_FIELDS).map(([key, [label, max]]) => editorField(label, key, max, lesson[key]));
  const [title, ...quizFields] = fields;
  for (const field of fields) {
    field.lastElementChild.required = true;
    field.lastElementChild.dataset.lessonField = "";
  }
  title.lastElementChild.oninput = event => { heading.textContent = event.target.value || "New lesson"; };
  const article = articleEditor(decodeArticle(lesson.article) || [paragraph(lesson.body || "")], "Lesson article");
  articleReaders.set(row, article.read);
  const quiz = text("details", "", "admin-quiz-editor");
  const feedback = editorField("Answer explanation (optional)", "body", 3000, lesson.body, true);
  feedback.lastElementChild.dataset.lessonField = "";
  quiz.append(text("summary", "Practice question"), ...quizFields, feedback);
  row.append(heading, title, article.box, quiz);
  if (!courseEdit) row.append(button("Remove lesson", () => row.remove()));
  target.append(row);
}

function addModule(mod) {
  if (modulesBox.children.length >= COURSE_LIMITS.modules) return;
  const wrapper = text("details", "", "admin-module");
  wrapper.open = !courseEdit;
  const heading = text("summary", mod?.name || "New module");
  const field = editorField("Module name", "moduleName", 100, mod?.name);
  field.lastElementChild.required = true;
  field.lastElementChild.oninput = event => { heading.textContent = event.target.value || "New module"; };
  const lessons = text("div", "", "admin-lessons");
  for (const lesson of mod?.lessons || [{}]) addLesson(lessons, lesson);
  const article = articleEditor(decodeArticle(mod?.article) || [], "Module description");
  articleReaders.set(wrapper, article.read);
  wrapper.append(heading, field, article.box, lessons);
  if (!courseEdit) wrapper.append(button("+ Add lesson", () => addLesson(lessons)), " ", button("Remove module", () => wrapper.remove()));
  modulesBox.append(wrapper);
}

function appendStepEditor(target, step) {
  const names = { mc: "Multiple choice", type: "Typed answer", ord: "Order the pieces" };
  const group = text("div", "", "admin-step");
  group.append(text("h3", names[step.t]));
  function bind(label, value, max, assign, { multiline = false, optional = false } = {}) {
    const field = editorField(label, "stepText", max, value, multiline);
    const input = field.lastElementChild;
    input.required = !optional;
    input.oninput = () => assign(input.value);
    group.append(field);
  }
  const edit = (key, label, max, options) => bind(label, step[key], max, value => { step[key] = value; }, options);
  const editItems = (key, label) => step[key].forEach((item, i) => {
    bind(`${label} ${i + 1}`, item, 500, value => { step[key][i] = value; });
  });
  edit("q", "Question", 500, { multiline: true });
  if (step.t === "mc") {
    editItems("o", "Choice");
    const label = text("label", "Correct choice");
    const select = document.createElement("select");
    addOptions(select, step.o.map((_, i) => [i, "Choice " + (i + 1)]));
    select.value = step.a;
    select.onchange = () => { step.a = Number(select.value); };
    label.append(select);
    group.append(label);
  } else {
    if (step.t === "ord") editItems("k", "Piece");
    if (Array.isArray(step.a)) editItems("a", "Correct piece in position");
    else edit("a", "Correct answer", 1000, { multiline: true });
  }
  edit("e", "Answer explanation", 3000, { multiline: true, optional: true });
  target.append(group);
}

function editBundledCourse(base, savedEdits) {
  const original = bundledCurriculum(base);
  const draft = structuredClone(bundledCurriculum(base, savedEdits));
  const moduleReaders = [], lessonReaders = new Map();
  for (const mod of draft.modules) {
    const module = text("details", "", "admin-module");
    const heading = text("summary", mod.name);
    const name = editorField("Module name", "bundledModuleName", 100, mod.name);
    const input = name.lastElementChild;
    input.required = true;
    input.oninput = () => { mod.name = input.value.trim(); heading.textContent = mod.name || "Untitled module"; };
    const description = articleEditor(mod.article, "Module description");
    moduleReaders.push(description.read);
    module.append(heading, name, description.box);
    for (const lesson of draft.L.slice(mod.start, mod.end)) {
      const row = text("details", "", "admin-lesson");
      const title = text("summary", lesson.n);
      row.append(title);
      row.addEventListener("toggle", () => {
        if (!row.open || row.childElementCount > 1) return;
        const field = editorField("Lesson title", "bundledLessonTitle", 100, lesson.n);
        field.lastElementChild.required = true;
        field.lastElementChild.oninput = event => {
          lesson.n = event.target.value.trim();
          title.textContent = lesson.n || "Untitled lesson";
        };
        const article = articleEditor(lessonArticle(lesson, base.code), "Lesson article");
        lessonReaders.set(lesson, article.read);
        const quiz = text("details", "", "admin-quiz-editor");
        quiz.append(text("summary", "Practice questions"));
        lesson.s.filter(step => step.t !== "teach").forEach(step => appendStepEditor(quiz, step));
        row.append(field, article.box, quiz);
      });
      module.append(row);
    }
    modulesBox.append(module);
  }
  return () => {
    const modules = {}, moduleArticles = {}, lessons = {};
    draft.modules.forEach((mod, index) => {
      if (!mod.name) throw new Error("Every module needs a name.");
      if (mod.name !== original.modules[index].name) modules[index] = mod.name;
      const article = moduleReaders[index]();
      if (article !== JSON.stringify(original.modules[index].article)) moduleArticles[index] = article;
    });
    draft.L.forEach((lesson, index) => {
      const before = original.L[index];
      if (lessonReaders.has(lesson)) {
        const article = lessonReaders.get(lesson)();
        const fallback = lessonArticle({ ...lesson, article: undefined }, base.code);
        if (article !== JSON.stringify(fallback)) lesson.article = article;
        else delete lesson.article;
      }
      if (JSON.stringify(lesson) === JSON.stringify(before)) return;
      if (!validBundledLesson(before, lesson)) throw new Error(`Check the title and exercise fields for “${lesson.n || before.n}”.`);
      lessons[index] = { n: lesson.n, s: lesson.s.map(step => Object.fromEntries(Object.entries(step).filter(([, value]) => value !== undefined))), ...(lesson.article ? { article: lesson.article } : {}) };
    });
    return [modules, moduleArticles, lessons].some(group => Object.keys(group).length) ? { modules, moduleArticles, lessons } : undefined;
  };
}

function openCourse(course = null) {
  courseEdit = course;
  readBundledEdits = undefined;
  $("courseFields").disabled = $("saveCourse").disabled = false;
  $("courseDialogTitle").textContent = course ? "Edit course" : "Add course";
  $("saveCourse").textContent = course ? "Save changes" : "Publish course";
  for (const [key, fallback] of Object.entries({ name: "", icon: "📘", desc: "", world: CATALOG[0].id, level: "Beginner" })) {
    courseForm.elements[key].value = course?.[key] ?? fallback;
  }
  courseForm.elements.summaryVideo.value = course?.summaryVideo || "";
  courseForm.elements.projectTitle.value = course?.projectTitle || "";
  const project = articleEditor(decodeArticle(course?.projectArticle) || [], "Final project or real-life application");
  projectReader = project.read;
  $("courseProjectEditor").replaceChildren(project.box);
  modulesBox.replaceChildren();
  $("addModule").hidden = !!course;
  $("curriculumHelp").textContent = course
    ? "Open a module or lesson to edit it. Add concise lesson articles, images, videos and situational practice questions. Published lesson order stays fixed to protect learner progress."
    : "Add at least one module and lesson. A book course can include a short summary video, practice after each lesson and a final real-life project. Finishing the course awards 100 bonus XP and a certificate.";
  message("", "courseError");
  if (course?.bundled) {
    const base = window.LESSONS?.find(item => item.key === course.key);
    if (base) readBundledEdits = editBundledCourse(base, course.edits);
    else {
      $("saveCourse").disabled = true;
      message("Couldn’t load this course’s curriculum. Reload the dashboard and retry.", "courseError");
    }
  } else {
    for (const mod of course?.curriculum || [null]) addModule(mod);
  }
  courseDialog.showModal();
}

$("addCourse").onclick = () => openCourse();
$("addModule").onclick = () => addModule();
$("closeCourse").onclick = () => courseDialog.close();
courseForm.noValidate = true;
courseForm.onsubmit = async event => {
  event.preventDefault();
  if (!canManageSite(role) || $("saveCourse").disabled) return;
  const invalid = courseForm.querySelector(":invalid:not(form):not(fieldset)");
  if (invalid) {
    for (let el = invalid.parentElement; el !== courseForm; el = el.parentElement) {
      if (el.matches("details")) el.open = true;
    }
    invalid.reportValidity();
    return;
  }
  const fields = Object.fromEntries(["name", "icon", "desc", "level", "world"].map(key => [key, courseForm.elements[key].value.trim()]));
  const newSlug = fields.name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 42).replace(/-$/, "");
  const newKey = newSlug ? "course-" + newSlug : "course-" + crypto.randomUUID();
  const key = courseEdit?.key || (records?.[newKey]?.deleted ? `${newKey.slice(0, 40).replace(/-$/, "")}-${crypto.randomUUID().slice(0, 8)}` : newKey);
  const value = { ...fields, archived: courseEdit?.archived || false };
  if (!Object.values(fields).every(Boolean)) {
    message("Fill in the course details before saving.", "courseError");
    return;
  }
  try {
    const summaryVideo = courseForm.elements.summaryVideo.value.trim();
    if (summaryVideo && !/^https:\/\//i.test(summaryVideo)) throw new Error("Use an HTTPS link for the summary video.");
    const projectArticle = projectReader({ optional: true });
    if (summaryVideo) value.summaryVideo = summaryVideo;
    const projectTitle = courseForm.elements.projectTitle.value.trim();
    if (projectTitle) value.projectTitle = projectTitle;
    if (projectArticle) value.projectArticle = projectArticle;
    if (courseEdit?.bundled) {
      const edits = readBundledEdits();
      if (edits) value.edits = edits;
    } else {
      value.curriculum = [...modulesBox.children].map(module => {
        const article = articleReaders.get(module)({ optional: true });
        const lessons = [...module.querySelectorAll(".admin-lesson")].map(lesson => ({
          ...Object.fromEntries([...lesson.querySelectorAll("[data-lesson-field]")].filter(input => input.value.trim()).map(input => [input.name, input.value.trim()])),
          article: articleReaders.get(lesson)()
        }));
        return { name: module.querySelector('input[name="moduleName"]').value.trim(), ...(article ? { article } : {}), lessons };
      });
      if (!validCurriculum(value.curriculum)) throw new Error("Each course needs a module with at least one lesson. Use three different choices for each practice question.");
    }
  } catch (error) {
    message(errorText(error), "courseError");
    return;
  }
  if (!courseEdit && Object.hasOwn(records || {}, key)) {
    message("That course already exists. Use a different name or edit the existing course.", "courseError");
    return;
  }
  const existing = courseEdit;
  $("courseFields").disabled = $("saveCourse").disabled = $("closeCourse").disabled = true;
  message("Saving to Firebase…", "courseError");
  try {
    await saveVersion(`${coursePath}/${key}`, value, existing?.revision || 0);
    courseDialog.close();
    message(existing ? "Course updated." : "Course published.");
  } catch (error) {
    message(errorText(error), "courseError");
  } finally {
    $("courseFields").disabled = $("saveCourse").disabled = $("closeCourse").disabled = false;
  }
};

function askArchive(course, deleting = false) {
  toArchive = { course, deleting };
  $("archiveTitle").textContent = deleting ? "Delete course?" : course.archived ? "Restore course?" : "Archive course?";
  $("archiveText").textContent = deleting
    ? `This permanently removes “${course.name}” and its lessons from the site. Saved progress and earned certificates stay available. Use Archive instead if you may want to restore it.`
    : course.archived
    ? `“${course.name}” will reappear in the catalog and Learning.`
    : `“${course.name}” will be removed from the catalog. Existing progress and earned certificates will be kept.`;
  $("confirmArchive").textContent = deleting ? "Delete course" : course.archived ? "Restore course" : "Archive course";
  $("confirmArchive").classList.toggle("pink", deleting);
  $("confirmArchive").classList.toggle("yellow", !deleting);
  message("", "archiveError");
  archiveDialog.showModal();
}
$("cancelArchive").onclick = () => archiveDialog.close();
$("confirmArchive").onclick = async () => {
  if (!canManageSite(role) || !toArchive) return;
  const { course, deleting } = toArchive;
  const check = accessCheck;
  $("confirmArchive").disabled = $("cancelArchive").disabled = true;
  message("Saving to Firebase…", "archiveError");
  try {
    const record = courseRecord(course);
    if (deleting) {
      delete record.curriculum;
      delete record.edits;
      const moduleCount = course.bundled ? window.LESSONS.find(item => item.key === course.key)?.modules?.length || 1 : course.curriculum.length;
      Object.assign(record, { archived: true, deleted: true, count: course.count, moduleCount });
    } else record.archived = !course.archived;
    await saveVersion(`${coursePath}/${course.key}`, record, course.revision);
    if (check !== accessCheck) return;
    archiveDialog.close();
    message(deleting ? "Course deleted." : course.archived ? "Course restored." : "Course archived.");
  } catch (error) {
    if (check === accessCheck) message(errorText(error), "archiveError");
  } finally {
    $("confirmArchive").disabled = $("cancelArchive").disabled = false;
  }
};
courseDialog.addEventListener("cancel", event => { if ($("saveCourse").disabled) event.preventDefault(); });
archiveDialog.addEventListener("cancel", event => { if ($("confirmArchive").disabled) event.preventDefault(); });

function fillNotice() {
  noticeForm.elements.text.value = notice?.text || "";
  noticeForm.elements.enabled.checked = notice?.enabled === true;
  noticeRevision = notice?.revision || 0;
}

async function fillPage() {
  const request = ++pageRequest, page = pageSelect.value;
  $("publishPage").disabled = true;
  $("pageCopy").replaceChildren(text("p", "Loading page copy…", "admin-muted"));
  try {
    const response = await fetch(page + ".html");
    if (!response.ok) throw new Error("Could not load that page’s original text.");
    const markup = new DOMParser().parseFromString(await response.text(), "text/html");
    if (request !== pageRequest || !canManageSite(role)) return;
    const saved = pages?.[page];
    pageRevision = saved?.revision || 0;
    const fields = Object.entries(SITE_PAGES[page][1]).map(([key, [label, selector]]) => {
      const original = markup.querySelector(selector);
      if (!original) throw new Error(`Original text for “${label}” could not be found.`);
      const field = editorField(label, key, 3000, saved?.copy?.[key], true);
      field.lastElementChild.placeholder = original.textContent.trim();
      return field;
    });
    $("pageCopy").replaceChildren(...fields);
    $("publishPage").disabled = false;
  } catch (error) {
    if (request === pageRequest) $("pageCopy").replaceChildren(text("p", errorText(error)));
  }
}
pageSelect.onchange = fillPage;

noticeForm.onsubmit = async event => {
  event.preventDefault();
  if (!canManageSite(role)) return;
  const value = { enabled: noticeForm.elements.enabled.checked, text: noticeForm.elements.text.value.trim() };
  if (value.enabled && !value.text) { message("Enter a message before showing an announcement."); return; }
  $("noticeFields").disabled = true;
  message("Saving announcement…");
  try {
    notice = await saveVersion("siteContent/notice", value, noticeRevision);
    fillNotice();
    message("Announcement saved.");
  } catch (error) {
    message(errorText(error));
  } finally {
    $("noticeFields").disabled = !canManageSite(role);
  }
};

pageForm.onsubmit = async event => {
  event.preventDefault();
  if (!canManageSite(role) || $("publishPage").disabled) return;
  const page = pageSelect.value;
  const copy = Object.fromEntries([...$("pageCopy").querySelectorAll("textarea")]
    .map(input => [input.name, input.value.trim()]).filter(([, value]) => value));
  $("pageFields").disabled = true;
  message("Publishing page copy…");
  try {
    const saved = await saveVersion("siteContent/pages/" + page, { copy }, pageRevision);
    pageRevision = saved.revision;
    message("Page copy published.");
  } catch (error) {
    message(errorText(error));
  } finally {
    $("pageFields").disabled = !canManageSite(role);
  }
};

const userName = (record, uid) => record.about?.name || record.profile?.name || userEmails?.[uid] || "Unnamed account";

function drawUsers() {
  if (userRecords === undefined) return;
  const active = Object.entries(userRecords || {}).filter(([, record]) => record.role !== "deleted");
  $("accountCount").textContent = active.length.toLocaleString();
  const keyword = $("userSearch").value.trim().toLowerCase();
  const results = active.filter(([uid, record]) => `${userName(record, uid)} ${userEmails?.[uid] || ""}`.toLowerCase().includes(keyword));
  $("userList").replaceChildren(...results.map(([uid, record]) => {
    const row = document.createElement("li"), info = text("div", "", "admin-user-info");
    const roleName = roleLabels[record.role] || "User";
    const name = userName(record, uid), email = userEmails?.[uid];
    info.append(text("strong", name), text("small", email && email !== name ? `${email} · ${roleName}` : roleName, "admin-status"));
    const actions = text("div", "", "admin-row-actions");
    actions.append(button(uid === user.uid ? "View" : "Edit", () => openUser(uid, record)));
    actions.append(button("Progress", () => openUser(uid, record, true)));
    if (uid !== user.uid) actions.append(button("Delete", () => askDeleteUser(uid, record)));
    row.append(info, actions);
    return row;
  }));
  if (!results.length) $("userList").append(text("li", keyword ? "No accounts match your search." : "No user accounts yet."));
  if (userDialog.open && editingUser) drawUserProgress(userRecords?.[editingUser.uid]?.progress);
}
$("userSearch").oninput = drawUsers;

function drawAccountRequests() {
  const host = $("accountRequestsList");
  if (!host) return;
  const rows = Object.entries(accountRequestRecords || {}).flatMap(([uid, records]) => Object.entries(records || {}).map(([id, record]) => ({ uid, id, record })))
    .sort((a, b) => (b.record?.createdAt || 0) - (a.record?.createdAt || 0));
  host.replaceChildren();
  if (!rows.length) { host.append(text("li", "No account data requests.")); return; }
  for (const { uid, id, record } of rows) {
    const row = document.createElement("li"), info = text("div", "", "admin-user-info");
    const type = record?.type === "delete" ? "Account deletion" : "Account data copy";
    const when = record?.createdAt ? new Date(record.createdAt).toLocaleString() : "Date unavailable";
    info.append(text("strong", `${type} · ${userName(userRecords?.[uid] || {}, uid)}`), text("small", `${uid} · ${when} · ${record?.status || "pending"}`, "admin-status"));
    const actions = text("div", "", "admin-row-actions");
    if (record?.status === "pending") actions.append(button("Start review", () => updateAccountRequest(uid, id, "in_review")));
    if (record?.status === "pending" || record?.status === "in_review") {
      if (record?.type === "delete" && uid !== user?.uid && userRecords?.[uid] && userRecords[uid].role !== "deleted") {
        actions.append(button("Open delete review", () => {
          void updateAccountRequest(uid, id, "in_review");
          askDeleteUser(uid, userRecords[uid]);
        }));
      }
      if (record?.type !== "delete" || userRecords?.[uid]?.role === "deleted") {
        actions.append(button("Mark complete", () => updateAccountRequest(uid, id, "completed")));
      }
      actions.append(button("Dismiss", () => updateAccountRequest(uid, id, "dismissed")));
    }
    row.append(info, actions); host.append(row);
  }
}

async function updateAccountRequest(uid, id, status) {
  try {
    await update(ref(db, `accountRequests/${uid}/${id}`), { status, reviewedAt: Date.now(), reviewedBy: user.uid });
    message("Account request updated.");
  } catch (error) { message(errorText(error)); }
}

function drawUserProgress(saved) {
  const panel = $("userProgress");
  if (!saved) { panel.replaceChildren(text("p", "No learning progress yet.", "admin-muted")); return; }
  const progress = cleanProgress(saved);
  const format = new Intl.NumberFormat();
  const formatDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
  const dayLabel = day => {
    const date = new Date(`${day}T12:00:00`);
    return Number.isNaN(date.getTime()) ? "Unknown date" : formatDate.format(date);
  };
  const today = new Date(), yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const streak = [localDay(today), localDay(yesterday)].includes(progress.last) ? progress.streak : 0;
  const metrics = document.createElement("dl");
  metrics.className = "admin-progress-grid";
  for (const [label, value] of [
    ["Total XP", progress.xp],
    ["Lessons finished", Object.values(progress.done).reduce((sum, total) => sum + total, 0)],
    ["Current streak", `${streak} days`],
    ["Best streak", `${progress.best} days`],
    ["Lab XP", labXP(progress)],
    ["Lab puzzles solved", Object.keys(progress.lab).length + Object.values(progress.mystery).filter(run => run.ok).length],
    ["Last activity", progress.last ? dayLabel(progress.last) : "None"]
  ]) {
    const item = document.createElement("div");
    item.append(text("dt", label), text("dd", typeof value === "number" ? format.format(value) : value));
    metrics.append(item);
  }
  const courses = new Map(listCourses(records).map(course => [course.key, course]));
  const keys = new Set([...Object.keys(progress.enrolled), ...Object.keys(progress.done), ...Object.keys(progress.completed), ...Object.keys(progress.bonuses)]);
  const history = document.createElement("ul");
  history.className = "admin-progress-courses";
  for (const key of keys) {
    const course = courses.get(key);
    const done = progress.done[key] || 0;
    const completed = progress.completed[key] || progress.bonuses[key];
    const enrolled = progress.enrolled[key];
    const row = document.createElement("li");
    const count = course ? `${Math.min(done, course.count)} / ${course.count} lessons` : `${done} lessons`;
    const status = completed ? `Completed ${dayLabel(completed)}` : enrolled ? `Enrolled ${dayLabel(enrolled)}` : "In progress";
    row.append(text("strong", course?.name || key), text("span", [count, status, course?.deleted ? "Deleted" : course?.archived ? "Archived" : ""].filter(Boolean).join(" · "), "admin-status"));
    history.append(row);
  }
  panel.replaceChildren(metrics, text("h4", "Course progress"), keys.size ? history : text("p", "No courses started yet.", "admin-muted"));
}

function openUser(uid, record, progressOnly = false) {
  const readOnly = uid === user.uid || progressOnly;
  $("userDialogTitle").textContent = userName(record, uid);
  $("userEmail").textContent = userEmails?.[uid] || "No verified email";
  const fields = userForm.elements, about = record.about || {}, profile = record.profile || {};
  fields.role.value = roleLabels[record.role] ? record.role : "user";
  fields.profileName.value = profile.name || "";
  fields.profilePhoto.value = profile.photo || "";
  fields.provider.value = profile.provider || "";
  fields.aboutName.value = about.name || "";
  fields.org.value = about.org || "";
  fields.country.value = about.country || "";
  function select(field, options, value) {
    const items = [["", "—"], ...options];
    const selected = String(value ?? "");
    if (!items.some(([key]) => String(key) === selected)) items.push([selected, selected]);
    addOptions(field, items);
    field.value = selected;
  }
  select(fields.age, AGES.map(age => [age, age]), about.age);
  select(fields.occupation, ROLES.map(([, name]) => [name, name]), about.role);
  select(fields.goal, GOALS.map(([goal]) => [goal, `${goal} XP`]), about.goal);
  for (const input of $("userInterests").querySelectorAll("input")) {
    input.checked = Array.isArray(about.interests) && about.interests.includes(input.value);
  }
  drawUserProgress(record.progress);
  editingUser = { uid, record, initial: userTextFields() };
  $("userFields").hidden = progressOnly;
  $("userFields").disabled = $("saveUser").hidden = readOnly;
  $("saveUser").disabled = $("closeUser").disabled = false;
  message("", "userError");
  userDialog.showModal();
}
$("closeUser").onclick = () => userDialog.close();
userDialog.addEventListener("cancel", event => { if ($("saveUser").disabled) event.preventDefault(); });

function userTextFields() {
  const fields = userForm.elements;
  return {
    profile: { name: fields.profileName.value.trim(), photo: fields.profilePhoto.value.trim() },
    about: {
      name: fields.aboutName.value.trim(), age: fields.age.value, role: fields.occupation.value,
      org: fields.org.value.trim(), country: fields.country.value.trim(),
      goal: fields.goal.value ? Number(fields.goal.value) : null,
      interests: [...$("userInterests").querySelectorAll("input:checked")].map(input => input.value)
    }
  };
}

userForm.onsubmit = async event => {
  event.preventDefault();
  if (!canManageSite(role) || $("saveUser").disabled || !editingUser || editingUser.uid === user.uid) return;
  const { uid, record, initial } = editingUser;
  const edits = {};
  const { profile, about } = userTextFields();
  if (JSON.stringify(profile) !== JSON.stringify(initial.profile)) {
    edits.profile = { ...record.profile, ...profile, managed: true };
  }
  if (JSON.stringify(about) !== JSON.stringify(initial.about)) {
    if (!about.name) { message("Enter a full name to save About details.", "userError"); return; }
    edits.about = { ...record.about, ...about, updatedAt: serverTimestamp() };
  }
  const nextRole = userForm.elements.role.value;
  if (nextRole !== (record.role ?? "user")) edits.role = nextRole;
  if (!Object.keys(edits).length) { userDialog.close(); return; }
  const check = accessCheck;
  $("userFields").disabled = $("saveUser").disabled = $("closeUser").disabled = true;
  message("Saving user details…", "userError");
  try {
    const result = await runTransaction(ref(db, `users/${uid}`), current => {
      if (!current || current.role === "deleted" || Object.keys(edits).some(key => JSON.stringify(current[key]) !== JSON.stringify(record[key]))) return;
      return { ...current, ...edits, updatedAt: serverTimestamp() };
    }, { applyLocally: false });
    if (check !== accessCheck) return;
    if (!result.committed) throw new Error("This account changed while you were editing. Close and reopen it before saving.");
    userDialog.close();
    message("User details saved.");
  } catch (error) {
    if (check === accessCheck) message(errorText(error), "userError");
  } finally {
    $("userFields").disabled = $("saveUser").disabled = $("closeUser").disabled = false;
  }
};

function askDeleteUser(uid, record) {
  deletingUser = uid;
  $("deleteUserText").textContent = `Delete “${userName(record, uid)}” from Semicolon? This permanently removes their saved profile and progress and blocks their site access.`;
  message("", "deleteUserError");
  deleteUserDialog.showModal();
}
$("cancelDeleteUser").onclick = () => deleteUserDialog.close();
deleteUserDialog.addEventListener("cancel", event => { if ($("confirmDeleteUser").disabled) event.preventDefault(); });
$("confirmDeleteUser").onclick = async () => {
  if (!canManageSite(role) || !deletingUser || deletingUser === user.uid) return;
  const check = accessCheck;
  $("confirmDeleteUser").disabled = $("cancelDeleteUser").disabled = true;
  message("Removing user data…", "deleteUserError");
  try {
    await update(ref(db), {
      [`users/${deletingUser}`]: { role: "deleted" },
      [`accountDirectory/emails/${deletingUser}`]: null
    });
    if (check !== accessCheck) return;
    deleteUserDialog.close();
    message("User data deleted and site access removed.");
  } catch (error) {
    if (check === accessCheck) message(errorText(error), "deleteUserError");
  } finally {
    $("confirmDeleteUser").disabled = $("cancelDeleteUser").disabled = false;
  }
};

function disconnectWorkspace() {
  contentBuilder.stop();
  subscriptions.forEach(stop => stop());
  subscriptions = [];
  labEditor.reset();
  blogEditor.reset();
  role = records = notice = pages = labSettings = userRecords = userEmails = submissionRecords = undefined;
  editingUser = deletingUser = undefined;
  userForm.reset();
  $("userEmail").textContent = $("deleteUserText").textContent = "";
  $("userProgress").replaceChildren();
  pageRequest++;
  $("adminWorkspace").hidden = true;
  $("adminGate").hidden = false;
  $("addCourse").disabled = $("pageFields").disabled = $("noticeFields").disabled = $("labFields").disabled = true;
  $("accountCount").textContent = "–";
  $("courseList").replaceChildren();
  $("courseCount").textContent = "Loading courses…";
  if (courseDialog.open) courseDialog.close();
  if (archiveDialog.open) archiveDialog.close();
  if (userDialog.open) userDialog.close();
  if (deleteUserDialog.open) deleteUserDialog.close();
  $("userList").replaceChildren(text("li", "Loading accounts…"));
  $("submissionList").replaceChildren(text("li", "Loading submissions…"));
  $("submissionCount").textContent = "Loading submissions…";
}

function openWorkspace(access) {
  if (role === access) return;
  role = access;
  $("adminGate").hidden = true;
  $("adminWorkspace").hidden = false;
  $("adminIdentity").textContent = user.email || user.displayName || "Signed-in account";
  $("adminRole").textContent = roleLabels[role];
  $("library").querySelector('a[href="#courses"]').hidden = !allowed("courses");
  $("library").querySelector('a[href="#content-builder"]').hidden = !allowed("content-builder");
  if (allowed("content-builder")) contentBuilder.start();
  showPanel();

  const listen = (path, receive, onError) => subscriptions.push(onValue(ref(db, path), snap => {
    if (canManageSite(role)) receive(snap.val());
  }, error => { if (canManageSite(role)) { onError?.(); message(errorText(error)); } }));
  listen(coursePath, value => {
    records = value;
    $("addCourse").disabled = false;
    drawCourses(); drawAnalytics(); drawLibrary();
  }, () => { $("courseCount").textContent = "Course data couldn’t load."; });
  if (allowed("users")) listen("users", value => { userRecords = value; drawUsers(); drawAccountRequests(); drawAnalytics(); }, () => {
    $("userList").replaceChildren(text("li", "User accounts couldn’t load."));
  });
  if (allowed("users")) listen("accountRequests", value => { accountRequestRecords = value || {}; drawAccountRequests(); }, () => {
    $("accountRequestsList").replaceChildren(text("li", "Account requests couldn’t load."));
  });
  if (allowed("users")) listen("accountDirectory/emails", value => { userEmails = value; drawUsers(); });
  if (allowed("lab")) listen("siteContent/lab", value => {
    const first = labSettings === undefined;
    labSettings = value;
    if (first) { fillLabSettings(); $("labFields").disabled = false; }
  });
  if (allowed("lab")) listen("labActivities", labEditor.update, labEditor.unavailable);
  if (allowed("lab")) listen("siteContent/labDemo", labEditor.updateDemo);
  if (allowed("blog")) listen("siteContent/blogPosts", blogEditor.update, blogEditor.unavailable);
  if (allowed("pages")) listen("siteContent/notice", value => {
    const first = notice === undefined;
    notice = value;
    if (first) { fillNotice(); $("noticeFields").disabled = false; }
  });
  if (allowed("pages")) listen("siteContent/pages", value => {
    const first = pages === undefined;
    pages = value;
    if (first) { $("pageFields").disabled = false; void fillPage(); }
  });
  listen("siteContent/learningContentIndex", value => { contentIndex = value; drawAnalytics(); drawLibrary(); });
  if (allowed("community")) listen("communityReports", drawReports, () => { $("moderationReports").textContent = "Reports could not load."; });
  if (allowed("submissions")) listen("contentSubmissions", value => { submissionRecords = value || {}; drawSubmissions(); drawAnalytics(); }, () => {
    $("submissionList").replaceChildren(text("li", "Project submissions could not load."));
  });
}

async function leaveAdmin() {
  try {
    await contentBuilder.flush();
    await signOut(auth);
    location.replace("index.html");
  }
  catch (error) {
    if (canManageSite(role)) message(errorText(error));
    else $("adminGateMessage").textContent = errorText(error);
  }
}
$("adminSignOut").onclick = () => { setAdminMenu(false); void leaveAdmin(); };
$("adminGateSignOut").onclick = leaveAdmin;

onAccessChanged(({ status, user: account, role: accountRole }) => {
  if (status !== "admin" || user !== account || role !== accountRole) {
    accessCheck++;
    disconnectWorkspace();
  }
  user = account;
  if (status !== "checking") window.SemicolonSession?.set(user);
  document.body.classList.toggle("admin-authorized", status === "admin");
  positionSignOut();
  menuToggle.hidden = status !== "admin" && status !== "checking";
  menuToggle.disabled = status !== "admin";
  if (status !== "admin") setAdminMenu(false);
  $("adminLoading").hidden = status !== "checking";
  $("adminGate").hidden = status === "checking" || status === "admin";
  $("adminSignOut").hidden = !user || status === "checking";
  $("adminGateSignOut").hidden = !user || status === "checking" || status === "admin";
  $("adminLogin").hidden = status !== "guest";
  $("adminRetry").hidden = status !== "error";
  if (status === "admin") { openWorkspace(accountRole || "admin"); return; }
  const notices = {
    checking: "Checking your Firebase access…",
    guest: "Sign in with an account that has admin access.",
    user: "This account does not have admin access.",
    disabled: "This account no longer has website access.",
    error: "Could not verify your role. Check your connection and retry."
  };
  $("adminGateMessage").textContent = notices[status];
});
