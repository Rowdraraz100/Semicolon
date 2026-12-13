// One list of every Semicolon program, grouped into four sections.
// Used by the homepage carousel (index.js) and the programs page (programs.js).
// Fields: icon, name, description, level, lessons, progress %, link (only live courses have one).
const CATALOG = [
  {
    id: "technology", icon: "💻", name: "Technology & Software", color: "#f9a912",
    blurb: "Code, build and understand the tech that shapes the world, from your first line of Python to AI.",
    programs: [
      ["🐍", "Python Beginner", "Learn Python from absolute zero.", "Beginner", 24, 40, "learn.html#beginner"],
      ["⚙️", "Python Advanced", "Master functions, OOP, libraries, and real-world Python.", "Intermediate", 32, 0, "learn.html#advanced"],
      ["🌐", "Web Development", "Build beautiful websites and web applications.", "Beginner", 30, 0],
      ["🤖", "AI Explorer", "Discover how artificial intelligence works.", "Beginner", 18, 0],
      ["📊", "Machine Learning", "Teach computers to learn from data.", "Beginner to Advanced", 40, 0],
      ["🧠", "Deep Learning", "Explore neural networks and deep learning.", "Advanced", 36, 0],
      ["✨", "Generative AI", "Discover LLMs, AI tools, and intelligent applications.", "Intermediate", 28, 0]
    ]
  },
  {
    id: "soft-skills", icon: "💬", name: "Soft Skills", color: "#ff9bb3",
    blurb: "The people skills that help you speak up, work together and lead with confidence.",
    programs: [
      ["🗣️", "Communication", "Say what you mean clearly, listen well and connect with anyone.", "Beginner", 20, 0],
      ["🦁", "Leadership", "Guide a team, make decisions and inspire people around you.", "Intermediate", 22, 0],
      ["🎤", "Public Speaking", "Beat stage fright and give talks people remember.", "Beginner", 16, 0],
      ["🤝", "Teamwork", "Collaborate, share ideas and solve problems together.", "Beginner", 14, 0],
      ["⏰", "Time Management", "Plan your day, beat procrastination and get more done.", "Beginner", 12, 0],
      ["🧩", "Critical Thinking", "Ask better questions and make smarter decisions.", "Intermediate", 18, 0]
    ]
  },
  {
    id: "basic-skills", icon: "🧰", name: "Basic Skills", color: "#b9a3ff",
    blurb: "Everyday digital tools for school, work and creative projects.",
    programs: [
      ["📝", "MS Word", "Write, format and polish documents like a pro.", "Beginner", 15, 0],
      ["🎨", "Canva", "Design posters, slides and social posts in minutes.", "Beginner", 14, 0],
      ["📈", "MS Excel", "Tables, formulas and charts made friendly.", "Beginner to Intermediate", 24, 0],
      ["📽️", "PowerPoint", "Build slides that tell a clear, beautiful story.", "Beginner", 12, 0],
      ["⌨️", "Typing", "Type faster and more accurately with fun drills.", "Beginner", 10, 0],
      ["📧", "Email & Internet", "Search smart, send great emails and stay safe online.", "Beginner", 10, 0]
    ]
  },
  {
    id: "subjects", icon: "📚", name: "Science & Subjects", color: "#7fe3dc",
    blurb: "Physics, Chemistry, Math and more, explained with games, visuals and bite-sized practice.",
    programs: [
      ["⚛️", "Physics", "Motion, forces, energy and light, explained with everyday examples.", "Beginner", 30, 0],
      ["🧪", "Chemistry", "Atoms, reactions and the science of the stuff around you.", "Beginner", 28, 0],
      ["➗", "Math", "From numbers to algebra and geometry, one puzzle at a time.", "Beginner to Advanced", 40, 0],
      ["🧬", "Biology", "Cells, the human body and how living things work.", "Beginner", 26, 0],
      ["📖", "English", "Grammar, vocabulary and writing that actually sticks.", "Beginner", 24, 0]
    ]
  }
];

// A category box: big colored card showing what's inside. Used on the homepage and programs page.
function catBox(s, tag, attrs) {
  return `<${tag} class="cat" style="--sec:${s.color}" ${attrs}>` +
    `<span class="cat-ico">${s.icon}</span><h3>${s.name}</h3><p>${s.blurb}</p>` +
    `<span class="cat-peek">${s.programs.slice(0, 5).map(c => c[0]).join(" ")}</span>` +
    `<span class="cat-foot"><b>${s.programs.length} programs</b><span class="cat-go">Open →</span></span></${tag}>`;
}
