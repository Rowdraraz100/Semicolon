// Original Semicolon practice games across the learning worlds.
export const PLAY_GAMES = [
  { id: "code-pairs", title: "Code connections", topic: "Technology", difficulty: "easy", icon: "💻", color: "#b9a3ff", description: "Match the coding concepts to what they do.", questions: [
    { kind: "match", prompt: "Connect each Python concept.", pairs: [{ left: "print()", right: "Show output" }, { left: "input()", right: "Read a response" }, { left: "len()", right: "Count items" }] },
    { kind: "blank", prompt: "Complete: print(2 + 3) displays ___", answers: ["5"], explanation: "Python evaluates the expression before printing it." },
    { kind: "order", prompt: "Build a small program in the right order.", items: ["name = input()", 'message = "Hi " + name', "print(message)"] }
  ] },
  { id: "memory-lab", title: "Memory orbit", topic: "Science", difficulty: "easy", icon: "🪐", color: "#7fe3dc", description: "Flip the cards and find matching scientific ideas.", questions: [
    { kind: "memory", prompt: "Find the matching pairs.", pairs: [{ left: "Force", right: "Push or pull" }, { left: "Velocity", right: "Speed with direction" }, { left: "Energy", right: "Ability to do work" }] },
    { kind: "mc", prompt: "Which unit measures force?", options: ["Newton", "Metre", "Second", "Kelvin"], correct: 0 },
    { kind: "blank", prompt: "A wave's number of cycles per second is its ___.", answers: ["frequency"] }
  ] },
  { id: "number-quest", title: "Number quest", topic: "Math", difficulty: "medium", icon: "➗", color: "#ffe396", description: "Solve equations and arrange the steps.", questions: [
    { kind: "blank", prompt: "Solve for x: 3x + 4 = 19. x = ___", answers: ["5"] },
    { kind: "order", prompt: "Arrange the steps to solve 2x + 6 = 14.", items: ["Subtract 6 from both sides", "Divide both sides by 2", "x = 4"] },
    { kind: "mc", prompt: "What percentage of 80 is 20?", options: ["20%", "25%", "40%", "50%"], correct: 1 }
  ] },
  { id: "decision-trail", title: "Decision trail", topic: "Soft skills", difficulty: "easy", icon: "💬", color: "#ffc5d4", description: "Guide Bit through a teamwork scenario.", questions: [
    { kind: "mc", prompt: "Your teammate disagrees with your plan. What should Bit do first?", options: ["Ask them to explain their idea", "Ignore them", "End the discussion"], correct: 0, explanation: "Listening helps the team understand each other's needs." },
    { kind: "match", prompt: "Match good communication habits.", pairs: [{ left: "Active listening", right: "Ask clarifying questions" }, { left: "Clear feedback", right: "Describe a specific action" }, { left: "Empathy", right: "Consider another perspective" }] },
    { kind: "order", prompt: "Plan how the team will solve the disagreement.", items: ["Understand the problem", "Compare possible solutions", "Agree on the next action"] }
  ] },
  { id: "spreadsheet-rally", title: "Spreadsheet rally", topic: "Basic skills", difficulty: "medium", icon: "📊", color: "#d1ebbb", description: "Connect formulas and put your data skills to work.", questions: [
    { kind: "match", prompt: "Pair each formula with its purpose.", pairs: [{ left: "SUM", right: "Add numbers" }, { left: "AVERAGE", right: "Find the mean" }, { left: "COUNT", right: "Count numeric cells" }] },
    { kind: "blank", prompt: "Cells contain 4, 8 and 12. The average is ___.", answers: ["8"] },
    { kind: "mc", prompt: "Which cell is in column B, row 3?", options: ["3B", "B3", "B-3", "3:B"], correct: 1 }
  ] },
  { id: "web-builder", title: "Web builder", topic: "Technology", difficulty: "medium", icon: "🌐", color: "#b9a3ff", description: "Arrange HTML and connect core web concepts.", questions: [
    { kind: "order", prompt: "Arrange the parts of a small HTML heading.", items: ["<h1>", "Hello", "</h1>"] },
    { kind: "match", prompt: "Which technology does what?", pairs: [{ left: "HTML", right: "Structure" }, { left: "CSS", right: "Presentation" }, { left: "JavaScript", right: "Behaviour" }] },
    { kind: "mc", prompt: "Which CSS property changes text colour?", options: ["background", "font-size", "color", "display"], correct: 2 }
  ] },
  { id: "science-explorer", title: "Science explorer", topic: "Science", difficulty: "medium", icon: "🔬", color: "#7fe3dc", description: "Classify observations and test a hypothesis.", questions: [
    { kind: "match", prompt: "Match these states of matter.", pairs: [{ left: "Solid", right: "Fixed shape" }, { left: "Liquid", right: "Takes container shape" }, { left: "Gas", right: "Expands to fill space" }] },
    { kind: "mc", prompt: "What should you change in a fair test?", options: ["Everything at once", "One variable at a time", "Only the result"], correct: 1 },
    { kind: "order", prompt: "Arrange a scientific investigation.", items: ["Ask a question", "Make a hypothesis", "Test and record results", "Draw a conclusion"] }
  ] },
  { id: "logic-boss", title: "Logic tower", topic: "Technology", difficulty: "hard", icon: "🏰", color: "#ffbd9c", description: "Put your logic and problem-solving skills together.", questions: [
    { kind: "mc", prompt: "When is x > 3 and x < 8 true?", options: ["x = 2", "x = 3", "x = 6", "x = 8"], correct: 2 },
    { kind: "blank", prompt: "A loop runs for i = 0, 1, 2, 3. How many iterations?", answers: ["4", "four"] },
    { kind: "order", prompt: "Sequence the steps for finding the largest number.", items: ["Start with the first value", "Compare each remaining value", "Remember the larger value", "Return the final largest value"] }
  ] }
];
export const BIT_ITEMS = {
  palettes: [
    { id: "sunshine", title: "Sunshine", color: "#f9a912", price: 0 },
    { id: "rose", title: "Berry pink", color: "#ec6289", price: 45 },
    { id: "mint", title: "Mint explorer", color: "#66d9c4", price: 60 },
    { id: "cosmic", title: "Cosmic violet", color: "#a78bfa", price: 90 }
  ],
  accessories: [
    { id: "none", title: "Classic Bit", icon: "✨", price: 0 },
    { id: "cap", title: "Explorer cap", icon: "🧢", price: 35 },
    { id: "crown", title: "Gold crown", icon: "👑", price: 100 },
    { id: "star", title: "Star antenna", icon: "⭐", price: 70 }
  ]
};
