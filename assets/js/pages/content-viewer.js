import { attachVoiceControls, stopVoice } from "../core/voice-learning.js";
import { mountGameQuestion } from "../core/game-engine.js";
import { checkGameAnswer } from "../core/game-rules.js";
import { translateLearningNodes } from "../core/learning-translation.js";
import { auth } from "../core/firebase.js";
import { readSiteData, siteDatabase } from "../core/site-data.js";
import { readContentProgress, saveContentProgress, flushContentProgress } from "../core/content-progress.js";
import { currentAccess, onAccessChanged } from "../core/access.js";
import { issueVerifiedCertificate, verificationLink } from "../core/certificates.js";

const host = document.getElementById("publishedLearningContent");
const escapeHTML = value => String(value ?? "").replace(/[&<>\"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[character]));
let contentId = "";
try { contentId = decodeURIComponent(location.hash.slice(1)); } catch { contentId = ""; }
let activeItem = null, refreshCompletion = null, activeOwner = null;
let learnerProgress = { completed: [], quizzes: {}, projects: {}, certificateId: "" };

let previousProgress;
function readLearnerProgress() {
  previousProgress = readContentProgress(contentId);
  return structuredClone(previousProgress);
}
function writeLearnerProgress() {
  saveContentProgress(contentId, previousProgress, learnerProgress);
  previousProgress = structuredClone(learnerProgress);
}

function normalizeItem(item) {
  const value = item && typeof item === "object" ? item : {};
  value.nodes = (Array.isArray(value.nodes) ? value.nodes : []).filter(module => module?.status !== "unpublished").map(module => ({
    ...module,
    status: module.status || "published",
    lessons: (Array.isArray(module.lessons) ? module.lessons : []).filter(lesson => lesson?.status !== "unpublished").map(lesson => ({
      ...lesson, status: lesson.status || "published", blocks: Array.isArray(lesson.blocks) ? lesson.blocks : [], quizzes: Array.isArray(lesson.quizzes) ? lesson.quizzes : Array.isArray(lesson.quiz) ? lesson.quiz : lesson.quiz ? [lesson.quiz] : []
    })),
    resources: Array.isArray(module.resources) ? module.resources : []
  }));
  return value;
}

function cleanHtml(html) {
  const parsed = new DOMParser().parseFromString(`<body>${html || ""}</body>`, "text/html");
  const allowed = new Set(["P", "H1", "H2", "H3", "STRONG", "B", "EM", "I", "U", "UL", "OL", "LI", "BLOCKQUOTE", "TABLE", "TBODY", "THEAD", "TR", "TD", "TH", "A", "BR", "SPAN", "PRE", "CODE"]);
  const visit = node => [...node.childNodes].forEach(child => {
    if (child.nodeType !== Node.ELEMENT_NODE) { if (child.nodeType !== Node.TEXT_NODE) child.remove(); return; }
    if (!allowed.has(child.tagName)) { visit(child); child.replaceWith(...child.childNodes); return; }
    for (const attr of [...child.attributes]) if (!(child.tagName === "A" && attr.name === "href" && /^https:\/\//i.test(attr.value))) child.removeAttribute(attr.name);
    visit(child);
  });
  visit(parsed.body); return parsed.body.innerHTML;
}
function validMedia(url, type) {
  if (/^https:\/\//i.test(url || "")) return true;
  const mime = { image: "image/", video: "video/", audio: "audio/", pdf: "application/pdf" }[type];
  return !!mime && new RegExp(`^data:${mime.replace("/", "\\/")}`, "i").test(url || "");
}
function videoMarkup(url, title) {
  let parsed; try { parsed = new URL(url); } catch { parsed = null; }
  const videoId = parsed?.hostname === "youtu.be" ? parsed.pathname.slice(1) : parsed?.hostname?.endsWith("youtube.com") ? parsed.searchParams.get("v") : null;
  if (videoId) return `<div class="content-video-embed"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}" title="${escapeHTML(title || "Lesson video")}" loading="lazy" allowfullscreen></iframe></div>`;
  return `<video controls preload="metadata" src="${escapeHTML(url)}"></video>`;
}
function mediaBlock(block) {
  const caption = escapeHTML(block.text || "");
  if (!validMedia(block.url, block.type)) return "";
  if (block.type === "image") return `<figure><img src="${escapeHTML(block.url)}" alt="${caption}"><figcaption>${caption}</figcaption></figure>`;
  if (block.type === "video") return videoMarkup(block.url, caption);
  if (block.type === "audio") return `<audio controls preload="metadata" src="${escapeHTML(block.url)}"></audio>`;
  return `<p><a href="${escapeHTML(block.url)}" target="_blank" rel="noopener noreferrer">${caption || "Open PDF resource"}</a></p>`;
}
function quizMarkup(quiz, key) {
  const id = `quiz-${Math.random().toString(36).slice(2)}`;
  return `<form class="content-quiz" data-quiz="${id}" data-quiz-key="${escapeHTML(key)}" data-correct="${Math.max(0, Number(quiz.correct) || 0)}" data-explanation="${escapeHTML(quiz.explanation)}"><h4>Quick check · ${escapeHTML(quiz.text || quiz.question || "Choose the best answer")}</h4><small>${Math.max(0, Number(quiz.points) || 1)} point${Number(quiz.points) === 1 ? "" : "s"}</small>${(quiz.items || []).map((option, index) => `<label><input type="radio" name="${id}" value="${index}"> <span>${escapeHTML(option)}</span></label>`).join("")}<button type="submit">Check answer</button><p class="quiz-feedback" aria-live="polite"></p></form>`;
}
function renderBlock(block, key) {
  const rich = cleanHtml(block.text);
  if (["image", "video", "audio", "pdf"].includes(block.type)) return mediaBlock(block);
  if (block.type === "callout") return `<aside class="content-callout">${rich}</aside>`;
  if (block.type === "highlight") return `<mark>${rich}</mark>`;
  if (block.type === "quote") return `<blockquote>${rich}</blockquote>`;
  if (block.type === "code") return `<pre><code>${escapeHTML(block.text)}</code></pre>`;
  if (block.type === "heading") return `<h2>${rich}</h2>`;
  if (block.type === "subheading") return `<h3>${rich}</h3>`;
  if (block.type === "bullet") return `<ul>${rich}</ul>`;
  if (block.type === "numbered") return `<ol>${rich}</ol>`;
  if (block.type === "link" && /^https:\/\//i.test(block.url || "")) return `<p><a href="${escapeHTML(block.url)}" target="_blank" rel="noopener noreferrer">${rich || escapeHTML(block.url)}</a></p>`;
  if (block.type === "practice") return `<aside class="content-practice"><h4>${escapeHTML(block.text || "Practice activity")}</h4><p>${escapeHTML(block.instructions)}</p><p><strong>Try it in real life</strong><br>${escapeHTML(block.application)}</p><small>Submit as ${escapeHTML(block.submission || "Written response")}</small></aside>`;
  if (block.type === "game") return `<div class="content-interactive-game" data-content-game="${escapeHTML(key)}"></div>`;
  if (block.type === "quiz") return quizMarkup({ ...block, items: block.items }, key || block.id || "block-quiz");
  return rich;
}
function moduleMedia(module) {
  const cover = validMedia(module.cover, "image") ? `<figure class="content-module-cover"><img src="${escapeHTML(module.cover)}" alt="${escapeHTML(module.title)} cover"></figure>` : "";
  const video = validMedia(module.introVideo, "video") ? `<section class="content-module-video"><h3>Module introduction</h3>${videoMarkup(module.introVideo, `${module.title} introduction`)}</section>` : "";
  const resources = (module.resources || []).filter(resource => /^https:\/\//i.test(resource.url || "") || validMedia(resource.url, resource.type)).map(resource => `<li><a href="${escapeHTML(resource.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(resource.title || resource.type || "Learning resource")}</a></li>`).join("");
  return `${cover}${video}${resources ? `<aside class="content-resources"><h3>Module resources</h3><ul>${resources}</ul></aside>` : ""}`;
}
function moduleProject(module) {
  const project = module.project;
  if (!project) return "";
  const projectId = module.id, saved = learnerProgress.projects[projectId] || {};
  return `<section class="content-module-project" data-project="${escapeHTML(projectId)}"><h3>${escapeHTML(project.title || "Module project")}</h3><p>${escapeHTML(project.instructions)}</p><p>${escapeHTML(project.application)}</p>${project.resourceUrl ? `<p><a href="${escapeHTML(project.resourceUrl)}" target="_blank" rel="noopener noreferrer">Open project resource</a></p>` : ""}<small>${escapeHTML(project.submission || "Written response")}${project.required === false ? " · optional" : " · required before the next module"}</small><form class="content-project-form" data-project-form="${escapeHTML(projectId)}"><label>Student response<textarea name="response" rows="4" placeholder="Describe what you tried and what you learned.">${escapeHTML(saved.response || "")}</textarea></label><label>Supporting file or link<input name="resourceUrl" type="url" value="${escapeHTML(saved.resourceUrl || "")}" placeholder="https://…"></label><label><input name="peerReviewOptIn" type="checkbox"${saved.peerReviewOptIn ? " checked" : ""}> Share this project with my classroom peers for feedback</label><button type="submit">Submit project</button><p class="content-project-status" role="status"></p></form><button type="button" class="content-project-complete${saved.completed ? " completed" : ""}" data-project-complete="${escapeHTML(projectId)}">${saved.completed ? "Project completed ✓ · Undo" : "Mark project complete"}</button></section>`;
}
function makeCertificateId() { return `SC-${contentId.toUpperCase().slice(0, 18)}-${Date.now().toString(36).toUpperCase()}`; }

function draw(item) {
  stopVoice();
  activeItem = normalizeItem(item); learnerProgress = readLearnerProgress();
  activeOwner = currentAccess().status === "user" ? currentAccess().user.uid : "guest";
  const image = activeItem.cover ? `<img class="student-content-cover" src="${escapeHTML(activeItem.cover)}" alt="${escapeHTML(activeItem.title)} cover">` : "";
  const type = { book: "Book", course: "Course", program: "Learning Program" }[activeItem.type] || "Learning Program";
  const objectives = (activeItem.objectives || []).length ? `<section><h2>What you’ll learn</h2><ul>${activeItem.objectives.map(objective => `<li>${escapeHTML(objective)}</li>`).join("")}</ul></section>` : "";
  const summary = activeItem.summaryVideo ? `<section><h2>Book summary video</h2>${validMedia(activeItem.summaryVideo, "video") ? videoMarkup(activeItem.summaryVideo, "Book summary video") : ""}</section>` : "";
  const visibleModules = activeItem.nodes;
  let progressMetadataChanged = false;
  for (const module of visibleModules) {
    const saved = learnerProgress.projects[module.id];
    if (saved?.completed && module.project && (!saved.title || !saved.contentTitle || !saved.skills?.length && module.project.skills?.length)) {
      learnerProgress.projects[module.id] = { ...saved, title: module.project.title || "Module project", contentTitle: activeItem.title || "Learning project", skills: Array.isArray(module.project.skills) ? module.project.skills : [] };
      progressMetadataChanged = true;
    }
  }
  if (progressMetadataChanged) writeLearnerProgress();
  const outline = visibleModules.map(module => `<li>${escapeHTML(module.title)}<ol>${module.lessons.map(lesson => `<li><a href="#${encodeURIComponent(lesson.id)}" data-content-lesson="${escapeHTML(lesson.id)}">${escapeHTML(lesson.title)}</a></li>`).join("")}</ol></li>`).join("");
  const sections = visibleModules.map((module, moduleIndex) => `<section class="content-published-module" data-module-index="${moduleIndex}"><div class="content-module-heading"><h2>${escapeHTML(module.title)}</h2><span class="content-module-state"></span></div>${moduleMedia(module)}${module.overview ? `<p>${escapeHTML(module.overview)}</p>` : ""}${module.lessons.map(lesson => `<article id="${escapeHTML(lesson.id)}" class="content-published-lesson" data-lesson-id="${escapeHTML(lesson.id)}"><h3>${escapeHTML(lesson.title)}</h3>${(lesson.blocks || []).map(block => renderBlock(block, `${lesson.id}-${block.id || "block-quiz"}`)).join("")}${(lesson.quizzes || []).map((quiz, index) => quizMarkup({ ...quiz, text: quiz.question, items: quiz.options }, `${lesson.id}-quiz-${index}`)).join("")}${lesson.practice ? `<aside class="content-practice"><h4>${escapeHTML(lesson.practice.title || "Practice activity")}</h4><p>${escapeHTML(lesson.practice.instructions)}</p><p><strong>Try it in real life</strong><br>${escapeHTML(lesson.practice.application)}</p><small>Submit as ${escapeHTML(lesson.practice.submission || "Written response")}</small></aside>` : ""}<button type="button" class="content-lesson-complete" data-lesson-complete="${escapeHTML(lesson.id)}">Mark lesson complete</button></article>`).join("")}${moduleProject(module)}<p class="content-module-complete-note"></p></section>`).join("");
  host.innerHTML = `<header>${image}<div><span>${escapeHTML(type)} · ${escapeHTML(activeItem.difficulty || "All levels")}</span><h1>${escapeHTML(activeItem.title)}</h1><p>${escapeHTML(activeItem.description)}</p><small>${escapeHTML(activeItem.author || "")} · ${escapeHTML(activeItem.duration || "Self-paced")}</small></div></header>${objectives}${summary}<nav class="content-outline"><h2>Course outline</h2><ol>${outline}</ol></nav>${sections}`;
  const save = document.createElement("a"); save.textContent = "Save note or bookmark"; save.href = "study.html?kind=bookmark&title=" + encodeURIComponent(activeItem.title) + "&href=" + encodeURIComponent("content-viewer.html#" + contentId) + "#notes"; save.target = "_blank"; save.rel = "noopener"; host.querySelector("header")?.append(save);
  host.querySelectorAll("[data-content-lesson]").forEach(link => link.onclick = event => {
    event.preventDefault(); document.getElementById(link.dataset.contentLesson)?.scrollIntoView({ block: "start" });
  });
  const allLessons = visibleModules.flatMap(module => module.lessons);
  host.querySelectorAll(".content-published-lesson").forEach(article => {
    const heading = article.querySelector("h3");
    if (heading) { const controls = document.createElement("div"); heading.after(controls); attachVoiceControls(controls, { text: () => [...article.querySelectorAll("p,h2,h3,li")].filter(node=>!node.closest("form,.content-interactive-game,.voice-controls")).map(node=>node.textContent).join("\n") }); }
  });
  const requireProjectsForCertificate = activeItem.certificate?.requireProjects !== false;
  const requiredProjects = requireProjectsForCertificate ? visibleModules.filter(module => module.project?.required !== false && module.project) : [];
  const requiredQuizzes = lesson => [
    ...(lesson.quizzes || []).map((quiz, index) => ({ quiz, key: `${lesson.id}-quiz-${index}` })),
    ...(lesson.blocks || []).filter(block => block.type === "quiz" || block.type === "game").map(block => ({ quiz: block, key: `${lesson.id}-${block.id || "block-quiz"}` }))
  ].filter(({ quiz }) => quiz.required !== false);
  const lessonReady = lesson => requiredQuizzes(lesson).every(({ key }) => learnerProgress.quizzes[key] === true);
  const moduleComplete = module => module.lessons.every(lesson => learnerProgress.completed.includes(lesson.id)) && (!module.project || module.project.required === false || learnerProgress.projects[module.id]?.completed === true);
  const moduleReady = index => index === 0 || moduleComplete(visibleModules[index - 1]);
  const completion = document.createElement("section"); completion.className = "content-completion";
  const completionStatus = document.createElement("p"); completionStatus.className = "content-completion-status";
  const certificateButton = document.createElement("button"); certificateButton.type = "button"; certificateButton.textContent = "Download completion certificate"; certificateButton.hidden = true; certificateButton.onclick = () => printCertificate(activeItem);
  const verifyButton = document.createElement("button"); verifyButton.type = "button"; verifyButton.textContent = "Make certificate verifiable"; verifyButton.hidden = true;
  const verifyLink = document.createElement("a"); verifyLink.textContent = "Open verification page"; verifyLink.hidden = true;
  verifyButton.onclick = async () => {
    if (currentAccess().status !== "user" || !confirm("Make your name, course and completion date visible to anyone with the verification link?")) return;
    verifyButton.disabled = true;
    try {
      await flushContentProgress(contentId);
      const receipt = await issueVerifiedCertificate("content", contentId);
      learnerProgress.certificateId = receipt.id; writeLearnerProgress();
      verifyLink.href = verificationLink(receipt.id); verifyLink.hidden = false;
      verifyButton.hidden = true;
    } catch { completionStatus.textContent = "Pass the final assessment and sync your completed content before requesting verification."; }
    finally { verifyButton.disabled = false; }
  };
  const examLink = document.createElement("a"); examLink.textContent = "Final assessment"; examLink.href = "assessment.html#content/" + encodeURIComponent(contentId); examLink.hidden = true;
  completion.append(completionStatus, certificateButton, examLink, verifyButton, verifyLink); host.append(completion);
  const gameCards = [];
  function updateCompletion() {
    const checking = currentAccess().status === "checking";
    const courseReady = allLessons.length > 0 && allLessons.every(lesson => learnerProgress.completed.includes(lesson.id)) && requiredProjects.every(module => learnerProgress.projects[module.id]?.completed === true);
    visibleModules.forEach((module, index) => {
      const section = host.querySelector(`[data-module-index="${index}"]`), unlocked = moduleReady(index), complete = moduleComplete(module);
      section.classList.toggle("locked", !unlocked); section.querySelector(".content-module-state").textContent = complete ? "Completed" : unlocked ? "In progress" : "Locked";
      section.querySelector(".content-module-complete-note").textContent = !unlocked ? "Complete the previous module to unlock this one." : complete ? "Module complete. Continue to the next module." : "Finish every lesson and the project to complete this module.";
      section.querySelectorAll("[data-lesson-complete]").forEach(button => { const lesson = allLessons.find(item => item.id === button.dataset.lessonComplete), done = learnerProgress.completed.includes(button.dataset.lessonComplete), ready = lessonReady(lesson); button.disabled = checking || !unlocked || (!done && !ready); button.textContent = done ? "Completed ✓ · Undo" : ready ? "Mark lesson complete" : "Complete the quiz first"; button.classList.toggle("completed", done); });
      const projectButton = section.querySelector("[data-project-complete]");
      if (projectButton) { const done = learnerProgress.projects[projectButton.dataset.projectComplete]?.completed === true; projectButton.disabled = checking || !unlocked || !module.lessons.every(lesson => learnerProgress.completed.includes(lesson.id)); projectButton.textContent = done ? "Project completed ✓ · Undo" : "Mark project complete"; projectButton.classList.toggle("completed", done); }
      const projectForm = section.querySelector(".content-project-form");
      if (projectForm) projectForm.querySelectorAll("input, textarea, button").forEach(control => { control.disabled = checking || !unlocked || !module.lessons.every(lesson => learnerProgress.completed.includes(lesson.id)); });
    });
    host.querySelectorAll("form.content-quiz input, form.content-quiz button").forEach(control => { control.disabled = checking; });
    for (const game of gameCards) {
      game.button.disabled = checking || game.holder.closest(".content-published-module")?.classList.contains("locked") || !game.controller.complete();
      game.holder.classList.toggle("completed-game", learnerProgress.quizzes[game.key] === true);
    }
    completionStatus.textContent = checking ? "Checking your learning account…" : courseReady ? "Course complete! Your certificate is ready." : `${allLessons.filter(lesson => learnerProgress.completed.includes(lesson.id)).length} of ${allLessons.length} lessons complete`;
    certificateButton.hidden = checking || !courseReady;
    examLink.hidden = checking || !courseReady || currentAccess().status !== "user";
    const verified = /^SC-[A-F0-9]{24}$/.test(learnerProgress.certificateId);
    verifyButton.hidden = checking || !courseReady || verified || currentAccess().status !== "user";
    verifyLink.hidden = !courseReady || !verified;
    if (verified) verifyLink.href = verificationLink(learnerProgress.certificateId);
  }
  host.querySelectorAll("[data-lesson-complete]").forEach(button => button.onclick = () => { const key = button.dataset.lessonComplete; if (learnerProgress.completed.includes(key)) learnerProgress.completed = learnerProgress.completed.filter(id => id !== key); else learnerProgress.completed.push(key); writeLearnerProgress(); updateCompletion(); });
  host.querySelectorAll("[data-project-complete]").forEach(button => button.onclick = () => { const key = button.dataset.projectComplete, current = learnerProgress.projects[key] || {}, project = visibleModules.find(module => module.id === key)?.project || {}; learnerProgress.projects[key] = { ...current, title: project.title || "Module project", contentTitle: activeItem.title || "Learning project", skills: Array.isArray(project.skills) ? project.skills : [], completed: !current.completed }; writeLearnerProgress(); updateCompletion(); });
  host.querySelectorAll(".content-project-form").forEach(form => form.onsubmit = async event => {
    event.preventDefault(); const projectId = form.dataset.projectForm, response = form.elements.response.value.trim(), resourceUrl = form.elements.resourceUrl.value.trim();
    const definition = visibleModules.find(module => module.id === projectId)?.project || {};
    learnerProgress.projects[projectId] = { ...(learnerProgress.projects[projectId] || {}), title: definition.title || "Module project", contentTitle: activeItem.title || "Learning project", skills: Array.isArray(definition.skills) ? definition.skills : [], response, resourceUrl, peerReviewOptIn: form.elements.peerReviewOptIn.checked, completed: true, submitted: false }; writeLearnerProgress(); form.querySelector(".content-project-status").textContent = "Saved on this device. Sign in to send it to the admin for review."; updateCompletion();
    if (currentAccess().status !== "user" || !navigator.onLine) return;
    const account = auth.currentUser;
    try {
      let studentName = account.displayName || account.email || "Learner"; try { studentName = JSON.parse(localStorage.getItem("semicolon-about"))?.name || studentName; } catch {}
      const sdk = await siteDatabase(); if (auth.currentUser?.uid !== account.uid) return; await sdk.set(sdk.ref(sdk.db, `contentSubmissions/${contentId}/${account.uid}/${projectId}`), { contentId, uid: account.uid, contentTitle: activeItem.title, studentName, projectId, projectTitle: visibleModules.find(module => module.id === projectId)?.project?.title || "Module project", response, resourceUrl, status: "submitted", feedback: "", updatedAt: sdk.serverTimestamp(), reviewedAt: 0 });
      if (auth.currentUser?.uid !== account.uid) return;
      learnerProgress.projects[projectId].submitted = true; writeLearnerProgress(); form.querySelector(".content-project-status").textContent = "Submitted to the admin for review.";
    } catch { form.querySelector(".content-project-status").textContent = "Saved locally, but could not send it to the admin yet."; }
  });
  host.querySelectorAll("form.content-quiz").forEach(form => form.addEventListener("submit", event => { event.preventDefault(); const selected = form.querySelector("input:checked"), feedback = form.querySelector(".quiz-feedback"); if (!selected) { feedback.textContent = "Choose an answer first."; return; } const correct = Number(form.dataset.correct) === Number(selected.value); feedback.textContent = `${correct ? "That’s right." : "Not quite."} ${form.dataset.explanation || ""}`; feedback.classList.toggle("correct", correct); feedback.classList.toggle("incorrect", !correct); if (correct && form.dataset.quizKey) { learnerProgress.quizzes[form.dataset.quizKey] = true; writeLearnerProgress(); updateCompletion(); } }));
  for (const lesson of allLessons) for (const block of (lesson.blocks||[]).filter(block=>block.type==="game")) {
    const key=lesson.id+"-"+(block.id||"block-quiz");
    const holder=[...host.querySelectorAll("[data-content-game]")].find(node=>node.dataset.contentGame===key);
    if(!holder)continue;
    const mount=document.createElement("div"),button=document.createElement("button"),feedback=document.createElement("p");
    button.type="button";button.className="btn yellow";button.textContent="Check game answer";button.disabled=true;feedback.className="play-feedback";feedback.hidden=true;feedback.setAttribute("role","status");
    holder.append(mount,button,feedback);
    const controller=mountGameQuestion(mount,block.game,ready=>{button.disabled=!ready||currentAccess().status==="checking";});
    gameCards.push({holder,button,controller,key});
    button.onclick=()=>{
      if(button.disabled||!controller.complete())return;
      const correct=checkGameAnswer(block.game,controller.answer());feedback.hidden=false;feedback.className="play-feedback "+(correct?"good":"try");
      feedback.textContent=(correct?"Game completed!":"Not quite — try again.")+(block.game?.explanation?" "+block.game.explanation:"");
      if(correct){learnerProgress.quizzes[key]=true;writeLearnerProgress();updateCompletion();}
    };
  }
  refreshCompletion = updateCompletion;
  updateCompletion();
  void translateLearningNodes(host);
  if (currentAccess().status === "user") {
    const uid = currentAccess().user.uid;
    siteDatabase().then(async sdk => {
      const records = (await sdk.get(sdk.ref(sdk.db, "contentSubmissions/" + contentId + "/" + uid))).val() || {};
      if (currentAccess().user?.uid !== uid) return;
      host.querySelectorAll(".content-project-form").forEach(form => {
        const record = records[form.dataset.projectForm];
        if (!record) return;
        form.querySelector(".content-project-status").textContent = record.status === "reviewed" ? "Reviewed: " + (record.feedback || "No additional feedback.") : "Submitted to the admin for review.";
      });
    }).catch(() => {});
  }
}

async function printCertificate(item) {
  if (!learnerProgress.certificateId) { learnerProgress.certificateId = makeCertificateId(); writeLearnerProgress(); }
  const popup = window.open("", "semicolon-content-certificate", "width=1000,height=740");
  if (!popup) { alert("Allow the certificate window to open, then try again."); return; }
  let name = "Semicolon Learner";
  try { const about = JSON.parse(localStorage.getItem("semicolon-about")); const user = JSON.parse(localStorage.getItem("semicolon-user")); name = about?.name || user?.name || name; } catch {}
  let receipt = null;
  if (/^SC-[A-F0-9]{24}$/.test(learnerProgress.certificateId)) {
    try {
      const sdk = await siteDatabase();
      receipt = (await sdk.get(sdk.ref(sdk.db, "certificates/" + learnerProgress.certificateId))).val();
      if (receipt) name = receipt.name;
    } catch {}
  }
  const certificate = item.certificate || {}, accent = /^#[0-9a-f]{6}$/i.test(certificate.accent || "") ? certificate.accent : "#d8b458";
  const date = new Date(receipt ? receipt.completed + "T12:00:00" : Date.now()).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" });
  popup.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Certificate · ${escapeHTML(item.title)}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f5f3ee;font-family:Georgia,serif;color:#282322}.paper{width:min(900px,90vw);min-height:570px;padding:65px;box-sizing:border-box;text-align:center;background:#fffdf8;border:12px double ${accent};outline:1px solid #282322;outline-offset:-24px;display:flex;flex-direction:column;justify-content:center}.brand{font:800 18px Nunito,sans-serif;letter-spacing:.15em;text-transform:uppercase}.kicker{margin:44px 0 8px;color:${accent};letter-spacing:.16em;text-transform:uppercase}.name{font-size:42px;font-style:italic;border-bottom:1px solid ${accent};padding-bottom:8px;margin:12px}.course{font-size:30px;font-weight:700;max-width:700px;margin:18px auto}.id{margin-top:22px;color:#625d54;font:14px Nunito,sans-serif}.foot{margin-top:26px;color:#625d54}@media print{body{background:white}.paper{width:100vw;height:100vh;border-color:${accent}}}</style></head><body><main class="paper"><div class="brand">Semicolon</div><p class="kicker">${escapeHTML(certificate.title || "Certificate of completion")}</p><p>This certifies that</p><div class="name">${escapeHTML(name)}</div><p>has completed</p><div class="course">${escapeHTML(item.title)}</div><p>including its lessons and required module projects.</p><div class="id">Certificate ID: ${escapeHTML(learnerProgress.certificateId)}</div><div class="foot">${escapeHTML(date)} · ${escapeHTML(certificate.signature || "Semicolon Learning Team")}</div></main><script>window.onload=()=>setTimeout(()=>window.print(),350)</script></body></html>`);
  popup.document.close();
}

window.addEventListener("semicolon:content-progress", () => {
  if (!activeItem) return;
  const uid = currentAccess().status === "user" ? currentAccess().user.uid : "guest";
  if (activeOwner !== uid) { draw(activeItem); return; }
  learnerProgress = readLearnerProgress();
  refreshCompletion?.();
});
onAccessChanged(() => { if (activeItem) { const uid = currentAccess().status === "user" ? currentAccess().user.uid : "guest"; if (activeOwner !== uid) draw(activeItem); else refreshCompletion?.(); } });

try {
  if (!/^[a-z0-9-]{1,80}$/.test(contentId)) throw new Error("Choose a book or course from the Book Club.");
  const record = await readSiteData(`learningContents/${contentId}`);
  const item = record?.payload ? JSON.parse(record.payload) : null;
  if (!item || item.status !== "published") throw new Error("This learning content is unavailable right now.");
  draw(item);
} catch (error) {
  host.replaceChildren(); const heading = document.createElement("h1"), note = document.createElement("p"), link = document.createElement("a"); heading.textContent = "Learning content"; note.textContent = error.message || "Could not load this content."; link.href = "programs.html#book-club"; link.textContent = "Return to Book Club"; host.append(heading, note, link);
}
