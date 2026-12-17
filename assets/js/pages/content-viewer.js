import { readSiteData } from "../core/site-data.js";
import { OWNER_KEY } from "../core/progress.js";

const host = document.getElementById("publishedLearningContent");
const escapeHTML = value => String(value ?? "").replace(/[&<>\"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[character]));
let contentId = "";
try { contentId = decodeURIComponent(location.hash.slice(1)); } catch { contentId = ""; }
let activeItem = null, learnerProgress = { completed: [], finalProjectComplete: false };
const progressKey = () => `semicolon-content-completion-${localStorage.getItem(OWNER_KEY) || "guest"}-${contentId}`;
function readLearnerProgress() { try { const saved = JSON.parse(localStorage.getItem(progressKey())); return { completed: Array.isArray(saved?.completed) ? saved.completed : [], finalProjectComplete: saved?.finalProjectComplete === true }; } catch { return { completed: [], finalProjectComplete: false }; } }
function writeLearnerProgress() { try { localStorage.setItem(progressKey(), JSON.stringify(learnerProgress)); } catch {} }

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
function mediaBlock(block) {
  const caption = escapeHTML(block.text || "");
  if (!validMedia(block.url, block.type)) return "";
  if (block.type === "image") return `<figure><img src="${escapeHTML(block.url)}" alt="${caption}"><figcaption>${caption}</figcaption></figure>`;
  if (block.type === "video") {
    let url; try { url = new URL(block.url); } catch { url = null; }
    const videoId = url?.hostname === "youtu.be" ? url.pathname.slice(1) : url?.hostname.endsWith("youtube.com") ? url.searchParams.get("v") : null;
    if (videoId) return `<div class="content-video-embed"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}" title="${caption || "Lesson video"}" loading="lazy" allowfullscreen></iframe></div>`;
    return `<video controls preload="metadata" src="${escapeHTML(block.url)}"></video>`;
  }
  if (block.type === "audio") return `<audio controls preload="metadata" src="${escapeHTML(block.url)}"></audio>`;
  return `<p><a href="${escapeHTML(block.url)}" target="_blank" rel="noopener noreferrer">${caption || "Open PDF resource"}</a></p>`;
}
function renderBlock(block) {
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
  if (block.type === "quiz") return quizMarkup(block);
  return rich;
}
function quizMarkup(quiz) {
  const id = `quiz-${Math.random().toString(36).slice(2)}`;
  return `<form class="content-quiz" data-quiz="${id}" data-correct="${Math.max(0, Number(quiz.correct) || 0)}" data-explanation="${escapeHTML(quiz.explanation)}"><h4>Quick check · ${escapeHTML(quiz.text || quiz.question || "Choose the best answer")}</h4><small>${Math.max(0, Number(quiz.points) || 1)} point${Number(quiz.points) === 1 ? "" : "s"}</small>${(quiz.items || []).map((option, index) => `<label><input type="radio" name="${id}" value="${index}"> <span>${escapeHTML(option)}</span></label>`).join("")}<button type="submit">Check answer</button><p class="quiz-feedback" aria-live="polite"></p></form>`;
}

function draw(item) {
  activeItem = item; learnerProgress = readLearnerProgress();
  const image = item.cover ? `<img class="student-content-cover" src="${escapeHTML(item.cover)}" alt="${escapeHTML(item.title)} cover">` : "";
  const type = { book: "Book", course: "Course", program: "Learning Program" }[item.type] || "Learning Program";
  const objectives = (item.objectives || []).length ? `<section><h2>What you’ll learn</h2><ul>${item.objectives.map(objective => `<li>${escapeHTML(objective)}</li>`).join("")}</ul></section>` : "";
  const video = item.summaryVideo ? (() => {
    let url; try { url = new URL(item.summaryVideo); } catch { return ""; }
    const videoId = url.hostname === "youtu.be" ? url.pathname.slice(1) : url.hostname.endsWith("youtube.com") ? url.searchParams.get("v") : null;
    return videoId ? `<section><h2>The book in under 20 minutes</h2><div class="content-video-embed"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}" title="Book summary video" loading="lazy" allowfullscreen></iframe></div></section>` : `<section><h2>Book summary video</h2><video controls preload="metadata" src="${escapeHTML(item.summaryVideo)}"></video></section>`;
  })() : "";
  host.innerHTML = `<header>${image}<div><span>${escapeHTML(type)} · ${escapeHTML(item.difficulty || "All levels")}</span><h1>${escapeHTML(item.title)}</h1><p>${escapeHTML(item.description)}</p><small>${escapeHTML(item.author || "")} · ${escapeHTML(item.duration || "Self-paced")}</small></div></header>${objectives}${video}<nav class="content-outline"><h2>Course outline</h2><ol>${(item.nodes || []).map(module => `<li><details open><summary>${escapeHTML(module.title)}</summary><ol>${(module.lessons || []).map(lesson => `<li><a href="#${encodeURIComponent(lesson.id)}">${escapeHTML(lesson.title)}</a></li>`).join("")}</ol></details></li>`).join("")}</ol></nav>${(item.nodes || []).map(module => `<section class="content-published-module"><h2>${escapeHTML(module.title)}</h2>${module.overview ? `<p>${escapeHTML(module.overview)}</p>` : ""}${(module.lessons || []).map(lesson => `<article id="${escapeHTML(lesson.id)}" class="content-published-lesson"><h3>${escapeHTML(lesson.title)}</h3>${(lesson.blocks || []).map(renderBlock).join("")}${lesson.practice ? `<aside class="content-practice"><h4>${escapeHTML(lesson.practice.title || "Practice activity")}</h4><p>${escapeHTML(lesson.practice.instructions)}</p><p><strong>Try it in real life</strong><br>${escapeHTML(lesson.practice.application)}</p><small>Submit as ${escapeHTML(lesson.practice.submission || "Written response")}</small></aside>` : ""}${lesson.quiz ? quizMarkup({ ...lesson.quiz, text: lesson.quiz.question, items: lesson.quiz.options }) : ""}</article>`).join("")}</section>`).join("")}`;
  const allLessons = (item.nodes || []).flatMap(module => (module.lessons || []).map(lesson => ({ ...lesson, isFinalProject: module.finalProject === true })));
  const projectLessons = allLessons.filter(lesson => lesson.isFinalProject);
  const completion = document.createElement("section"); completion.className = "content-completion";
  const completionStatus = document.createElement("p"); completionStatus.className = "content-completion-status";
  const certificateButton = document.createElement("button"); certificateButton.type = "button"; certificateButton.textContent = "Download completion certificate";
  certificateButton.onclick = () => printCertificate(item);
  completion.append(completionStatus, certificateButton); host.append(completion);
  for (const lesson of allLessons) {
    const article = host.querySelector(`#${CSS.escape(lesson.id)}`); if (!article) continue;
    const button = document.createElement("button"); button.type = "button"; button.className = "content-lesson-complete"; button.dataset.lessonId = lesson.id;
    button.textContent = lesson.isFinalProject ? "Mark final project complete" : "Mark lesson complete"; article.append(button);
    button.onclick = () => {
      const isDone = learnerProgress.completed.includes(lesson.id);
      learnerProgress.completed = isDone ? learnerProgress.completed.filter(id => id !== lesson.id) : [...learnerProgress.completed, lesson.id];
      learnerProgress.finalProjectComplete = projectLessons.length > 0 && projectLessons.every(project => learnerProgress.completed.includes(project.id));
      writeLearnerProgress(); updateCompletion();
    };
  }
  function updateCompletion() {
    const done = allLessons.filter(lesson => learnerProgress.completed.includes(lesson.id)).length;
    const projectReady = !projectLessons.length || (learnerProgress.finalProjectComplete && projectLessons.every(project => learnerProgress.completed.includes(project.id)));
    const complete = allLessons.length > 0 && done === allLessons.length && projectReady;
    completionStatus.textContent = `${done} of ${allLessons.length} lessons complete${projectLessons.length ? learnerProgress.finalProjectComplete ? " · final project complete" : " · finish the final project for your certificate" : ""}`;
    certificateButton.hidden = !complete;
    host.querySelectorAll(".content-lesson-complete").forEach(button => {
      const lesson = allLessons.find(item => item.id === button.dataset.lessonId), marked = learnerProgress.completed.includes(button.dataset.lessonId);
      button.textContent = marked ? "Completed ✓ · Undo" : lesson?.isFinalProject ? "Mark final project complete" : "Mark lesson complete";
      button.classList.toggle("completed", marked);
    });
  }
  updateCompletion();
  host.querySelectorAll("form.content-quiz").forEach(form => form.addEventListener("submit", event => {
    event.preventDefault(); const selected = form.querySelector("input:checked"), feedback = form.querySelector(".quiz-feedback");
    if (!selected) { feedback.textContent = "Choose an answer first."; return; }
    const correct = Number(form.dataset.correct) === Number(selected.value);
    feedback.textContent = `${correct ? "That’s right." : "Not quite."} ${form.dataset.explanation || ""}`;
    feedback.classList.toggle("correct", correct); feedback.classList.toggle("incorrect", !correct);
  }));
}

function printCertificate(item) {
  const popup = window.open("", "semicolon-content-certificate", "width=1000,height=740");
  if (!popup) { alert("Allow the certificate window to open, then try again."); return; }
  let name = "Semicolon Learner";
  try { const about = JSON.parse(localStorage.getItem("semicolon-about")); const user = JSON.parse(localStorage.getItem("semicolon-user")); name = about?.name || user?.name || name; } catch {}
  const date = new Date().toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" });
  popup.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Certificate · ${escapeHTML(item.title)}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f5f3ee;font-family:Georgia,serif;color:#282322}.paper{width:min(900px,90vw);min-height:570px;padding:65px;box-sizing:border-box;text-align:center;background:#fffdf8;border:12px double #d8b458;outline:1px solid #282322;outline-offset:-24px;display:flex;flex-direction:column;justify-content:center}.brand{font:800 18px Nunito,sans-serif;letter-spacing:.15em;text-transform:uppercase}.kicker{margin:44px 0 8px;color:#8a6a20;letter-spacing:.16em;text-transform:uppercase}.name{font-size:42px;font-style:italic;border-bottom:1px solid #d8b458;padding-bottom:8px;margin:12px}.course{font-size:30px;font-weight:700;max-width:700px;margin:18px auto}.foot{margin-top:40px;color:#625d54}@media print{body{background:white}.paper{width:100vw;height:100vh;border-color:#d8b458}}</style></head><body><main class="paper"><div class="brand">Semicolon</div><p class="kicker">Certificate of completion</p><p>This certifies that</p><div class="name">${escapeHTML(name)}</div><p>has completed</p><div class="course">${escapeHTML(item.title)}</div><p>including its lessons and final real-life project.</p><div class="foot">${escapeHTML(date)} · Semicolon Learning</div></main><script>window.onload=()=>setTimeout(()=>window.print(),350)</script></body></html>`);
  popup.document.close();
}

try {
  if (!/^[a-z0-9-]{1,80}$/.test(contentId)) throw new Error("Choose a book or course from the Book Club.");
  const record = await readSiteData(`learningContents/${contentId}`);
  const item = record?.payload ? JSON.parse(record.payload) : null;
  if (!item || item.status !== "published") throw new Error("This learning content is unavailable right now.");
  draw(item);
} catch (error) {
  host.replaceChildren(); const heading = document.createElement("h1"), note = document.createElement("p"), link = document.createElement("a");
  heading.textContent = "Learning content"; note.textContent = error.message || "Could not load this content."; link.href = "programs.html#book-club"; link.textContent = "Return to Book Club"; host.append(heading, note, link);
}
