import { mountGameQuestion } from "../core/game-engine.js";
import { normalizeGameQuestion, checkGameAnswer } from "../core/game-rules.js";
import { PLAY_GAMES } from "../data/play-games.js";
import { uploadLearningMedia } from "../core/media.js";
import { canEditLearning } from "../core/site-data.js";
const $ = id => document.getElementById(id);
const safeText = value => String(value ?? "").replace(/[&<>\"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
const uid = prefix => `${prefix}-${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`;
const slug = value => value.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 45) || "learning-content";
const labels = { book: "Book", course: "Course", program: "Custom Learning Program" };
const templateSections = ["Lesson Introduction", "What You Will Learn", "Main Explanation", "Important Concepts", "Examples and Illustrations", "Real-Life Situations", "Key Takeaways", "Practice Activity", "Situation-Based Quiz", "Lesson Summary"];
const blockTypes = ["heading", "subheading", "paragraph", "bullet", "numbered", "quote", "highlight", "table", "image", "video", "audio", "pdf", "code", "link", "callout", "practice", "quiz", "game"];
const blockLabel = { heading: "Main heading", subheading: "Subheading", paragraph: "Paragraph", bullet: "Bullet points", numbered: "Numbered list", quote: "Quote", highlight: "Highlighted text", table: "Table", image: "Image", video: "Video", audio: "Audio", pdf: "PDF resource", code: "Code block", link: "Link", callout: "Callout box", practice: "Practice activity", quiz: "Situation-based quiz", game: "Interactive game" };
const emptyContent = meta => ({ ...meta, status: "draft", nodes: [], intro: null, certificate: { title: "Certificate of completion", accent: "#d8b458", signature: "Semicolon Learning Team", requireProjects: true }, updatedAt: Date.now() });
const makeProject = (title = "Real-life application") => ({ title, instructions: "", application: "", skills: [], submission: "Written response", resourceUrl: "", required: true });
const makeModule = (title = "New chapter / module") => ({ id: uid("chapter"), type: "module", title, status: "published", collapsed: false, overview: "", cover: "", introVideo: "", resources: [], project: null, lessons: [] });
const makeLesson = (title = "New lesson") => ({ id: uid("lesson"), type: "lesson", title, status: "published", blocks: [], practice: null, quizzes: [] });
const newBlock = type => ({ ...(type === "game" ? { game: { kind: "mc", prompt: "", options: ["", ""], correct: 0, explanation: "" }, required: true } : {}), id: uid("block"), type, text: type === "heading" ? "New heading" : "", url: "", items: type === "quiz" ? ["", "", ""] : [], correct: 0, explanation: "", points: 1, instructions: "", application: "", submission: "Written response" });

function normalizeProject(project) {
  if (!project || typeof project !== "object") return null;
  return { ...makeProject(), ...project, required: project.required !== false };
}

function normalizeContent(content) {
  const value = content && typeof content === "object" ? content : {};
  value.certificate = { ...emptyContent({}).certificate, ...(value.certificate || {}) };
  value.nodes = Array.isArray(value.nodes) ? value.nodes : [];
  value.nodes.forEach(module => {
    module.status ||= "published";
    module.lessons = Array.isArray(module.lessons) ? module.lessons : [];
    module.resources = Array.isArray(module.resources) ? module.resources : [];
    module.project = normalizeProject(module.project);
    module.lessons.forEach(lesson => {
      lesson.status ||= "published";
      lesson.blocks = Array.isArray(lesson.blocks) ? lesson.blocks : [];
      if (!Array.isArray(lesson.quizzes)) {
        lesson.quizzes = Array.isArray(lesson.quiz) ? lesson.quiz : lesson.quiz ? [lesson.quiz] : [];
        delete lesson.quiz;
      }
    });
  });
  return value;
}

export function initContentBuilder({ db, ref, onValue, get, role, uid, workflow }) {
  const indexRoot = "siteContent/learningContentIndex";
  const createDialog = $("createLearningContentDialog"), createForm = $("createLearningContentForm"), previewDialog = $("learningContentPreviewDialog");
  let records = {}, active = null, activeSource = null, activeReview = null, selected = null, history = [], dirty = false, saving = false, timer = 0, stop = null, generation = 0, previewGeneration = -1, editingMeta = false, saveWaiters = [];
  const list = $("learningContentList"), editor = $("learningContentEditor"), home = $("contentBuilderHome");
  const error = message => { const el = $("createLearningContentError"); el.textContent = message || ""; el.hidden = !message; };
  const status = value => { $("contentSaveStatus").textContent = value; };
  const findNode = id => active?.nodes.find(node => node.id === id) || active?.nodes.flatMap(node => node.lessons || []).find(node => node.id === id);
  const moduleForLesson = id => active?.nodes.find(node => node.lessons?.some(lesson => lesson.id === id));
  const setDirty = () => {
    if (!active) return;
    dirty = true; generation++; active.updatedAt = Date.now(); status("Unsaved changes · saving…");
    drawHistory();
    clearTimeout(timer); timer = setTimeout(() => void save(), 850);
  };
  async function save() {
    if (!active || !dirty || !canEditLearning(role())) return;
    if (saving) return new Promise(resolve => saveWaiters.push(resolve));
    if (active.status === "published" && active.nodes.filter(module=>module.status!=="unpublished").flatMap(module=>(module.lessons||[]).filter(lesson=>lesson.status!=="unpublished")).flatMap(lesson=>lesson.blocks||[]).some(block=>block.type==="game"&&!normalizeGameQuestion(block.game))) {
      status("Complete the interactive game before saving published content.");
      saveWaiters.splice(0).forEach(resolve=>resolve(false));
      return false;
    }
    saving = true; const savedGeneration = generation; const snapshot = JSON.stringify(active), savingId = active.id;
    const expected = activeSource === "draft" ? active?.revision || 0 : 0; let failed = false;
    try {
      const result = await workflow({ action: "save", id: savingId, expectedRevision: expected, payload: snapshot });
      history = result.body.history || [];
      activeSource = "draft"; activeReview = result.review || null;
      records[savingId] = result.index;
      if (active?.id === savingId) {
        active.revision = result.body.revision;
        active.status = "draft";
        updateWorkflowControls();
      }
      drawHistory();
      if (active?.id === savingId) {
        dirty = generation !== savedGeneration;
        status(dirty ? "Changes pending…" : `Saved ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · ${active.status}`);
        drawHistory();
      }
      drawList();
    } catch (failure) {
      failed = true; dirty = true; status(`Save failed · ${failure.message}`);
      $("reloadLatestLearningContent").hidden = !/changed elsewhere|another admin|changed while saving|list changed/i.test(failure.message);
    } finally {
      saving = false;
      if (!failed && dirty) { clearTimeout(timer); timer = setTimeout(() => void save(), 300); }
      else { const waiters = saveWaiters.splice(0); waiters.forEach(resolve => resolve(!failed && !dirty)); }
    }
    return !failed && !dirty;
  }

  function drawList() {
    const query = $("learningContentSearch").value.trim().toLowerCase(), filter = $("learningContentStatus").value, typeFilter = $("learningContentType").value;
    const matches = Object.entries(records).map(([id, record]) => { try { return [id, record, JSON.parse(record.draftMeta || record.meta)]; } catch { return null; } }).filter(Boolean)
      .filter(([, , item]) => (filter === "all" || item.status === filter) && (typeFilter === "all" || item.type === typeFilter) && (!query || `${item.title} ${item.author} ${item.description} ${item.category} ${item.outline || ""}`.toLowerCase().includes(query)))
      .sort((a, b) => (b[2].updatedAt || 0) - (a[2].updatedAt || 0));
    list.replaceChildren();
    if (!matches.length) { const row = document.createElement("li"); row.textContent = query ? "No content matches your search." : "No learning content yet. Create your first book, course, or program."; list.append(row); return; }
    for (const [id, record, item] of matches) {
      const row = document.createElement("li"), info = document.createElement("div"), actions = document.createElement("div");
      info.className = "admin-user-info"; actions.className = "admin-row-actions";
      const title = document.createElement("strong"), detail = document.createElement("small"); title.textContent = item.title; detail.className = "admin-status";
      const reviewLabel = record.reviewStatus === "pending" ? " · Awaiting review" : record.reviewStatus === "changes_requested" ? " · Changes requested" : "";
      detail.textContent = `${labels[item.type] || item.type} · ${item.status}${reviewLabel} · ${item.moduleCount || 0} chapters · ${record.draftRevision || record.contentRevision || 0} saves`;
      info.append(title, detail);
      const edit = document.createElement("button"); edit.type = "button"; edit.className = "admin-action"; edit.textContent = "Open builder"; edit.onclick = () => void openContent(id, record);
      const copy = document.createElement("button"); copy.type = "button"; copy.className = "admin-action"; copy.textContent = "Duplicate"; copy.onclick = () => void duplicateRecord(item).catch(failure => alert(`Could not duplicate content. ${failure.message}`));
      actions.append(edit, copy); row.append(info, actions); list.append(row);
    }
  }
  let openRequest = 0;
  async function openContent(id, record) {
    if (dirty && active?.id !== id) { void save().then(saved => { if (saved && records[id]) void openContent(id, records[id]); }); return; }
    const request = ++openRequest; status("Loading content…");
    let response;
    try { response = await workflow({ action: "get", id }); } catch { status("Could not load content. Check your connection and staff access."); return; }
    const body = response?.body;
    if (request !== openRequest || !body?.payload) return;
    try { active = normalizeContent(JSON.parse(body.payload)); } catch { status("This saved content could not be opened."); return; }
    activeSource = response.source; activeReview = response.review || null;
    history = Array.isArray(body.history) ? body.history.slice(-5) : []; $("contentRevisionSelect").value = "current"; drawHistory();
    if (response.index) records[id] = response.index;
    active.id = id; active.revision = body.revision || 0; selected = null; dirty = false; generation++;
    previewGeneration = -1;
    $("reloadLatestLearningContent").hidden = true;
    home.hidden = true; editor.hidden = false; drawTree(); drawMeta(); drawNode();
    status(activeReview?.status === "pending" ? "Submitted for review · Awaiting an independent reviewer" : activeReview?.status === "changes_requested" ? `Changes requested · ${activeReview.note || "Review the feedback"}` : `${active.status === "published" ? "Published" : "Draft"} · Saved`);
    updateWorkflowControls();
  }
  function updateWorkflowControls() {
    const publish = $("publishLearningContent"), changes = $("reviewLearningContent"), unpublish = $("unpublishLearningContent");
    if (!publish || !active) return;
    const isReviewer = ["admin", "instructor"].includes(role());
    const canReview = activeReview?.status === "pending" && isReviewer && activeReview.submittedBy !== uid();
    changes.hidden = !canReview; unpublish.hidden = !(active.status === "published" && activeSource === "published" && role() === "admin");
    if (canReview) { publish.textContent = "Approve & publish"; publish.disabled = false; }
    else if (activeReview?.status === "pending") { publish.textContent = "Awaiting review"; publish.disabled = true; }
    else if (active.status === "published" && activeSource === "published") { publish.textContent = "Create review draft"; publish.disabled = false; }
    else { publish.textContent = "Submit for review"; publish.disabled = false; }
  }
  function drawHistory() {
    const select = $("contentRevisionSelect"), restore = $("contentRevisionRestore");
    if (!select || !restore) return;
    const previous = select.value;
    select.replaceChildren(new Option("Current saved version", "current"), ...history.slice().reverse().map((item, index) => new Option(`${item.source === "published" ? "Published" : "Draft"} revision ${item.revision} · ${new Date(item.savedAt || 0).toLocaleString()}`, item.id || `legacy-${item.revision}-${index}`)));
    select.value = [...select.options].some(option => option.value === previous) ? previous : "current";
    restore.disabled = select.value === "current" || dirty;
  }
  function qualityIssues(item) {
    const errors = [], warnings = [], modules = (item.nodes || []).filter(module => module.status !== "unpublished");
    if (!String(item.title || "").trim() || !String(item.description || "").trim()) errors.push("Add a content title and short description.");
    if (!modules.length) errors.push("Add at least one published chapter or module.");
    let lessons = 0;
    for (const module of modules) {
      if (!String(module.title || "").trim()) errors.push("A published chapter is missing its title.");
      if (!(module.lessons || []).some(lesson => lesson.status !== "unpublished")) warnings.push(`“${module.title || "Untitled chapter"}” has no published lessons.`);
      for (const lesson of (module.lessons || []).filter(value => value.status !== "unpublished")) {
        lessons++;
        if (!String(lesson.title || "").trim()) errors.push("A published lesson is missing its title.");
        const blocks = lesson.blocks || [];
        if (!blocks.length && !lesson.practice && !(lesson.quizzes || []).length) errors.push(`“${lesson.title || "Untitled lesson"}” has no lesson content.`);
        for (const block of blocks.filter(value => ["heading", "subheading", "paragraph", "quote", "highlight", "callout", "practice"].includes(value.type))) {
          const content = [block.text, block.instructions, block.application].filter(Boolean).join(" ").replace(/<[^>]*>/g, "").trim();
          if (!content) errors.push(`A ${block.type} block in “${lesson.title || "Untitled lesson"}” is empty.`);
        }
        for (const quiz of [...(lesson.quizzes || []), ...blocks.filter(block => block.type === "quiz")]) {
          const options = quiz.options || quiz.items || [], question = quiz.question || quiz.text || "";
          if (!String(question).trim() || options.length < 2 || !Number.isInteger(Number(quiz.correct)) || Number(quiz.correct) < 0 || Number(quiz.correct) >= options.length) errors.push(`“${lesson.title || "Untitled lesson"}” has a quiz with a missing question, choices, or valid answer.`);
          if (!String(quiz.explanation || "").trim()) warnings.push(`Add an explanation to a quiz in “${lesson.title || "Untitled lesson"}”.`);
        }
        for (const block of blocks.filter(value => value.type === "game")) if (!normalizeGameQuestion(block.game)) errors.push(`Finish the interactive game in “${lesson.title || "Untitled lesson"}”.`);
      }
    }
    if (!lessons) errors.push("Add at least one published lesson.");
    if (item.translationReview?.bnReviewed !== true) warnings.push("Bangla translation has not been marked as reviewed.");
    return { errors: [...new Set(errors)], warnings: [...new Set(warnings)] };
  }
  function validateCurrent() {
    if (!active) return null;
    const result = qualityIssues(active), status = $("contentQualityStatus");
    status.textContent = result.errors.length ? `${result.errors.length} issue(s): ${result.errors.join(" ")}` : result.warnings.length ? `Ready with ${result.warnings.length} review note(s): ${result.warnings.join(" ")}` : "Content checks passed.";
    status.dataset.state = result.errors.length ? "error" : result.warnings.length ? "warning" : "ok";
    return result;
  }
  function drawMeta() {
    if (!active) return;
    const summary = $("contentMetaSummary"); summary.replaceChildren();
    const title = document.createElement("strong"); title.textContent = active.title;
    const words = wordCount(active), duration = Math.max(1, Math.ceil(words / 200));
    const info = document.createElement("span"); info.textContent = `${labels[active.type]} · ${active.difficulty || "All levels"} · ${words} words · ${duration} min reading time · Bangla ${active.translationReview?.bnReviewed ? "reviewed" : "needs review"}`;
    const objectives = Array.isArray(active.objectives) ? active.objectives : [];
    summary.append(title, info);
    const editMeta = document.createElement("button"); editMeta.type = "button"; editMeta.className = "admin-action"; editMeta.textContent = "Edit content details"; editMeta.onclick = editMetadata;
    summary.append(editMeta);
    if (active.cover) { const img = document.createElement("img"); img.src = active.cover; img.alt = `${active.title} cover`; img.loading = "lazy"; img.onerror = () => img.remove(); summary.append(img); }
    if (objectives.length) { const line = document.createElement("small"); line.textContent = `${objectives.length} learning objectives`; summary.append(line); }
  }
  function wordCount(item) {
    const text = [item.title, item.description, ...(item.objectives || []), ...(item.nodes || []).flatMap(n => [n.title, n.overview || "", n.project ? Object.values(n.project) : [], ...(n.lessons || []).flatMap(l => [l.title, ...(l.blocks || []).flatMap(b => [b.text, b.url, b.instructions, b.application, b.explanation, ...(b.items || [])]), ...(l.practice ? Object.values(l.practice) : []), ...(l.quizzes || []).flatMap(quiz => Object.values(quiz).flat())])])].flat(Infinity).join(" ").replace(/<[^>]*>/g, " ");
    return (text.match(/[\p{L}\p{N}]+/gu) || []).length;
  }
  function editMetadata() {
    editingMeta = true; fillMetaForm(active); $("createLearningContentTitle").textContent = "Edit content details";
    createForm.querySelector('[type="submit"]').textContent = "Save details"; error(""); createDialog.showModal();
  }
  function fillMetaForm(item = null) {
    for (const key of ["title", "type", "author", "description", "cover", "summaryVideo", "duration", "category", "difficulty"]) createForm.elements[key].value = item?.[key] || (key === "type" ? "book" : key === "difficulty" ? "Beginner" : "");
    createForm.elements.objectives.value = (item?.objectives || []).join("\n");
    createForm.elements.bnReviewed.checked = item?.translationReview?.bnReviewed === true;
    const certificate = item?.certificate || emptyContent({}).certificate;
    createForm.elements.certificateTitle.value = certificate.title || "Certificate of completion";
    createForm.elements.certificateSignature.value = certificate.signature || "Semicolon Learning Team";
    createForm.elements.certificateAccent.value = certificate.accent || "#d8b458";
    createForm.elements.certificateRequireProjects.checked = certificate.requireProjects !== false;
  }
  function drawTree() {
    const tree = $("contentTree"), query = $("contentTreeSearch").value.trim().toLowerCase(); tree.replaceChildren();
    if (!active) return;
    active.nodes.forEach((module, moduleIndex) => {
      const matching = !query || module.title.toLowerCase().includes(query) || module.lessons.some(lesson => lesson.title.toLowerCase().includes(query));
      if (!matching) return;
      const group = document.createElement("section"); group.className = "tree-module";
      const row = document.createElement("div"); row.className = `tree-row tree-module-row${selected === module.id ? " selected" : ""}`; row.draggable = true; row.dataset.nodeId = module.id;
      const collapse = treeButton(module.collapsed ? "▸" : "▾", "Collapse or expand", () => { module.collapsed = !module.collapsed; drawTree(); setDirty(); });
      const pick = treeButton(module.title, "Edit chapter or module", () => { selected = module.id; drawTree(); drawNode(); }); pick.classList.add("tree-title");
      const up = treeButton("↑", "Move chapter up", () => moveModule(module.id, -1));
      const down = treeButton("↓", "Move chapter down", () => moveModule(module.id, 1));
      const menu = nodeMenu(module, null); row.append(collapse, pick, up, down, menu); bindDrag(row, module, null); group.append(row);
      if (!module.collapsed) module.lessons.forEach((lesson, lessonIndex) => {
        if (query && !lesson.title.toLowerCase().includes(query) && !module.title.toLowerCase().includes(query)) return;
        const lessonRow = document.createElement("div"); lessonRow.className = `tree-row tree-lesson-row${selected === lesson.id ? " selected" : ""}`; lessonRow.draggable = true; lessonRow.dataset.nodeId = lesson.id;
        const indent = document.createElement("span"); indent.className = "tree-indent"; indent.textContent = "└";
        const pickLesson = treeButton(lesson.title, "Edit lesson", () => { selected = lesson.id; drawTree(); drawNode(); }); pickLesson.classList.add("tree-title");
        const upLesson = treeButton("↑", "Move lesson up", () => moveLesson(lesson.id, -1));
        const downLesson = treeButton("↓", "Move lesson down", () => moveLesson(lesson.id, 1));
        lessonRow.append(indent, pickLesson, upLesson, downLesson, nodeMenu(lesson, module.id)); bindDrag(lessonRow, lesson, module.id); group.append(lessonRow);
      });
      tree.append(group);
    });
    if (!tree.children.length) { const empty = document.createElement("p"); empty.className = "admin-muted"; empty.textContent = "No matching chapters or lessons."; tree.append(empty); }
  }
  function treeButton(label, title, action) { const button = document.createElement("button"); button.type = "button"; button.className = "tree-button"; button.textContent = label; button.title = title; button.onclick = action; return button; }
  function nodeMenu(node, parentId) {
    const wrap = document.createElement("details"); wrap.className = "tree-menu"; const summary = document.createElement("summary"); summary.textContent = "•••"; summary.title = "Node actions";
    const actions = document.createElement("div"); actions.className = "tree-menu-items";
    for (const [label, action] of [["Rename", () => renameNode(node)], ["Duplicate", () => duplicateNode(node, parentId)], ["Delete", () => deleteNode(node.id, parentId)]]) actions.append(treeButton(label, label, action));
    wrap.append(summary, actions); return wrap;
  }
  function renameNode(node) { selected = node.id; drawTree(); drawNode(); $("contentNodeEditor").querySelector(".content-node-title")?.focus(); }
  function duplicateNode(node, parentId) {
    const copy = structuredClone(node); copy.id = uid(node.type); copy.title += " (copy)";
    if (copy.lessons) copy.lessons = copy.lessons.map(lesson => ({ ...lesson, id: uid("lesson"), blocks: lesson.blocks.map(block => ({ ...block, id: uid("block") })) }));
    if (parentId) { const parent = findNode(parentId); parent.lessons.splice(parent.lessons.findIndex(item => item.id === node.id) + 1, 0, copy); }
    else active.nodes.splice(active.nodes.findIndex(item => item.id === node.id) + 1, 0, copy);
    selected = copy.id; setDirty(); drawTree(); drawNode();
  }
  function deleteNode(id, parentId) {
    const node = findNode(id); if (!node || !confirm(`Delete “${node.title}” and its content?`)) return;
    const parent = parentId ? findNode(parentId) : null, items = parent ? parent.lessons : active.nodes;
    items.splice(items.findIndex(item => item.id === id), 1); if (selected === id) selected = null;
    setDirty(); drawTree(); drawNode();
  }
  function moveModule(id, delta) { const from = active.nodes.findIndex(item => item.id === id), target = from + delta; if (target < 0 || target >= active.nodes.length) return; reorder(active.nodes, id, target); }
  function moveLesson(id, delta) { const parent = moduleForLesson(id), from = parent?.lessons.findIndex(item => item.id === id) ?? -1, target = from + delta; if (!parent || target < 0 || target >= parent.lessons.length) return; reorder(parent.lessons, id, target); }
  function reorder(items, id, position) { const from = items.findIndex(item => item.id === id); if (from < 0) return; const [item] = items.splice(from, 1); items.splice(Math.max(0, Math.min(items.length, position)), 0, item); setDirty(); drawTree(); }
  function bindDrag(row, node, parentId) {
    row.addEventListener("dragstart", event => { event.dataTransfer.setData("text/plain", JSON.stringify({ id: node.id, parentId })); event.dataTransfer.effectAllowed = "move"; row.classList.add("dragging"); });
    row.addEventListener("dragend", () => row.classList.remove("dragging"));
    row.addEventListener("dragover", event => { event.preventDefault(); row.classList.add("drop-target"); });
    row.addEventListener("dragleave", () => row.classList.remove("drop-target"));
    row.addEventListener("drop", event => {
      event.preventDefault(); row.classList.remove("drop-target"); let source;
      try { source = JSON.parse(event.dataTransfer.getData("text/plain")); } catch { return; }
      if (source.id === node.id) return;
      const moving = findNode(source.id); if (!moving) return;
      if (moving.type === "module" && node.type === "module") { const from = active.nodes.indexOf(moving), destination = active.nodes.indexOf(node); reorder(active.nodes, moving.id, destination - (from < destination ? 1 : 0)); }
      else if (moving.type === "lesson" && node.type === "lesson") {
        const oldParent = moduleForLesson(moving.id), destination = moduleForLesson(node.id); oldParent.lessons.splice(oldParent.lessons.indexOf(moving), 1); destination.lessons.splice(destination.lessons.indexOf(node), 0, moving); setDirty(); drawTree();
      } else if (moving.type === "lesson" && node.type === "module") {
        const oldParent = moduleForLesson(moving.id); if (oldParent.id === node.id) return; oldParent.lessons.splice(oldParent.lessons.indexOf(moving), 1); node.lessons.push(moving); node.collapsed = false; setDirty(); drawTree();
      }
    });
  }
  function addModule() { const node = makeModule(); active.nodes.push(node); selected = node.id; setDirty(); drawTree(); drawNode(); }
  function addLesson() {
    let parent = selected ? (findNode(selected)?.type === "module" ? findNode(selected) : moduleForLesson(selected)) : active.nodes.at(-1);
    if (!parent || parent.type !== "module") { parent = active.nodes.at(-1); }
    if (!parent) { parent = makeModule(); active.nodes.push(parent); }
    const lesson = makeLesson(); parent.lessons.push(lesson); parent.collapsed = false; selected = lesson.id; setDirty(); drawTree(); drawNode();
  }
  function drawNode() {
    const panel = $("contentNodeEditor"); panel.replaceChildren(); const node = selected ? findNode(selected) : null;
    if (!node) { const empty = document.createElement("div"); empty.className = "content-empty-state"; empty.innerHTML = "<span>✍️</span><h3>Choose a chapter or lesson</h3><p>Your content outline will appear in the left panel.</p>"; panel.append(empty); return; }
    const name = document.createElement("input"); name.className = "content-node-title"; name.value = node.title; name.setAttribute("aria-label", "Title"); name.oninput = () => { node.title = name.value; setDirty(); drawTree(); };
    const heading = document.createElement("div"); heading.className = "content-node-heading"; heading.append(name);
    const publish = document.createElement("label"); publish.className = "content-status-toggle";
    const publishInput = document.createElement("input"); publishInput.type = "checkbox"; publishInput.checked = node.status !== "unpublished";
    publishInput.onchange = () => { node.status = publishInput.checked ? "published" : "unpublished"; setDirty(); drawTree(); };
    publish.append(publishInput, document.createTextNode("Published")); heading.append(publish);
    const deleteButton = treeButton("Delete", "Delete selected node", () => deleteNode(node.id, node.type === "lesson" ? moduleForLesson(node.id).id : null)); heading.append(deleteButton); panel.append(heading);
    if (node.type === "module") {
      const note = document.createElement("p"); note.className = "admin-muted"; note.textContent = "Module overview, media and project first; lessons follow below."; panel.append(note);
      panel.append(renderModuleMedia(node));
      const overview = editorBlockInput(node, "overview", "Chapter overview", true); panel.append(overview);
      panel.append(renderModuleProject(node));
      const add = document.createElement("button"); add.type = "button"; add.className = "btn yellow"; add.textContent = "+ Add lesson to this chapter"; add.onclick = () => addLesson(); panel.append(add); return;
    }
    renderLessonEditor(node, panel);
  }
  async function readSmallFile(file, accept) {
    if (!file || !file.type.startsWith(accept)) throw new Error("Choose a valid media file.");
    return uploadLearningMedia(file);
  }
  function mediaInput(parent, label, key, accept) {
    const row = document.createElement("div"); row.className = "content-media-field";
    const url = document.createElement("input"); url.placeholder = label + " URL (HTTPS)"; url.value = parent[key] || ""; url.oninput = () => { parent[key] = url.value.trim(); setDirty(); };
    const file = document.createElement("input"); file.type = "file"; file.accept = accept; file.setAttribute("aria-label", "Upload " + label); file.onchange = async () => {
      try { parent[key] = await readSmallFile(file.files?.[0], accept === "application/pdf" ? accept : accept.split("/")[0] + "/"); url.value = parent[key]; setDirty(); }
      catch (failure) { alert(failure.message); }
      finally { file.value = ""; }
    };
    row.append(url, file); return row;
  }
  function renderModuleMedia(module) {
    const box = document.createElement("section"); box.className = "content-module-settings";
    const title = document.createElement("h3"); title.textContent = "Module media and resources"; box.append(title);
    box.append(mediaInput(module, "Cover image", "cover", "image/*"), mediaInput(module, "Intro video", "introVideo", "video/*"));
    const resources = document.createElement("div"); resources.className = "content-resource-list";
    const drawResources = () => {
      resources.replaceChildren();
      module.resources.forEach((resource, index) => {
        const row = document.createElement("div"); row.className = "content-resource-row";
        const type = document.createElement("select"); [["pdf", "PDF"], ["video", "Video"], ["audio", "Audio"], ["link", "External link"]].forEach(([value, label]) => type.add(new Option(label, value))); type.value = resource.type || "link"; type.onchange = () => { resource.type = type.value; setDirty(); };
        const name = document.createElement("input"); name.placeholder = "Resource title"; name.value = resource.title || ""; name.oninput = () => { resource.title = name.value; setDirty(); };
        const url = document.createElement("input"); url.placeholder = "HTTPS resource URL"; url.value = resource.url || ""; url.oninput = () => { resource.url = url.value.trim(); setDirty(); };
        const file = document.createElement("input"); file.type = "file"; file.accept = resource.type === "pdf" ? "application/pdf" : resource.type === "video" ? "video/*" : resource.type === "audio" ? "audio/*" : ""; file.onchange = async () => { try { const accept = resource.type === "pdf" ? "application/" : resource.type + "/"; resource.url = await readSmallFile(file.files?.[0], accept); setDirty(); drawResources(); } catch (failure) { alert(failure.message); } finally { file.value = ""; } };
        const remove = treeButton("Remove", "Remove resource", () => { module.resources.splice(index, 1); setDirty(); drawResources(); });
        row.append(type, name, url, file, remove); resources.append(row);
      });
    };
    const add = document.createElement("button"); add.type = "button"; add.className = "admin-action"; add.textContent = "+ Add resource"; add.onclick = () => { module.resources.push({ type: "link", title: "", url: "" }); setDirty(); drawResources(); };
    box.append(resources, add); drawResources(); return box;
  }
  function renderModuleProject(module) {
    const box = document.createElement("section"); box.className = "dedicated-practice module-project";
    const head = document.createElement("header"), title = document.createElement("strong"); title.textContent = "Module project / real-life application"; head.append(title); box.append(head);
    if (!module.project) {
      const add = document.createElement("button"); add.type = "button"; add.className = "admin-action"; add.textContent = "+ Add module project"; add.onclick = () => { module.project = makeProject(); setDirty(); drawNode(); }; box.append(add); return box;
    }
    box.append(inputField("Project title", module.project, "title"), inputField("Instructions", module.project, "instructions", true), inputField("Real-life application", module.project, "application", true));
    const skills = document.createElement("input"); skills.type = "text"; skills.value = (module.project.skills || []).join(", "); skills.placeholder = "e.g. Python, problem solving, communication"; skills.oninput = () => { module.project.skills = skills.value.split(",").map(value => value.trim()).filter(Boolean).slice(0, 12); setDirty(); };
    const skillsLabel = document.createElement("label"); skillsLabel.textContent = "Skills learners practise (comma-separated)"; skillsLabel.append(skills); box.append(skillsLabel);
    const submit = document.createElement("select"); [["Written response", "Written response"], ["File upload", "File upload"], ["Reflection", "Reflection"], ["Checklist", "Checklist"], ["Presentation", "Presentation"]].forEach(([value, label]) => submit.add(new Option(label, value))); submit.value = module.project.submission || "Written response"; submit.onchange = () => { module.project.submission = submit.value; setDirty(); };
    const submitLabel = document.createElement("label"); submitLabel.textContent = "Student submission type"; submitLabel.append(submit); box.append(submitLabel);
    const required = document.createElement("label"); required.className = "admin-toggle"; const requiredInput = document.createElement("input"); requiredInput.type = "checkbox"; requiredInput.checked = module.project.required !== false; requiredInput.onchange = () => { module.project.required = requiredInput.checked; setDirty(); }; required.append(requiredInput, document.createTextNode("Required before the next module")); box.append(required);
    box.append(mediaInput(module.project, "Supporting resource", "resourceUrl", "application/pdf"));
    const remove = document.createElement("button"); remove.type = "button"; remove.className = "admin-action"; remove.textContent = "Remove project"; remove.onclick = () => { module.project = null; setDirty(); drawNode(); }; box.append(remove); return box;
  }
  function editorBlockInput(node, key, label, multiline) {
    const wrap = document.createElement("label"); wrap.className = "content-field"; wrap.textContent = label;
    const field = document.createElement(multiline ? "textarea" : "input"); field.value = node[key] || ""; field.rows = 5; field.oninput = () => { node[key] = field.value; setDirty(); }; wrap.append(field); return wrap;
  }
  function renderLessonEditor(lesson, panel) {
    const help = document.createElement("p"); help.className = "admin-muted"; help.textContent = "Add and rearrange blocks. Use the lesson template if you want a ready-made teaching flow."; panel.append(help);
    const controls = document.createElement("div"); controls.className = "block-toolbar";
    const selector = document.createElement("select"); selector.setAttribute("aria-label", "Content block type"); blockTypes.forEach(type => selector.add(new Option(blockLabel[type], type)));
    const insert = document.createElement("button"); insert.type = "button"; insert.className = "admin-action"; insert.textContent = "Insert block"; insert.onclick = () => { lesson.blocks.push(newBlock(selector.value)); setDirty(); drawNode(); };
    const template = document.createElement("button"); template.type = "button"; template.className = "admin-action"; template.textContent = "Insert lesson template"; template.onclick = () => {
      if (lesson.blocks.length && !confirm("Add the lesson template after the current blocks?")) return;
      for (const title of templateSections) lesson.blocks.push({ ...newBlock("heading"), text: title }, newBlock("paragraph")); setDirty(); drawNode();
    };
    controls.append(selector, insert, template); panel.append(controls);
    const blocks = document.createElement("div"); blocks.className = "content-block-list";
    lesson.blocks.forEach((block, index) => blocks.append(renderBlock(block, lesson, index)));
    panel.append(blocks);
    const sectionActions = document.createElement("div"); sectionActions.className = "optional-practice-actions";
    for (const [label, kind] of [["+ Practice activity", "practice"], ["+ Quiz question", "quiz"]]) {
      const button = document.createElement("button"); button.type = "button"; button.className = "admin-action"; button.textContent = label;
      button.onclick = () => { if (kind === "practice") lesson.practice ||= { title: "Practice", instructions: "", application: "", submission: "Written response" }; else lesson.quizzes.push({ question: "", options: ["", "", ""], correct: 0, explanation: "", points: 1, required: true }); setDirty(); drawNode(); };
      sectionActions.append(button);
    }
    panel.append(sectionActions);
    if (lesson.practice) panel.append(renderPractice(lesson));
    if (lesson.quizzes.length) panel.append(renderQuizzes(lesson));
  }
  function renderBlock(block, lesson, index) {
    const card = document.createElement("article"); card.className = "content-block"; card.draggable = true; card.dataset.blockId = block.id;
    card.addEventListener("dragstart", e => { e.dataTransfer.setData("text/plain", JSON.stringify({ block: block.id, lesson: lesson.id })); });
    card.addEventListener("dragover", e => { if (e.dataTransfer.types.includes("text/plain")) { e.preventDefault(); card.classList.add("drop-target"); } });
    card.addEventListener("dragleave", () => card.classList.remove("drop-target"));
    card.addEventListener("drop", e => { let item; try { item = JSON.parse(e.dataTransfer.getData("text/plain")); } catch { return; } if (!item.block || item.lesson !== lesson.id) return; e.preventDefault(); const from = lesson.blocks.findIndex(b => b.id === item.block); const [moved] = lesson.blocks.splice(from, 1); lesson.blocks.splice(lesson.blocks.findIndex(b => b.id === block.id), 0, moved); setDirty(); drawNode(); });
    const head = document.createElement("header"), kind = document.createElement("strong"); head.className = "content-block-head"; kind.textContent = `${index + 1}. ${blockLabel[block.type]}`;
    const up = treeButton("↑", "Move block up", () => moveBlock(lesson, index, -1)); const down = treeButton("↓", "Move block down", () => moveBlock(lesson, index, 1)); const remove = treeButton("Remove", "Remove block", () => { lesson.blocks.splice(index, 1); setDirty(); drawNode(); });
    head.append(kind, up, down, remove); card.append(head);
    if (block.type === "game") { card.append(renderGameEditor(block)); return card; }
    if (["practice", "quiz"].includes(block.type)) { card.append(block.type === "quiz" ? renderQuizBlock(block) : renderPracticeBlock(block)); return card; }
    if (["image", "video", "audio", "pdf", "link"].includes(block.type)) {
      const url = document.createElement("input"); url.placeholder = "https:// media URL"; url.value = block.url || ""; url.oninput = () => { block.url = url.value.trim(); setDirty(); updateMediaPreview(card, block); }; card.append(url);
      const caption = document.createElement("input"); caption.placeholder = "Caption or accessible description"; caption.value = block.text || ""; caption.oninput = () => { block.text = caption.value; setDirty(); }; card.append(caption);
      if (block.type !== "link") {
        const file = document.createElement("input"); file.type = "file"; file.accept = ({ image: "image/*", video: "video/*", audio: "audio/*", pdf: "application/pdf" })[block.type]; file.setAttribute("aria-label", `Upload ${blockLabel[block.type]}`); file.className = "content-media-upload";
        file.onchange = async () => {
          const selectedFile = file.files?.[0]; if (!selectedFile) return;
          if (!canEditLearning(role())) { alert("Admin access is required to add media."); file.value = ""; return; }
          if (selectedFile.size > 100 * 1024 * 1024) { alert("Choose a file smaller than 100 MB."); file.value = ""; return; }
          const button = card.querySelector(".content-media-upload"); button.disabled = true; button.title = "Uploading…";
          try {
            block.url = await uploadLearningMedia(selectedFile, progress => { button.title = "Uploading " + progress + "%"; });
            url.value = block.url; block.text ||= selectedFile.name; caption.value = block.text;
            setDirty(); updateMediaPreview(card, block);
          } catch (failure) { alert(`Could not add this file. ${failure.message}`); }
          finally { button.disabled = false; button.title = "Upload a file"; file.value = ""; }
        };
        card.append(file);
      }
      const preview = document.createElement("div"); preview.className = "media-block-preview"; card.append(preview); updateMediaPreview(card, block); return card;
    }
    const toolbar = document.createElement("div"); toolbar.className = "inline-format-toolbar";
    for (const [label, command, title] of [["B", "bold", "Bold"], ["I", "italic", "Italic"], ["U", "underline", "Underline"], ["Highlight", "highlight", "Highlight selection"], ["• List", "insertUnorderedList", "Bullet list"], ["1. List", "insertOrderedList", "Numbered list"], ["Link", "createLink", "Insert link"]]) {
      const button = document.createElement("button"); button.type = "button"; button.title = title; button.textContent = label;
      button.onclick = () => { const editor = card.querySelector("[contenteditable]"); editor.focus(); if (command === "createLink") { const href = prompt("Link URL (https://)"); if (href && /^https:\/\//i.test(href)) document.execCommand(command, false, href); } else if (command === "highlight") { const selection = getSelection()?.toString(); if (selection) document.execCommand("insertHTML", false, `<mark>${safeText(selection)}</mark>`); } else document.execCommand(command, false); block.text = sanitizeRichHtml(editor.innerHTML); setDirty(); };
      toolbar.append(button);
    }
    card.append(toolbar);
    const rich = document.createElement("div"); rich.className = `rich-block rich-${block.type}`; rich.contentEditable = "true"; rich.setAttribute("role", "textbox"); rich.setAttribute("aria-multiline", "true"); rich.dataset.placeholder = `Write ${blockLabel[block.type].toLowerCase()}…`;
    rich.innerHTML = sanitizeRichHtml(block.text || (block.type === "table" ? "<table><tbody><tr><td>Header</td><td>Header</td></tr><tr><td>Value</td><td>Value</td></tr></tbody></table>" : ""));
    rich.oninput = () => { block.text = sanitizeRichHtml(rich.innerHTML); setDirty(); updateMetaOnly(); };
    card.append(rich); return card;
  }
  function moveBlock(lesson, index, delta) { const target = index + delta; if (target < 0 || target >= lesson.blocks.length) return; [lesson.blocks[index], lesson.blocks[target]] = [lesson.blocks[target], lesson.blocks[index]]; setDirty(); drawNode(); }
  function updateMediaPreview(card, block) {
    const preview = card.querySelector(".media-block-preview"); if (!preview) return; preview.replaceChildren();
    const localData = new RegExp(`^data:${({ image: "image/", video: "video/", audio: "audio/", pdf: "application/pdf" })[block.type]?.replace("/", "\\/") || "unsupported"}`, "i").test(block.url || "");
    if (!/^https:\/\//i.test(block.url || "") && !localData) { preview.textContent = "Add a hosted HTTPS URL or upload a file to preview this media."; return; }
    let url; try { url = new URL(block.url); } catch { preview.textContent = "Check the media URL."; return; }
    if (block.type === "image") { const img = document.createElement("img"); img.src = url.href; img.alt = block.text || "Lesson image preview"; img.onerror = () => { img.alt = "Image preview could not load"; }; preview.append(img); }
    else if (block.type === "video" && (url.hostname.includes("youtube.com") || url.hostname === "youtu.be")) { const id = url.hostname === "youtu.be" ? url.pathname.slice(1) : url.searchParams.get("v"); if (id) { const frame = document.createElement("iframe"); frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`; frame.title = block.text || "Video preview"; frame.allowFullscreen = true; preview.append(frame); } }
    else if (block.type === "video") { const player = document.createElement("video"); player.controls = true; player.src = url.href; player.title = block.text || "Video preview"; player.preload = "metadata"; preview.append(player); }
    else if (block.type === "audio") { const player = document.createElement("audio"); player.controls = true; player.src = url.href; preview.append(player); }
    else if (block.type === "pdf") { const link = document.createElement("a"); link.href = url.href; link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = "Open PDF resource"; preview.append(link); }
    else { const link = document.createElement("a"); link.href = url.href; link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = block.type === "pdf" ? "Open PDF resource" : block.type === "audio" ? "Open audio resource" : "Open video resource"; preview.append(link); }
  }
  function renderPractice(lesson) {
    const data = lesson.practice, box = document.createElement("section"); box.className = "dedicated-practice"; box.append(sectionHeader("Practice activity", () => { lesson.practice = null; setDirty(); drawNode(); }));
    box.append(inputField("Title", data, "title"), inputField("Instructions", data, "instructions", true), inputField("Real-life application", data, "application", true));
    const select = document.createElement("select"); ["Written response", "File upload", "Reflection", "Checklist", "Presentation"].forEach(item => select.add(new Option(item, item))); select.value = data.submission || "Written response"; select.onchange = () => { data.submission = select.value; setDirty(); };
    const label = document.createElement("label"); label.textContent = "Answer submission type"; label.append(select); box.append(label); return box;
  }
  function renderQuizzes(lesson) {
    const box = document.createElement("section"); box.className = "dedicated-practice dedicated-quiz";
    const heading = document.createElement("header"), title = document.createElement("strong"); title.textContent = "Quiz questions"; heading.append(title); box.append(heading);
    lesson.quizzes.forEach((data, quizIndex) => {
      data.options ||= ["", "", ""];
      const item = document.createElement("article"); item.className = "content-quiz-editor";
      item.append(inputField(`Question ${quizIndex + 1}`, data, "question", true));
      data.options.forEach((value, index) => { const input = document.createElement("input"); input.placeholder = `Answer option ${index + 1}`; input.value = value; input.oninput = () => { data.options[index] = input.value; setDirty(); }; const label = document.createElement("label"); label.textContent = `Option ${index + 1}`; label.append(input); item.append(label); });
      const correct = document.createElement("select"); data.options.forEach((_, index) => correct.add(new Option(`Option ${index + 1}`, String(index)))); correct.value = String(data.correct || 0); correct.onchange = () => { data.correct = Number(correct.value); setDirty(); };
      const label = document.createElement("label"); label.textContent = "Correct answer"; label.append(correct); item.append(label, inputField("Explanation", data, "explanation", true), inputField("Points", data, "points"));
      const required = document.createElement("label"); required.className = "admin-toggle"; const requiredInput = document.createElement("input"); requiredInput.type = "checkbox"; requiredInput.checked = data.required !== false; requiredInput.onchange = () => { data.required = requiredInput.checked; setDirty(); }; required.append(requiredInput, document.createTextNode("Required to complete the lesson")); item.append(required);
      const remove = treeButton("Remove question", "Remove quiz question", () => { lesson.quizzes.splice(quizIndex, 1); setDirty(); drawNode(); }); item.append(remove); box.append(item);
    });
    return box;
  }
  function renderGameEditor(block) {
    const box = document.createElement("div"); box.className = "practice-block-body";
    block.game ||= { kind: "mc", prompt: "", options: ["", ""], correct: 0 };
    let game = block.game;
    const label = document.createElement("label"); label.textContent = "Game type";
    const kind = document.createElement("select");
    const types = { mc: "Multiple choice", blank: "Fill in the blank", match: "Match the pairs", order: "Order the pieces", memory: "Memory cards" };
    for (const [value, name] of Object.entries(types)) kind.add(new Option(name,value));
    kind.value = game.kind; kind.onchange = () => {
      const prompt = game.prompt || "";
      block.game = { kind: kind.value, prompt, explanation: game.explanation || "", ...(kind.value === "mc" ? { options: ["", ""], correct: 0 } : kind.value === "blank" ? { answers: [""] } : kind.value === "order" ? { items: ["", ""] } : { pairs: [{ left:"",right:"" },{left:"",right:""}] }) };
      setDirty(); drawNode();
    };
    label.append(kind); box.append(label);
    const templateLabel = document.createElement("label"); templateLabel.textContent = "Start from a game template";
    const templates = PLAY_GAMES.flatMap(pack => pack.questions).filter(q => q.kind === game.kind);
    const template = document.createElement("select"); template.add(new Option("Choose an example…",""));
    templates.forEach((question,index)=>template.add(new Option(question.prompt,String(index))));
    template.onchange = () => { if(template.value==="")return;block.game=structuredClone(templates[Number(template.value)]);setDirty();drawNode(); };
    templateLabel.append(template);box.append(templateLabel,inputField("Activity question",game,"prompt",true));
    function lines(labelText, values, receive) {
      const label = document.createElement("label"), field = document.createElement("textarea");
      label.textContent = labelText;field.rows=4;field.value=(values||[]).join("\n");
      field.oninput=()=>{receive(field.value.split("\n").map(line=>line.trim()).filter(Boolean));setDirty();};label.append(field);box.append(label);
    }
    if(game.kind==="mc"){
      lines("Answer choices (one per line)",game.options,values=>{game.options=values;});
      const correctLabel=document.createElement("label");correctLabel.textContent="Correct option number";
      const correct=document.createElement("input");correct.type="number";correct.min="1";correct.max="8";correct.value=Number(game.correct||0)+1;
      correct.oninput=()=>{game.correct=Math.max(0,Number(correct.value)-1);setDirty();};correctLabel.append(correct);box.append(correctLabel);
    }else if(game.kind==="blank") lines("Accepted answers (one per line)",game.answers,values=>{game.answers=values;});
    else if(game.kind==="order") lines("Pieces in the correct order (one per line)",game.items,values=>{game.items=values;});
    else lines("Pairs (one per line: item | match)",(game.pairs||[]).map(pair=>pair.left+" | "+pair.right),values=>{game.pairs=values.map(value=>{const [left,right]=value.split("|").map(v=>v.trim());return {left:left||"",right:right||""};});});
    box.append(inputField("Explanation",game,"explanation",true));
    const required=document.createElement("label");required.className="admin-toggle";const check=document.createElement("input");check.type="checkbox";check.checked=block.required!==false;check.onchange=()=>{block.required=check.checked;setDirty();};required.append(check,document.createTextNode("Required to complete the lesson"));box.append(required);
    const preview=document.createElement("div"), test=document.createElement("button");test.type="button";test.className="admin-action";test.textContent="Try interactive preview";
    test.onclick=()=>{preview.replaceChildren();mountPreviewGame(preview,block.game);};
    box.append(test,preview);return box;
  }
  function mountPreviewGame(host, question) {
    const mount=document.createElement("div"),feedback=document.createElement("p"),submit=document.createElement("button");
    host.append(mount,submit,feedback); submit.type="button";submit.className="admin-action";submit.textContent="Check answer";submit.disabled=true;feedback.setAttribute("role","status");
    const controller=mountGameQuestion(mount,question,ready=>submit.disabled=!ready);
    submit.onclick=()=>{feedback.textContent=checkGameAnswer(question,controller.answer())?"Correct answer!":"Not quite — try again.";};
  }
  function renderPracticeBlock(block) { const box = document.createElement("div"); box.className = "practice-block-body"; box.append(inputField("Title", block, "text"), inputField("Instructions", block, "instructions", true), inputField("Real-life application", block, "application", true)); return box; }
  function renderQuizBlock(block) { const box = document.createElement("div"); box.className = "practice-block-body"; box.append(inputField("Question", block, "text", true)); block.items ||= ["", "", ""]; block.items.forEach((value, index) => box.append(inputField(`Answer option ${index + 1}`, block.items, index))); const select = document.createElement("select"); block.items.forEach((_, index) => select.add(new Option(`Option ${index + 1}`, String(index)))); select.value = String(block.correct || 0); select.onchange = () => { block.correct = Number(select.value); setDirty(); }; const label = document.createElement("label"); label.textContent = "Correct answer"; label.append(select); box.append(label, inputField("Explanation", block, "explanation", true), inputField("Points", block, "points")); return box; }
  function inputField(labelText, object, key, multiline = false) { const label = document.createElement("label"); label.textContent = labelText; const field = document.createElement(multiline ? "textarea" : "input"); field.value = object[key] ?? ""; if (multiline) field.rows = 3; field.oninput = () => { object[key] = key === "points" ? Number(field.value) || 0 : field.value; setDirty(); }; label.append(field); return label; }
  function sectionHeader(title, remove) { const head = document.createElement("header"); const strong = document.createElement("strong"); strong.textContent = title; const button = treeButton("Remove", `Remove ${title}`, remove); head.append(strong, button); return head; }
  function sanitizeRichHtml(html) {
    const doc = new DOMParser().parseFromString(`<body>${html || ""}</body>`, "text/html"), allowed = new Set(["P", "H1", "H2", "H3", "STRONG", "B", "EM", "I", "U", "UL", "OL", "LI", "BLOCKQUOTE", "TABLE", "TBODY", "THEAD", "TR", "TD", "TH", "A", "BR", "SPAN", "MARK", "PRE", "CODE"]);
    const clean = node => [...node.childNodes].forEach(child => {
      if (child.nodeType !== Node.ELEMENT_NODE) { if (child.nodeType !== Node.TEXT_NODE) child.remove(); return; }
      if (!allowed.has(child.tagName)) { clean(child); child.replaceWith(...child.childNodes); return; }
      for (const attr of [...child.attributes]) {
        if (child.tagName === "A" && attr.name === "href" && /^https:\/\//i.test(attr.value)) continue;
        if (child.tagName === "SPAN" && attr.name === "style") {
          const styles = [];
          for (const property of ["background-color", "font-family", "font-size", "font-weight", "font-style", "color"]) {
            const value = child.style.getPropertyValue(property).trim();
            if (property === "background-color" && /^(yellow|#[0-9a-f]{6})$/i.test(value)) styles.push(`${property}:${value}`);
            if (property === "color" && /^#[0-9a-f]{6}$/i.test(value)) styles.push(`${property}:${value}`);
            if (property === "font-family" && /^(Arial|Georgia|Verdana|Courier New|Nunito)(, (sans-serif|serif|monospace))?$/i.test(value)) styles.push(`${property}:${value}`);
            if (property === "font-size" && /^(12|14|16|18|20|22|24|28|32|36|40|44|48)px$/.test(value)) styles.push(`${property}:${value}`);
            if (property === "font-weight" && /^(bold|600|700|800|900)$/i.test(value)) styles.push(`${property}:${value}`);
            if (property === "font-style" && /^(italic|normal)$/i.test(value)) styles.push(`${property}:${value}`);
          }
          if (styles.length) { child.setAttribute("style", styles.join(";")); continue; }
        }
        child.removeAttribute(attr.name);
      }
      clean(child);
    });
    clean(doc.body); return doc.body.innerHTML;
  }
  function updateMetaOnly() { if (active) { const text = $("contentMetaSummary").querySelector("span"); if (text) text.textContent = `${labels[active.type]} · ${active.difficulty || "All levels"} · ${wordCount(active)} words · ${Math.max(1, Math.ceil(wordCount(active) / 200))} min reading time`; } }
  function moduleMediaPreview(module) {
    const cover = module.cover ? `<img class="student-content-cover" src="${safeText(module.cover)}" alt="">` : "";
    const video = module.introVideo ? `<p><a href="${safeText(module.introVideo)}" target="_blank" rel="noopener noreferrer">Watch module introduction</a></p>` : "";
    const resources = (module.resources || []).filter(resource => /^https:\/\//i.test(resource.url || "")).map(resource => `<li><a href="${safeText(resource.url)}" target="_blank" rel="noopener noreferrer">${safeText(resource.title || resource.type || "Resource")}</a></li>`).join("");
    return `${cover}${video}${resources ? `<ul>${resources}</ul>` : ""}`;
  }
  function projectPreview(project) {
    if (!project) return "";
    return `<aside class="content-practice content-module-project"><h3>${safeText(project.title || "Module project")}</h3><p>${safeText(project.instructions)}</p><p>${safeText(project.application)}</p>${project.resourceUrl ? `<p><a href="${safeText(project.resourceUrl)}" target="_blank" rel="noopener noreferrer">Open project resource</a></p>` : ""}<small>${safeText(project.submission || "Written response")}${project.required === false ? " · optional" : " · required"}</small></aside>`;
  }
  function preview() {
    if (!active) return;
    if (dirty) void save();
    const target = $("learningContentPreview"); target.replaceChildren();
    const cover = active.cover ? `<img class="student-content-cover" src="${safeText(active.cover)}" alt="">` : "";
    const objectives = (active.objectives || []).map(value => `<li>${safeText(value)}</li>`).join("");
    const summary = (() => { try { const url = new URL(active.summaryVideo); const id = url.hostname === "youtu.be" ? url.pathname.slice(1) : url.hostname.endsWith("youtube.com") ? url.searchParams.get("v") : ""; return id ? `<section><h2>Book summary video</h2><div class="content-video-embed"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}" title="Book summary" loading="lazy" allowfullscreen></iframe></div></section>` : active.summaryVideo ? `<section><h2>Book summary video</h2><video controls preload="metadata" src="${safeText(active.summaryVideo)}"></video></section>` : ""; } catch { return ""; } })();
    target.innerHTML = `<header>${cover}<div><span>${safeText(labels[active.type])} · ${safeText(active.category || "Learning path")} · ${safeText(active.difficulty || "All levels")}</span><h1>${safeText(active.title)}</h1><p>${safeText(active.description)}</p><small>${safeText(active.author || "")} · ${safeText(active.duration || "Self-paced")}</small></div></header>${objectives ? `<section><h2>Learning objectives</h2><ul>${objectives}</ul></section>` : ""}${summary}<nav><h2>Contents</h2><ol>${active.nodes.filter(module => module.status !== "unpublished").map(module => `<li>${safeText(module.title)}<ol>${module.lessons.filter(lesson => lesson.status !== "unpublished").map(lesson => `<li><a href="#preview-${lesson.id}">${safeText(lesson.title)}</a></li>`).join("")}</ol></li>`).join("")}</ol></nav>${active.nodes.filter(module => module.status !== "unpublished").map(module => `<section class="preview-module"><h2>${safeText(module.title)}</h2><div class="preview-module-media">${moduleMediaPreview(module)}</div>${module.overview ? `<p>${safeText(module.overview)}</p>` : ""}${module.lessons.filter(lesson => lesson.status !== "unpublished").map(lesson => `<article id="preview-${lesson.id}"><h3>${safeText(lesson.title)}</h3>${lesson.blocks.map(renderPreviewBlock).join("")}${lesson.practice ? `<aside><h4>${safeText(lesson.practice.title || "Practice")}</h4><p>${safeText(lesson.practice.instructions)}</p><p>${safeText(lesson.practice.application)}</p></aside>` : ""}${(lesson.quizzes || []).map(quiz => quizMarkup({ ...quiz, text: quiz.question, items: quiz.options })).join("")}</article>`).join("")}${projectPreview(module.project)}</section>`).join("")}`;
    target.querySelectorAll("form.content-quiz").forEach(form => form.addEventListener("submit", event => { event.preventDefault(); const selected = form.querySelector("input:checked"), feedback = form.querySelector(".quiz-feedback"); feedback.textContent = !selected ? "Choose an answer first." : Number(selected.value) === Number(form.dataset.correct) ? `That’s right. ${form.dataset.explanation}` : `Not quite. ${form.dataset.explanation}`; feedback.classList.toggle("correct", !!selected && Number(selected.value) === Number(form.dataset.correct)); feedback.classList.toggle("incorrect", !!selected && Number(selected.value) !== Number(form.dataset.correct)); }));
    for (const block of active.nodes.flatMap(module=>module.lessons||[]).flatMap(lesson=>lesson.blocks||[]).filter(block=>block.type==="game")) {
      const holder=[...target.querySelectorAll("[data-preview-game]")].find(node=>node.dataset.previewGame===block.id);
      if(holder)mountPreviewGame(holder,block.game);
    }
    previewGeneration = generation; previewDialog.showModal();
  }
  function quizMarkup(quiz) {
    const id = `preview-quiz-${uid("q")}`, options = quiz.items || quiz.options || [];
    return `<form class="content-quiz" data-quiz="${id}" data-correct="${Math.max(0, Number(quiz.correct) || 0)}" data-explanation="${safeText(quiz.explanation)}"><h4>Quick check · ${safeText(quiz.text || quiz.question || "Choose the best answer")}</h4><small>${Math.max(0, Number(quiz.points) || 1)} point${Number(quiz.points) === 1 ? "" : "s"}</small>${options.map((option, index) => `<label><input type="radio" name="${id}" value="${index}"> <span>${safeText(option)}</span></label>`).join("")}<button type="submit">Check answer</button><p class="quiz-feedback" aria-live="polite"></p></form>`;
  }
  function renderPreviewBlock(block) {
    const rich = sanitizeRichHtml(block.text || "");
    if (block.type === "image" && (/^https:\/\//i.test(block.url || "") || /^data:image\//i.test(block.url || ""))) return `<figure><img src="${safeText(block.url)}" alt="${safeText(block.text)}"><figcaption>${safeText(block.text)}</figcaption></figure>`;
    if (block.type === "video" && (/^https:\/\//i.test(block.url || "") || /^data:video\//i.test(block.url || ""))) {
      let url; try { url = new URL(block.url); } catch { url = null; }
      const videoId = url?.hostname === "youtu.be" ? url.pathname.slice(1) : url?.hostname.endsWith("youtube.com") ? url.searchParams.get("v") : null;
      return videoId ? `<div class="content-video-embed"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}" title="${safeText(block.text || "Lesson video")}" loading="lazy" allowfullscreen></iframe></div>` : `<video controls preload="metadata" src="${safeText(block.url)}"></video>`;
    }
    if (block.type === "audio" && (/^https:\/\//i.test(block.url || "") || /^data:audio\//i.test(block.url || ""))) return `<audio controls preload="metadata" src="${safeText(block.url)}"></audio>`;
    if (["pdf", "link"].includes(block.type) && /^https:\/\//i.test(block.url || "")) return `<p><a href="${safeText(block.url)}" target="_blank" rel="noopener noreferrer">${safeText(block.text || `Open ${blockLabel[block.type]}`)}</a></p>`;
    if (block.type === "callout") return `<aside class="preview-callout">${rich}</aside>`;
    if (block.type === "highlight") return `<mark>${rich}</mark>`;
    if (block.type === "quote") return `<blockquote>${rich}</blockquote>`;
    if (block.type === "code") return `<pre><code>${safeText(block.text)}</code></pre>`;
    if (block.type === "practice") return `<aside><h4>${safeText(block.text || "Practice")}</h4><p>${safeText(block.instructions)}</p><p>${safeText(block.application)}</p></aside>`;
    if (block.type === "game") return `<div data-preview-game="${safeText(block.id)}"></div>`;
    if (block.type === "quiz") return quizMarkup({ ...block, question: block.text, options: block.items });
    if (block.type === "heading") return `<h2>${rich}</h2>`;
    if (block.type === "subheading") return `<h3>${rich}</h3>`;
    if (block.type === "bullet") return /^<ul[\s>]/i.test(rich) ? rich : `<ul>${rich}</ul>`;
    if (block.type === "numbered") return /^<ol[\s>]/i.test(rich) ? rich : `<ol>${rich}</ol>`;
    return rich;
  }
  async function duplicateRecord(item) {
    if (!Array.isArray(item.nodes)) item = JSON.parse((await workflow({ action: "get", id: item.id })).body.payload);
    const copy = normalizeContent(structuredClone(item)); copy.id = uid(slug(copy.title)); copy.title += " (copy)"; copy.status = "draft"; copy.updatedAt = Date.now(); copy.nodes = copy.nodes.map(module => ({ ...module, id: uid("chapter"), lessons: module.lessons.map(lesson => ({ ...lesson, id: uid("lesson"), blocks: lesson.blocks.map(block => ({ ...block, id: uid("block") })) })) }));
    void workflow({ action: "save", id: copy.id, expectedRevision: 0, payload: JSON.stringify(copy) }).then(result => { records[copy.id] = result.index; drawList(); }).catch(failure => alert(`Could not duplicate content. ${failure.message}`));
  }
  function wire() {
    $("createLearningContent").onclick = () => { editingMeta = false; createForm.reset(); fillMetaForm(); $("createLearningContentTitle").textContent = "Create New Content"; createForm.querySelector('[type="submit"]').textContent = "Create and build structure"; error(""); createDialog.showModal(); };
    async function uploadMeta(fileInput, field) {
      const file = fileInput.files?.[0]; if (!file) return;
      const submit = createForm.querySelector('[type="submit"]'); submit.disabled = true;
      try { createForm.elements[field].value = await uploadLearningMedia(file, progress => error("Uploading " + progress + "%")); error(""); }
      catch (failure) { error(failure.message); }
      finally { fileInput.value = ""; submit.disabled = false; }
    }
    createForm.elements.summaryVideoFile.onchange = event => uploadMeta(event.target, "summaryVideo");
    createForm.elements.coverFile.onchange = event => uploadMeta(event.target, "cover");
    $("closeCreateLearningContent").onclick = () => createDialog.close();
    createForm.onsubmit = async event => {
      event.preventDefault(); if (!canEditLearning(role())) return;
      const fields = Object.fromEntries(["title", "type", "author", "description", "cover", "summaryVideo", "duration", "category", "difficulty"].map(key => [key, String(createForm.elements[key].value || "").trim()]));
      const certificate = { title: String(createForm.elements.certificateTitle.value || "Certificate of completion").trim(), signature: String(createForm.elements.certificateSignature.value || "Semicolon Learning Team").trim(), accent: String(createForm.elements.certificateAccent.value || "#d8b458"), requireProjects: createForm.elements.certificateRequireProjects.checked };
      if (fields.cover && !/^https:\/\//i.test(fields.cover) && !/^data:image\//i.test(fields.cover)) { error("Paste an HTTPS image URL or upload an image file."); return; }
      if (fields.summaryVideo && !/^https:\/\//i.test(fields.summaryVideo) && !/^data:video\//i.test(fields.summaryVideo)) { error("Paste an HTTPS video link or upload a video file."); return; }
      const objectives = createForm.elements.objectives.value.split(/\r?\n/).map(item => item.trim()).filter(Boolean);
      const translationReview = { bnReviewed: createForm.elements.bnReviewed.checked };
      if (editingMeta && active) { Object.assign(active, fields, { objectives, certificate, translationReview }); editingMeta = false; createDialog.close(); setDirty(); drawMeta(); drawTree(); return; }
      const content = normalizeContent(emptyContent({ ...fields, objectives, certificate, translationReview, id: uid(slug(fields.title)) }));
      content.nodes.push(makeModule("Introduction — Full Overview"));
      const payload = JSON.stringify(content); const submit = createForm.querySelector('[type="submit"]'); submit.disabled = true; error("");
      try {
        const result = await workflow({ action: "save", id: content.id, expectedRevision: 0, payload });
        records[content.id] = result.index; createDialog.close(); drawList(); void openContent(content.id, records[content.id]);
      } catch (failure) { error(failure.message); } finally { submit.disabled = false; }
    };
    $("backToContentList").onclick = () => { if (dirty) { void save().then(saved => { if (saved) returnToList(); }); return; } returnToList(); };
    $("addContentModule").onclick = addModule; $("addContentLesson").onclick = addLesson;
    $("addFinalProject").onclick = () => {
      let project = active.nodes.find(node => node.finalProject);
      if (!project) {
        project = makeModule("Final Project"); project.finalProject = true;
        const lesson = makeLesson("Your real-life application");
        lesson.blocks.push({ ...newBlock("heading"), text: "Put the ideas into practice" }, { ...newBlock("paragraph"), text: "Describe the outcome you want to achieve using what you learned." });
        lesson.practice = { title: "Final project", instructions: "Choose one idea from this course or book and apply it to a real situation.", application: "Write what you will try, when you will try it, and how you will know it helped.", submission: "Written response" };
        project.lessons.push(lesson); active.nodes.push(project); selected = lesson.id;
      } else selected = project.id;
      setDirty(); drawTree(); drawNode();
    };
    $("contentTreeSearch").oninput = drawTree; $("learningContentSearch").oninput = drawList; $("learningContentStatus").onchange = drawList; $("learningContentType").onchange = drawList;
    $("previewLearningContent").onclick = preview; $("closeLearningContentPreview").onclick = () => previewDialog.close();
    $("validateLearningContent").onclick = validateCurrent;
    $("contentRevisionSelect").onchange = event => { $("contentRevisionRestore").disabled = event.target.value === "current" || dirty; };
    $("contentRevisionRestore").onclick = () => {
      const revision = history.find((item, index) => (item.id || `legacy-${item.revision}-${history.length - index - 1}`) === $("contentRevisionSelect").value);
      if (!active || !revision || !confirm(`Restore saved revision ${revision.revision}? The current version will remain in history.`)) return;
      try { const id = active.id, currentRevision = active.revision; active = normalizeContent(JSON.parse(revision.payload)); active.id = id; active.revision = currentRevision; dirty = true; generation++; drawMeta(); drawTree(); drawNode(); status(`Revision ${revision.revision} restored locally · save to make it current`); $("contentRevisionRestore").disabled = true; clearTimeout(timer); timer = setTimeout(() => void save(), 850); }
      catch { status("That saved revision could not be restored."); }
    };
    $("migrateLearningMedia").onclick = async () => {
      if (!active || !canEditLearning(role())) return;
      const item = active, candidates = [];
      function collect(parent, key) {
        const value = parent?.[key];
        if (typeof value === "string" && /^data:(?:image|video|audio|application\/pdf)/i.test(value)) candidates.push({ parent, key, value });
      }
      collect(item, "cover"); collect(item, "summaryVideo");
      for (const module of item.nodes || []) {
        collect(module, "cover"); collect(module, "introVideo"); collect(module.project, "resourceUrl");
        for (const resource of module.resources || []) collect(resource, "url");
        for (const lesson of module.lessons || []) for (const block of lesson.blocks || []) collect(block, "url");
      }
      if (!candidates.length) { status("No embedded media found."); return; }
      if (!confirm("Upload " + candidates.length + " embedded files to Firebase Storage and replace their links?")) return;
      const btn = $("migrateLearningMedia"); btn.disabled = true;
      let migrated = 0, failed = 0;
      try {
        for (const candidate of candidates) {
          if (active !== item || !canEditLearning(role())) break;
          try {
            const blob = await (await fetch(candidate.value)).blob();
            const ext = (blob.type.split("/")[1] || "file").replace(/[^a-z0-9]/gi, "");
            const url = await uploadLearningMedia(new File([blob], "embedded-" + (migrated + failed + 1) + "." + ext, { type: blob.type }));
            if (active !== item || candidate.parent[candidate.key] !== candidate.value) continue;
            candidate.parent[candidate.key] = url; migrated++; setDirty(); status("Migrated " + migrated + " of " + candidates.length + " embedded files…");
          } catch { failed++; }
        }
        if (active === item) {
          drawMeta(); drawTree(); drawNode();
          if (migrated && !(await save())) { status("Media uploaded; content changes still need to be saved."); return; }
          status(migrated + " migrated to Storage" + (failed ? " · " + failed + " could not upload" : ""));
        }
      } finally { btn.disabled = false; }
    };
    $("duplicateLearningContent").onclick = () => { if (active) void duplicateRecord(active).catch(failure => alert(`Could not duplicate content. ${failure.message}`)); };
    $("deleteLearningContent").onclick = async () => {
      if (!active || !confirm(`Delete “${active.title}” and all of its modules and lessons?`)) return;
      const id = active.id;
      try {
        await workflow({ action: "delete", id });
        delete records[id]; active = null; selected = null; dirty = false; returnToList();
      } catch (failure) { status(`Delete failed · ${failure.message}`); }
    };
    $("reloadLatestLearningContent").onclick = () => {
      if (!active || !confirm("Discard local edits and reload the latest saved version?")) return;
      const id = active.id; dirty = false; void openContent(id, records[id]);
    };
    $("publishLearningContent").onclick = async () => {
      if (!active) return;
      const button = $("publishLearningContent"); button.disabled = true;
      try {
        if (activeReview?.status === "pending") {
          if (!confirm("Approve this exact submitted revision and publish it to learners?")) return;
          const result = await workflow({ action: "review", id: active.id, decision: "approved" });
          active = normalizeContent(JSON.parse(result.body.payload)); active.id = result.index.meta ? JSON.parse(result.index.meta).id : active.id;
          active.revision = result.body.revision; activeSource = "published"; activeReview = result.review; history = result.body.history || [];
          records[active.id] = result.index; drawHistory(); drawMeta(); drawTree(); drawNode(); status("Approved and published."); updateWorkflowControls(); drawList(); return;
        }
        if (active.status === "published" && activeSource === "published") {
          active.status = "draft"; setDirty(); status("Creating a private review draft. The published version stays live until approval."); return;
        }
        if (dirty && !(await save())) return;
        if (previewGeneration !== generation) { preview(); status("Review the learner preview, then submit this version for approval."); return; }
        const audit = validateCurrent();
        if (audit.errors.length) { alert("Fix these issues before requesting review:\n\n" + audit.errors.slice(0, 8).join("\n")); return; }
        if (audit.warnings.length && !confirm("Review notes:\n\n" + audit.warnings.slice(0, 8).join("\n") + "\n\nSubmit this version anyway?")) return;
        const result = await workflow({ action: "submit", id: active.id, revision: active.revision });
        activeReview = result.review; records[active.id] = result.index;
        status("Submitted for independent review. Learners will keep seeing the current published version until approval."); updateWorkflowControls(); drawList();
      } catch (failure) {
        status(`Review action failed · ${failure.message}`);
      } finally {
        button.disabled = false; updateWorkflowControls();
      }
    };
    $("reviewLearningContent").onclick = async () => {
      if (!active || activeReview?.status !== "pending") return;
      const note = prompt("What should the author change before resubmitting?")?.trim();
      if (!note) return;
      try {
        const result = await workflow({ action: "review", id: active.id, decision: "changes_requested", note });
        activeReview = result.review; records[active.id] = result.index;
        status("Changes requested. The author can revise the draft and submit it again."); updateWorkflowControls(); drawList();
      } catch (failure) { status(`Review action failed · ${failure.message}`); }
    };
    $("unpublishLearningContent").onclick = async () => {
      if (!active || !confirm(`Unpublish “${active.title}”? Learners will no longer be able to open it.`)) return;
      try {
        const result = await workflow({ action: "unpublish", id: active.id });
        active = normalizeContent(JSON.parse(result.body.payload)); active.id = JSON.parse(result.index.meta).id; active.revision = result.body.revision;
        activeSource = "draft"; activeReview = null; history = result.body.history || []; records[active.id] = result.index;
        dirty = false; generation++; previewGeneration = -1; drawHistory(); drawMeta(); drawTree(); drawNode(); status("Content unpublished. It is now a private draft."); updateWorkflowControls(); drawList();
      } catch (failure) { status(`Unpublish failed · ${failure.message}`); }
    };
  }
  function returnToList() { active = null; activeSource = null; activeReview = null; selected = null; editor.hidden = true; home.hidden = false; drawList(); }
  wire();
  return {
    start() {
      if (stop) return;
      stop = onValue(ref(db, indexRoot), snapshot => {
        records = snapshot.val() || {}; drawList();
        const record = active && records[active.id];
        if (!record || dirty || saving) return;
        const newerDraft = activeSource === "draft" && Number(record.draftRevision || 0) > (active.revision || 0);
        const newerPublished = activeSource === "published" && Number(record.contentRevision || 0) > (active.revision || 0);
        const reviewChanged = (record.reviewStatus || null) !== (activeReview?.status || null);
        if (newerDraft || newerPublished || reviewChanged) void openContent(active.id, record);
      });
    },
    stop() { if (stop) { stop(); stop = null; } if (dirty) { clearTimeout(timer); timer = setTimeout(() => void save(), 0); } else clearTimeout(timer); },
    flush() { return dirty ? save() : Promise.resolve(true); },
    async open(id) { const record = records[id] || (await get(ref(db, `${indexRoot}/${id}`))).val(); if (record) await openContent(id, record); }
  };
}
