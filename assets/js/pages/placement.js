import { PLACEMENT_QUESTIONS } from "../data/placement-questions.js";

const $ = id => document.getElementById(id);
const KEY = "semicolon-placement-result";
const answers = Array(PLACEMENT_QUESTIONS.length).fill(-1);
let index = 0;
const destinations = [
  { minimum: 0, level: "Start with Python foundations", summary: "Build confidence with variables, conditions, loops and small functions.", href: "learn.html#beginner" },
  { minimum: 4, level: "Start with guided Python practice", summary: "You know several foundations. Review the course path, then practise functions, collections and problem-solving.", href: "learn.html#beginner" },
  { minimum: 8, level: "Try advanced Python and projects", summary: "Your basics look strong. Continue with deeper concepts, then use them in a project.", href: "learn.html#advanced" }
];

function destination(score) { return [...destinations].reverse().find(item => score >= item.minimum); }
function progress() {
  const done = answers.filter(value => value >= 0).length;
  $("placementProgress").value = done;
  $("placementProgress").max = PLACEMENT_QUESTIONS.length;
  $("placementProgressLabel").textContent = `${index + 1} of ${PLACEMENT_QUESTIONS.length}`;
}
function renderQuestion() {
  const item = PLACEMENT_QUESTIONS[index], host = $("placementQuestion");
  host.replaceChildren();
  const fieldset = document.createElement("fieldset"), legend = document.createElement("legend");
  fieldset.className = "placement-question"; legend.textContent = item.question; fieldset.append(legend);
  item.options.forEach((option, optionIndex) => {
    const label = document.createElement("label"), input = document.createElement("input");
    input.type = "radio"; input.name = "placement-answer"; input.value = String(optionIndex); input.checked = answers[index] === optionIndex;
    input.addEventListener("change", () => { answers[index] = optionIndex; $("placementNext").disabled = false; });
    label.append(input, document.createTextNode(option)); fieldset.append(label);
  });
  host.append(fieldset);
  $("placementBack").disabled = index === 0;
  $("placementNext").hidden = index === PLACEMENT_QUESTIONS.length - 1;
  $("placementFinish").hidden = index !== PLACEMENT_QUESTIONS.length - 1;
  $("placementNext").disabled = answers[index] < 0;
  $("placementFinish").disabled = answers[index] < 0;
  progress();
}
function showResult() {
  const score = answers.reduce((total, answer, i) => total + Number(answer === PLACEMENT_QUESTIONS[i].correct), 0);
  const level = destination(score), result = { score, total: answers.length, level: level.level, href: level.href, at: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(result)); } catch {}
  $("placementQuiz").hidden = true;
  $("placementResult").hidden = false;
  $("placementScore").textContent = `${score} / ${answers.length}`;
  $("placementLevel").textContent = level.level;
  $("placementSummary").textContent = level.summary;
  $("placementCourseLink").href = level.href;
  const review = $("placementReview"); review.replaceChildren();
  const heading = document.createElement("h2"); heading.textContent = "Review your answers"; review.append(heading);
  PLACEMENT_QUESTIONS.forEach((question, i) => {
    const row = document.createElement("article"), title = document.createElement("h3"), outcome = document.createElement("p"), explanation = document.createElement("p");
    row.className = answers[i] === question.correct ? "placement-answer correct" : "placement-answer retry";
    title.textContent = `${i + 1}. ${question.question}`;
    if (answers[i] === question.correct) outcome.textContent = "Correct";
    else {
      const chosen = document.createElement("b"), expected = document.createElement("b");
      outcome.append(document.createTextNode("Your answer: ")); chosen.textContent = question.options[answers[i]];
      outcome.append(chosen, document.createTextNode(" · Suggested answer: ")); expected.textContent = question.options[question.correct]; outcome.append(expected);
    }
    explanation.textContent = question.explanation;
    row.append(title, outcome, explanation); review.append(row);
  });
}

$("placementStart").addEventListener("click", () => {
  answers.fill(-1); index = 0;
  $("placementIntro").hidden = true; $("placementQuiz").hidden = false; $("placementResult").hidden = true;
  renderQuestion();
});
$("placementBack").addEventListener("click", () => { if (index > 0) { index--; renderQuestion(); } });
$("placementNext").addEventListener("click", () => { if (answers[index] >= 0 && index < answers.length - 1) { index++; renderQuestion(); } });
$("placementFinish").addEventListener("click", showResult);
$("placementStartAgain").addEventListener("click", () => $("placementStart").click());

try {
  const previous = JSON.parse(localStorage.getItem(KEY) || "null");
  if (previous?.level) {
    const label = $("placementPrevious"), level = document.createElement("b");
    label.append(document.createTextNode("Previous result: ")); level.textContent = previous.level;
    label.append(level, document.createTextNode(` · ${previous.score}/${previous.total}`));
  }
} catch {}
