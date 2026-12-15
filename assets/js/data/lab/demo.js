const quizzes = [
  { question: "What does this print?", code: "print(4 + 5)", choices: ["45", "9", "1"], answer: 1, why: "The + sign adds the two numbers: 4 + 5 = 9." },
  { question: "Which operator should replace the minus sign to print 6?", code: "print(2 - 4)", choices: ["*", "/", "+"], answer: 2, why: "Use + to add 2 and 4." },
  { question: "What does this JavaScript code print?", code: 'const colors = ["red", "blue"];\nconsole.log(colors[0]);', choices: ["red", "blue", "0"], answer: 0, why: "Index 0 gets the first item, red." },
  { question: "What number does this Python program print?", code: "score = 3\nscore = score + 1\nprint(score)", choices: ["1", "3", "4"], answer: 2, why: "The second line adds one to score before printing it." },
  { question: "How many times will this program print Hi?", code: 'for i in range(3):\n    print("Hi")', choices: ["2", "3", "4"], answer: 1, why: "range(3) gives 0, 1 and 2, so the loop runs three times." }
];

export function demoQuizError(item) {
  const required = value => typeof value === "string" && !!value.trim();
  if (!required(item?.question) || typeof item.code !== "string" || !required(item.why)) return "Enter a quiz question and answer explanation.";
  if (!Array.isArray(item.choices) || item.choices.length < 2 || item.choices.length > 4 || !item.choices.every(required)
    || new Set(item.choices).size !== item.choices.length) return "Enter two to four distinct choices, one per line.";
  if (!Number.isInteger(item.answer) || item.answer < 0 || item.answer >= item.choices.length) return "Choose the answer number from the choices you entered.";
  return "";
}

export function demoActivities(records) {
  return quizzes.map((fallback, index) => {
    const id = `quiz-${index + 1}`;
    const record = records?.[id];
    const revision = record?.revision || 0;
    let item = fallback;
    if (typeof record?.payload === "string") {
      try {
        const quiz = JSON.parse(record.payload);
        if (!demoQuizError(quiz)) item = quiz;
      } catch { /* Preserve an available quiz if an override cannot be read. */ }
    }
    return { item: { ...item, id }, builtIn: true, revision };
  });
}
