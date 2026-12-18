// Blog page: search and topic filters, a featured post, likes saved on this device,
// and a reader dialog with a reading-progress bar and a link to the matching course.
import { articleText, escapeMarkup as esc, renderArticle } from "../core/article.js";
import { readSiteData, withSiteFallback } from "../core/site-data.js";
import { BLOG_TOPICS, blogPosts } from "../data/site-blog.js";

const $ = id => document.getElementById(id);
let posts = blogPosts();

const LIKES = "semicolon-blog-likes";
const liked = () => { try { return JSON.parse(localStorage.getItem(LIKES)) || {}; } catch (e) { return {}; } };
let topic = "all", query = "";

function drawChips() {
  $("blogChips").innerHTML = [["all", "✨", "All"], ...Object.entries(BLOG_TOPICS).map(([k, [i, n]]) => [k, i, n])].map(([k, i, n]) =>
    `<button type="button" class="blog-chip" data-t="${k}" aria-pressed="${k === topic}"><span aria-hidden="true">${i}</span> ${n} <small>${k === "all" ? posts.length : posts.filter(p => p.topic === k).length}</small></button>`).join("");
}
$("blogChips").addEventListener("click", e => {
  const b = e.target.closest("[data-t]"); if (!b) return;
  topic = b.dataset.t;
  $("blogChips").querySelectorAll("[data-t]").forEach(x => x.setAttribute("aria-pressed", x === b));
  draw();
});
$("blogSearch").addEventListener("input", e => { query = e.target.value.trim().toLowerCase(); draw(); });

const date = d => new Date(d + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
function card(p, featured) {
  const on = !!liked()[p.id];
  return `<article class="blog-card${featured ? " featured" : ""}" style="--c:${p.color}">
    <div class="blog-art" aria-hidden="true"><span>${p.emoji}</span></div>
    <div class="blog-copy">
      <small class="blog-tag">${esc(p.tag)}</small>
      <h2>${esc(p.title)}</h2>
      <p>${esc(p.excerpt)}</p>
      <div class="blog-meta"><span>📅 ${date(p.date)}</span><span>⏱️ ${p.mins} min read</span></div>
      <div class="blog-actions">
        <button type="button" class="btn yellow" data-read="${p.id}">Read article</button>
        <button type="button" class="blog-like${on ? " on" : ""}" data-like="${p.id}" aria-pressed="${on}" aria-label="${on ? "Unlike" : "Like"} ${esc(p.title)}">${on ? "❤️" : "🤍"} <span>${on ? "Liked" : "Like"}</span></button>
      </div>
    </div>
  </article>`;
}
function draw() {
  const list = posts.filter(p => (topic === "all" || p.topic === topic) &&
    (!query || (p.title + " " + p.excerpt + " " + p.tag + " " + articleText(p.blocks)).toLowerCase().includes(query)));
  const showFeatured = topic === "all" && !query && list.length;
  $("blogFeatured").innerHTML = showFeatured ? card(list[0], true) : "";
  const rest = showFeatured ? list.slice(1) : list;
  $("blogGrid").innerHTML = rest.map(p => card(p)).join("") ||
    (list.length ? "" : `<div class="blog-empty"><span aria-hidden="true">🔍</span><p>No articles match “${esc(query)}”.</p><button type="button" class="btn" id="blogReset">Show all articles</button></div>`);
  $("blogCount").textContent = `${list.length} article${list.length === 1 ? "" : "s"}${topic !== "all" ? " in " + BLOG_TOPICS[topic][1] : ""}${query ? ` for “${query}”` : ""}`;
  $("blogReset")?.addEventListener("click", () => { $("blogSearch").value = ""; query = ""; topic = "all"; $("blogChips").querySelector('[data-t="all"]').click(); });
}

// Likes are saved on this device.
document.addEventListener("click", e => {
  const b = e.target.closest("[data-like]"); if (!b) return;
  const all = liked(), id = b.dataset.like;
  all[id] ? delete all[id] : all[id] = 1;
  try { localStorage.setItem(LIKES, JSON.stringify(all)); } catch (err) {}
  document.querySelectorAll(`[data-like="${id}"]`).forEach(x => {
    const on = !!all[id];
    x.classList.toggle("on", on); x.setAttribute("aria-pressed", on);
    x.innerHTML = `${on ? "❤️" : "🤍"} <span>${on ? "Liked" : "Like"}</span>`;
    if (on) { x.classList.remove("pop"); void x.offsetWidth; x.classList.add("pop"); }
  });
});

// ---- Reader ----
const dlg = $("blogReader");
let opener = null;
function openPost(id, keepPosition = false) {
  const i = posts.findIndex(p => p.id === id), p = posts[i];
  if (!p) return;
  const prev = posts[i - 1], next = posts[i + 1];
  const t = BLOG_TOPICS[p.topic];
  const position = keepPosition ? dlg.scrollTop : 0;
  $("readerBody").innerHTML = `<div class="reader-art" style="--c:${p.color}" aria-hidden="true">${p.emoji}</div>
    <small class="blog-tag">${t[0]} ${esc(p.tag)}</small><h2 id="readerTitle">${esc(p.title)}</h2>
    <div class="blog-meta"><span>📅 ${date(p.date)}</span><span>⏱️ ${p.mins} min read</span></div>
    <div class="prose" data-i18n-allow>${renderArticle(p.blocks)}</div>
    ${p.course ? `<a class="reader-cta" href="learn.html#${p.course}"><span aria-hidden="true">🚀</span><span><b>Try the lesson</b><small>Practise this in a free Semicolon course</small></span><span aria-hidden="true">→</span></a>`
      : `<a class="reader-cta" href="programs.html"><span aria-hidden="true">🧭</span><span><b>Find a course</b><small>Start a learning habit today</small></span><span aria-hidden="true">→</span></a>`}
    <nav class="reader-nav" aria-label="More articles">${prev ? `<button type="button" data-read="${prev.id}">← ${esc(prev.title)}</button>` : "<span></span>"}${next ? `<button type="button" data-read="${next.id}">${esc(next.title)} →</button>` : ""}</nav>`;
  if (!dlg.open) { opener = document.activeElement; dlg.showModal(); document.body.style.overflow = "hidden"; }
  dlg.scrollTop = position; progress();
  history.replaceState(null, "", "#" + p.id);
  if (!keepPosition) $("readerClose").focus();
}
function progress() {
  const max = dlg.scrollHeight - dlg.clientHeight;
  $("readerBar").style.width = (max > 0 ? dlg.scrollTop / max * 100 : 100) + "%";
}
dlg.addEventListener("scroll", progress, { passive: true });
dlg.addEventListener("close", () => { document.body.style.overflow = ""; history.replaceState(null, "", location.pathname); opener?.focus?.(); });
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
$("readerClose").onclick = () => dlg.close();
document.addEventListener("click", e => { const b = e.target.closest("[data-read]"); if (b) openPost(b.dataset.read); });
window.addEventListener("hashchange", () => {
  if (location.hash) openPost(location.hash.slice(1));
  else if (dlg.open) dlg.close();
});

drawChips();
draw();
if (location.hash) openPost(location.hash.slice(1)); // blog.html#print opens that article

withSiteFallback(readSiteData("blogPosts"), null).then(records => {
  if (!records) return;
  const id = location.hash.slice(1);
  const previous = posts.find(post => post.id === id);
  posts = blogPosts(records);
  drawChips();
  draw();
  const post = posts.find(post => post.id === id);
  if (post && (!dlg.open || previous?.revision !== post.revision)) openPost(id, dlg.open);
});
