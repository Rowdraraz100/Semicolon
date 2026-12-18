// Programs page: category boxes first. Opening one (#technology etc.) shows only its programs.
import { catBox, escapeMarkup as esc, publicCatalog, readCourses } from "../data/site-courses.js";
import { readSiteData } from "../core/site-data.js";

const holder = document.getElementById("sections");
let worlds = publicCatalog();

function sectionHTML(s) {
  return `<a class="chip" data-i18n-allow href="#">← All categories</a>
<section class="prog-section" id="${s.id}" style="--sec:${s.color}">
  <div class="prog-head"><span class="prog-badge">${s.icon}</span><div><h2>${s.name}</h2><p>${s.blurb}</p></div></div>
  <div class="page-grid">${s.programs.map(c => {
    const live = !!c[6];
    return `<article class="page-card prog-card"><span class="pill ${live ? "live" : ""}">${live ? "Open now" : "Coming soon"}</span>` +
      `<span class="icon">${esc(c[0])}</span><h3>${esc(c[1])}</h3><p>${esc(c[2])}</p>` +
      `<p class="prog-meta">${esc(c[3])} · ${c[4]} lesson${c[4] === 1 ? "" : "s"}</p>` +
      `<a class="btn ${live ? "yellow" : "ghost"}" href="${live ? c[6] : "contact.html"}">${live ? "Start learning" : "Notify me"}</a></article>`;
  }).join("") || "<p>No courses are currently published in this category.</p>"}</div>
</section>`;
}

function route(scroll = true) {
  const sec = worlds.find(s => "#" + s.id === location.hash);
  holder.innerHTML = sec ? sectionHTML(sec)
    : `<div class="cats">${worlds.map(s => catBox(s, "a", `href="#${s.id}"`)).join("")}</div>`;
  if (sec && scroll) holder.scrollIntoView();
}
window.addEventListener("hashchange", route);
route();
Promise.all([readCourses(), readSiteData("learningContentIndex").catch(() => null)]).then(([records, contentRecords]) => {
  if (records) worlds = publicCatalog(records);
  const books = Object.entries(contentRecords || {}).flatMap(([id, record]) => {
    try {
      const item = JSON.parse(record.meta);
      if (item.status !== "published") return [];
      const lessons = item.lessonCount || 0;
      return [[item.type === "book" ? "📖" : item.type === "course" ? "🎓" : "✨", item.title, item.description || "Explore this learning path.", item.difficulty || "Self-paced", lessons, id, `content-viewer.html#${encodeURIComponent(id)}`]];
    } catch { return []; }
  });
  const bookWorld = worlds.find(world => world.id === "book-club");
  if (bookWorld) bookWorld.programs = books;
  const focused = holder.contains(document.activeElement) ? document.activeElement.getAttribute("href") : null;
  route(false);
  if (focused) [...holder.querySelectorAll("a")].find(a => a.getAttribute("href") === focused)?.focus({ preventScroll: true });
}).catch(() => {});
