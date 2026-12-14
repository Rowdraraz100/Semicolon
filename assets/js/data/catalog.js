// One list of every Semicolon program, grouped into four sections.
// Used by the homepage carousel (home.js) and the programs page (programs.js).
// Fields: icon, name, description, level, lessons, progress key, lesson page link.
const CATALOG = [
  {
    id: "technology", icon: "💻", name: "Technology & Software", color: "#f9a912",
    blurb: "Code, build and understand the tech that shapes the world, from your first line of Python to AI.",
    programs: [
      ["🐍", "Python Beginner", "Learn Python from absolute zero.", "Beginner", 24, "b", "learn.html#beginner"],
      ["⚙️", "Python Advanced", "Master functions, OOP, libraries, and real-world Python.", "Intermediate", 32, "a", "learn.html#advanced"],
      ["🌐", "Web Development", "Build beautiful websites and web applications.", "Beginner", 30, "web", "learn.html#web-development"],
      ["🤖", "AI Explorer", "Discover how artificial intelligence works.", "Beginner", 18, "ai", "learn.html#ai-explorer"],
      ["📊", "Machine Learning", "Teach computers to learn from data.", "Beginner to Advanced", 40, "ml", "learn.html#machine-learning"],
      ["🧠", "Deep Learning", "Explore neural networks and deep learning.", "Advanced", 36, "dl", "learn.html#deep-learning"],
      ["✨", "Generative AI", "Discover LLMs, AI tools, and intelligent applications.", "Intermediate", 28, "genai", "learn.html#generative-ai"]
    ]
  },
  {
    id: "soft-skills", icon: "💬", name: "Soft Skills", color: "#ff9bb3",
    blurb: "The people skills that help you speak up, work together and lead with confidence.",
    programs: [
      ["🗣️", "Communication", "Say what you mean clearly, listen well and connect with anyone.", "Beginner", 20, "comm", "learn.html#communication"],
      ["🦁", "Leadership", "Guide a team, make decisions and inspire people around you.", "Intermediate", 22, "lead", "learn.html#leadership"],
      ["🎤", "Public Speaking", "Beat stage fright and give talks people remember.", "Beginner", 16, "speak", "learn.html#public-speaking"],
      ["🤝", "Teamwork", "Collaborate, share ideas and solve problems together.", "Beginner", 14, "team", "learn.html#teamwork"],
      ["⏰", "Time Management", "Plan your day, beat procrastination and get more done.", "Beginner", 12, "time", "learn.html#time-management"],
      ["🧩", "Critical Thinking", "Ask better questions and make smarter decisions.", "Intermediate", 18, "think", "learn.html#critical-thinking"]
    ]
  },
  {
    id: "basic-skills", icon: "🧰", name: "Basic Skills", color: "#b9a3ff",
    blurb: "Everyday digital tools for school, work and creative projects.",
    programs: [
      ["📝", "MS Word", "Write, format and polish documents like a pro.", "Beginner", 15, "word", "learn.html#ms-word"],
      ["🎨", "Canva", "Design posters, slides and social posts in minutes.", "Beginner", 14, "canva", "learn.html#canva"],
      ["📈", "MS Excel", "Tables, formulas and charts made friendly.", "Beginner to Intermediate", 24, "excel", "learn.html#ms-excel"],
      ["📽️", "PowerPoint", "Build slides that tell a clear, beautiful story.", "Beginner", 12, "ppt", "learn.html#powerpoint"],
      ["⌨️", "Typing", "Type faster and more accurately with fun drills.", "Beginner", 10, "typing", "learn.html#typing"],
      ["📧", "Email & Internet", "Search smart, send great emails and stay safe online.", "Beginner", 10, "email", "learn.html#email-internet"]
    ]
  },
  {
    id: "subjects", icon: "📚", name: "Science & Subjects", color: "#7fe3dc",
    blurb: "Physics, Chemistry, Math and more, explained with games, visuals and bite-sized practice.",
    programs: [
      ["⚛️", "Physics", "Motion, forces, energy and light, explained with everyday examples.", "Beginner", 30, "physics", "learn.html#physics"],
      ["🧪", "Chemistry", "Atoms, reactions and the science of the stuff around you.", "Beginner", 28, "chem", "learn.html#chemistry"],
      ["➗", "Math", "From numbers to algebra and geometry, one puzzle at a time.", "Beginner to Advanced", 40, "math", "learn.html#math"],
      ["🧬", "Biology", "Cells, the human body and how living things work.", "Beginner", 26, "bio", "learn.html#biology"],
      ["📖", "English", "Grammar, vocabulary and writing that actually sticks.", "Beginner", 24, "english", "learn.html#english"]
    ]
  }
];

// A category box: big colored card showing what's inside. Used on the homepage and programs page.
function catBox(s, tag, attrs) {
  const lessons = s.programs.reduce((n, c) => n + c[4], 0);
  const peek = s.programs.slice(0, 4), more = s.programs.length - peek.length;
  const names = s.programs.map(c => c[1]).join(", ");
  return `<${tag} class="cat" style="--sec:${s.color}" ${attrs} aria-label="${s.name}: ${s.programs.length} programs, ${lessons} lessons">` +
    `<span class="cat-mark" aria-hidden="true">${s.icon}</span>` +
    `<span class="cat-top"><span class="cat-ico" aria-hidden="true">${s.icon}</span><span class="cat-count">${s.programs.length} programs</span></span>` +
    `<h3>${s.name}</h3><p>${s.blurb}</p>` +
    `<span class="cat-peek" title="${names}" aria-hidden="true">${peek.map(c => `<i>${c[0]}</i>`).join("")}${more > 0 ? `<i class="more">+${more}</i>` : ""}` +
    `<small>${peek.slice(0, 2).map(c => c[1]).join(", ")}${s.programs.length > 2 ? " &amp; more" : ""}</small></span>` +
    `<span class="cat-foot"><span class="cat-lessons"><b>${lessons}</b> bite-sized lessons</span><span class="cat-go">Open <i aria-hidden="true">→</i></span></span></${tag}>`;
}
