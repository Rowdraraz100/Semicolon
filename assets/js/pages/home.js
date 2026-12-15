// Homepage: category boxes first; opening one shows its programs in a carousel.
import { PROGRESS_KEY, readProgress } from "../core/progress.js";
import { catBox, escapeMarkup as esc, publicCatalog, readCourses } from "../data/site-courses.js";

const t = document.getElementById("track");
const d = document.getElementById("dots");
const cats = document.getElementById("cats");
const open = document.getElementById("catOpen");

let worlds = publicCatalog(), openWorld = null;
function renderCategories() {
  cats.innerHTML = worlds.map(s => catBox(s, "button", `type="button" data-id="${s.id}"`)).join("");
}
renderCategories();

function card(sec, c) {
  return `<article class="card" style="background:${sec.color}">` +
    `<div class="ico">${esc(c[0])}</div><h3>${esc(c[1])}</h3><p>${esc(c[2])}</p>` +
    `<div class="meta"><span>Level</span><span>${esc(c[3])}</span><span>Lessons</span><span>${c[4]}</span><span>Duration</span><span>Self-paced</span></div>` +
    `<div class="prog" data-course="${c[5]}" data-total="${c[4]}"><i></i></div>` +
    `<a href="${c[6]}" class="btn">Start Learning</a></article>`;
}

function refreshCards() {
  const progress = readProgress();
  t.querySelectorAll("[data-course]").forEach(bar => {
    const key = bar.dataset.course, total = Number(bar.dataset.total);
    const done = Math.min(progress.done[key] || 0, total);
    bar.title = `${done} of ${total} lessons`;
    bar.firstElementChild.style.width = `${done / total * 100}%`;
    bar.nextElementSibling.textContent = done === total ? "Review Course"
      : (done || progress.enrolled[key]) ? "Continue Learning" : "Start Learning";
  });
}
window.addEventListener("semicolon:synced", refreshCards);
window.addEventListener("storage", e => { if (e.key === PROGRESS_KEY) refreshCards(); });

function show(id) {
  openWorld = id;
  const sec = worlds.find(s => s.id === id);
  cats.hidden = !!sec;
  open.hidden = !sec;
  if (!sec) return;
  document.getElementById("catTitle").textContent = sec.icon + " " + sec.name;
  t.innerHTML = sec.programs.map(c => card(sec, c)).join("") || "<p>No courses are currently published in this category.</p>";
  refreshCards();
  d.innerHTML = sec.programs.map(() => "<i></i>").join("");
  t.scrollLeft = 0;
  upd();
}

cats.addEventListener("click", e => {
  const b = e.target.closest(".cat");
  if (b) { show(b.dataset.id); document.getElementById("programs").scrollIntoView({ behavior: "smooth" }); }
});
document.getElementById("back").onclick = () => show(null);

const step = () => (t.firstElementChild ? t.firstElementChild.offsetWidth + 20 : 1);
function upd() {
  const i = Math.round(t.scrollLeft / step());
  [...d.children].forEach((x, k) => x.classList.toggle("on", k == i));
}
t.addEventListener("scroll", upd, { passive: true });
document.getElementById("prev").onclick = () => t.scrollBy({ left: -step(), behavior: "smooth" });
document.getElementById("next").onclick = () => t.scrollBy({ left: step(), behavior: "smooth" });

readCourses().then(records => {
  if (!records) return;
  worlds = publicCatalog(records);
  const focused = document.activeElement?.dataset.id;
  renderCategories();
  if (focused) cats.querySelector(`[data-id="${focused}"]`)?.focus({ preventScroll: true });
  if (openWorld) show(openWorld);
}).catch(() => {});

// Roadmap: show every step as an inviting part of the learning journey.
const R = [
  ["🧭", "Pick a World", "#ffd24d", "Start here"],
  ["🌱", "Learn the Basics", "#ff9f5a", "Up next"],
  ["💪", "Daily Practice", "#ffb3c7", "Keep growing"],
  ["🎯", "Take Challenges", "#c9b6ff", "Give it a go"],
  ["🧩", "Mix Your Skills", "#9eeaf0", "Build your skills"],
  ["🏅", "Earn Badges", "#ffd24d", "Celebrate progress"],
  ["🛠️", "Real Projects", "#ffb3c7", "Make something"],
  ["🏆", "Become a Creator", "#ff9f5a", "Create with confidence"]
];
document.getElementById("road").innerHTML = R.map((r, i) =>
  `<div class="node" style="--step:${i}"><div class="c" style="background:${r[2]}">${r[0]}</div><b>${r[1]}</b><small>${r[3]}</small></div>`
).join("");

// Play short entrance and chart animations as learners reach the sections below the hero.
// Start the homepage trailer while it is in view, and pause it when it leaves view.
const introVideo = document.querySelector(".home-intro-video-frame video");
const introVideoSound = document.querySelector(".intro-video-sound");
if (introVideo && "IntersectionObserver" in window) {
  const videoObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      introVideo.muted = false;
      introVideo.play().then(() => {
        introVideoSound.hidden = true;
      }).catch(() => {
        introVideo.muted = true;
        introVideo.play().catch(() => {});
        introVideoSound.hidden = false;
      });
    } else {
      introVideo.pause();
    }
  }, { threshold: 0.5 });
  videoObserver.observe(introVideo);
}
introVideoSound?.addEventListener("click", () => {
  introVideo.muted = false;
  introVideo.play().then(() => {
    introVideoSound.hidden = true;
  }).catch(() => {
    introVideo.muted = true;
  });
});
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const target = entry.target;
      target.classList.add(target.matches(".learning-chart") ? "home-chart-start" : "home-enter");
      observer.unobserve(target);
    }
  }, { threshold: .2 });
  document.querySelectorAll(".home-page main :is(#programs h2, #how h2, .lab-promo-copy, .home-adventure h2, .journey-message, .learning-chart, .brew-text)").forEach(el => observer.observe(el));
}

// Hero: type out a rotating "Learn anything" topic from the catalog.
(() => {
  const el = document.getElementById("topic");
  if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const words = ["Coding", "AI", "Python", "Canva", "Physics", "Leadership", "MS Word", "Chemistry", "Public Speaking", "Math", "Communication"];
  let w = 0, n = words[0].length, del = true;
  setTimeout(function tick() {
    const word = words[w];
    n += del ? -1 : 1;
    el.textContent = word.slice(0, n);
    let wait = del ? 45 : 85;
    if (!del && n === word.length) { del = true; wait = 1600; }
    else if (del && n === 0) { del = false; w = (w + 1) % words.length; wait = 250; }
    setTimeout(tick, wait);
  }, 2200);
})();
