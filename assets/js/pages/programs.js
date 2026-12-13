// Programs page: category boxes first. Opening one (#technology etc.) shows only its programs.
const holder = document.getElementById("sections");

function sectionHTML(s) {
  return `<a class="chip" href="#">← All categories</a>
<section class="prog-section" id="${s.id}" style="--sec:${s.color}">
  <div class="prog-head"><span class="prog-badge">${s.icon}</span><div><h2>${s.name}</h2><p>${s.blurb}</p></div></div>
  <div class="page-grid">${s.programs.map(c => {
    const live = !!c[6];
    return `<article class="page-card prog-card"><span class="pill ${live ? "live" : ""}">${live ? "Open now" : "Coming soon"}</span>` +
      `<span class="icon">${c[0]}</span><h3>${c[1]}</h3><p>${c[2]}</p>` +
      `<p class="prog-meta">${c[3]} · ${c[4]} lessons</p>` +
      `<a class="btn ${live ? "yellow" : "ghost"}" href="${live ? c[6] : "contact.html"}">${live ? "Start learning" : "Notify me"}</a></article>`;
  }).join("")}</div>
</section>`;
}

function route() {
  const sec = CATALOG.find(s => "#" + s.id === location.hash);
  holder.innerHTML = sec ? sectionHTML(sec)
    : `<div class="cats">${CATALOG.map(s => catBox(s, "a", `href="#${s.id}"`)).join("")}</div>`;
  if (sec) holder.scrollIntoView();
}
window.addEventListener("hashchange", route);
route();
