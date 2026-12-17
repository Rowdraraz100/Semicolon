import { readSiteData } from "../core/site-data.js";

const host = document.getElementById("publishedLearningContent");
const escapeHTML = value => String(value ?? "").replace(/[&<>\"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[character]));
let contentId = "";
try { contentId = decodeURIComponent(location.hash.slice(1)); } catch { contentId = ""; }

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
  const image = item.cover ? `<img class="student-content-cover" src="${escapeHTML(item.cover)}" alt="${escapeHTML(item.title)} cover">` : "";
  const type = { book: "Book", course: "Course", program: "Learning Program" }[item.type] || "Learning Program";
  const objectives = (item.objectives || []).length ? `<section><h2>What you’ll learn</h2><ul>${item.objectives.map(objective => `<li>${escapeHTML(objective)}</li>`).join("")}</ul></section>` : "";
  const video = item.summaryVideo ? (() => {
    let url; try { url = new URL(item.summaryVideo); } catch { return ""; }
    const videoId = url.hostname === "youtu.be" ? url.pathname.slice(1) : url.hostname.endsWith("youtube.com") ? url.searchParams.get("v") : null;
    return videoId ? `<section><h2>The book in under 20 minutes</h2><div class="content-video-embed"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}" title="Book summary video" loading="lazy" allowfullscreen></iframe></div></section>` : `<p><a href="${escapeHTML(item.summaryVideo)}" target="_blank" rel="noopener noreferrer">Watch book summary</a></p>`;
  })() : "";
  host.innerHTML = `<header>${image}<div><span>${escapeHTML(type)} · ${escapeHTML(item.difficulty || "All levels")}</span><h1>${escapeHTML(item.title)}</h1><p>${escapeHTML(item.description)}</p><small>${escapeHTML(item.author || "")} · ${escapeHTML(item.duration || "Self-paced")}</small></div></header>${objectives}${video}<nav class="content-outline"><h2>Course outline</h2><ol>${(item.nodes || []).map(module => `<li><details open><summary>${escapeHTML(module.title)}</summary><ol>${(module.lessons || []).map(lesson => `<li><a href="#${encodeURIComponent(lesson.id)}">${escapeHTML(lesson.title)}</a></li>`).join("")}</ol></details></li>`).join("")}</ol></nav>${(item.nodes || []).map(module => `<section class="content-published-module"><h2>${escapeHTML(module.title)}</h2>${module.overview ? `<p>${escapeHTML(module.overview)}</p>` : ""}${(module.lessons || []).map(lesson => `<article id="${escapeHTML(lesson.id)}" class="content-published-lesson"><h3>${escapeHTML(lesson.title)}</h3>${(lesson.blocks || []).map(renderBlock).join("")}${lesson.practice ? `<aside class="content-practice"><h4>${escapeHTML(lesson.practice.title || "Practice activity")}</h4><p>${escapeHTML(lesson.practice.instructions)}</p><p><strong>Try it in real life</strong><br>${escapeHTML(lesson.practice.application)}</p><small>Submit as ${escapeHTML(lesson.practice.submission || "Written response")}</small></aside>` : ""}${lesson.quiz ? quizMarkup({ ...lesson.quiz, text: lesson.quiz.question, items: lesson.quiz.options }) : ""}</article>`).join("")}</section>`).join("")}`;
  host.querySelectorAll("form.content-quiz").forEach(form => form.addEventListener("submit", event => {
    event.preventDefault(); const selected = form.querySelector("input:checked"), feedback = form.querySelector(".quiz-feedback");
    if (!selected) { feedback.textContent = "Choose an answer first."; return; }
    const correct = Number(form.dataset.correct) === Number(selected.value);
    feedback.textContent = `${correct ? "That’s right." : "Not quite."} ${form.dataset.explanation || ""}`;
    feedback.classList.toggle("correct", correct); feedback.classList.toggle("incorrect", !correct);
  }));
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
