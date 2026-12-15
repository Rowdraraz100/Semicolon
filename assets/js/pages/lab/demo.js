import { confetti, esc } from "./ui.js";
import { heartRow, MAX_HEARTS } from "../../core/hearts.js";
import { readSiteData, withSiteFallback } from "../../core/site-data.js";
import { demoActivities } from "../../data/lab/demo.js";

let quizzes = demoActivities().map(({ item }) => item);
const published = withSiteFallback(readSiteData("labDemo"), null);

const key = "semicolon-lab-demo-quizzes";

function readDemo() {
  let progress;
  try { progress = JSON.parse(localStorage.getItem(key)); } catch { /* Storage may be unavailable. */ }
  return {
    solved: Number.isInteger(progress?.solved) ? Math.max(0, Math.min(quizzes.length, progress.solved)) : 0,
    hearts: Number.isInteger(progress?.hearts) ? Math.max(0, Math.min(MAX_HEARTS, progress.hearts)) : MAX_HEARTS
  };
}

function mount(box) {
  let progress = readDemo();
  let index = progress.solved;
  let started = false;
  function save() {
    try { localStorage.setItem(key, JSON.stringify(progress)); } catch { /* The demo still works without storage. */ }
  }

  function draw(focus = false) {
    const quiz = quizzes[index];
    box.innerHTML = quiz ? `
      <div class="lab-demo-head"><h2 tabindex="-1">Quiz ${index + 1} of ${quizzes.length}</h2><span class="lab-demo-hearts">${heartRow(progress.hearts)}</span></div>
      <p class="lab-demo-question">${esc(quiz.question)}</p>
      ${quiz.code ? `<pre><code>${esc(quiz.code)}</code></pre>` : ""}
      <div class="lab-demo-options" role="group" aria-label="Choose an answer">
        ${quiz.choices.map((choice, i) => `<button type="button" data-choice="${i}" ${progress.hearts ? "" : "disabled"}>${esc(choice)}</button>`).join("")}
      </div>
      <p class="lab-demo-feedback" role="status" aria-live="polite">${progress.hearts ? "" : "Out of hearts? Refill and try this quiz again."}</p>
      <button type="button" class="btn ghost" data-refill ${progress.hearts ? "hidden" : ""}>Refill hearts</button>
      <button type="button" class="btn yellow" data-next hidden>${index === quizzes.length - 1 ? "Finish demo" : "Next quiz"}</button>` : `
      <span class="lab-demo-trophy" aria-hidden="true">🏆</span>
      <h2 tabindex="-1">Congratulations!</h2>
      <p>All ${quizzes.length} quizzes complete. You’re a code explorer!</p>
      <button type="button" class="btn ghost" data-restart>Play again</button>`;
    if (focus) box.querySelector("h2").focus();
  }

  box.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    started = true;
    if (button.hasAttribute("data-next")) {
      index++;
      draw(true);
      if (index === quizzes.length) confetti("lab-demo-confetti");
      return;
    }
    if (button.hasAttribute("data-restart") || button.hasAttribute("data-refill")) {
      if (button.hasAttribute("data-restart")) index = progress.solved = 0;
      progress.hearts = MAX_HEARTS;
      save();
      draw(true);
      return;
    }
    const quiz = quizzes[index];
    const right = Number(button.dataset.choice) === quiz.answer;
    const feedback = box.querySelector(".lab-demo-feedback");
    feedback.dataset.correct = String(right);
    if (!right) {
      progress.hearts--;
      save();
      box.querySelector(".lab-demo-hearts").innerHTML = heartRow(progress.hearts);
      feedback.textContent = progress.hearts ? "Not quite. You lost a heart, but you can try another answer!" : "Out of hearts? Refill and try this quiz again.";
      button.disabled = true;
      if (!progress.hearts) {
        box.querySelectorAll("[data-choice]").forEach(choice => { choice.disabled = true; });
        const refill = box.querySelector("[data-refill]");
        refill.hidden = false;
        refill.focus();
      } else box.querySelector("[data-choice]:not(:disabled)").focus();
      return;
    }
    feedback.textContent = `⭐ Correct! ${quiz.why}`;
    box.querySelectorAll("[data-choice]").forEach(choice => { choice.disabled = true; });
    button.classList.add("correct");
    const next = box.querySelector("[data-next]");
    next.hidden = false;
    next.focus();
    progress.solved = index + 1;
    save();
  });
  window.addEventListener("storage", event => {
    if (event.key === key) { progress = readDemo(); index = progress.solved; draw(); }
  });
  draw();
  published.then(records => {
    if (!records || started) return;
    quizzes = demoActivities(records).map(({ item }) => item);
    draw();
  });
}

document.querySelectorAll("[data-lab-demo]").forEach(mount);
