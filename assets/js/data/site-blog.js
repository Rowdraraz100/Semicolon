import { articleText, decodeArticle } from "../core/article.js";

export const BLOG_TOPICS = { python: ["🐍", "Python"], tips: ["💡", "Learning tips"], ai: ["🤖", "AI"], soft: ["💬", "Soft skills"], basic: ["🧰", "Basic skills"], subjects: ["📚", "Subjects"] };
const bundled = [
  { id: "print", topic: "python", tag: "Python · Beginner", emoji: "🐍", color: "#f9a912", mins: 3, course: "beginner", date: "2026-12-10",
    title: "Your first Python program: what does print() do?",
    excerpt: "Meet the command that lets your program display a message, and try changing the message yourself.",
    body: ["Every programmer’s first step is making the computer say something. In Python, that’s one word: print.",
      "Write print(\"Hello!\") and run it. Python reads the instruction, sees the quotation marks and shows exactly the words inside them. Change the words, run it again, and you’ve already edited a program.",
      "print can also do maths: print(2 + 3) shows 5, because numbers without quotes are calculated. Put quotes around them, print(\"2 + 3\"), and Python shows the text exactly as written.",
      "Try it: print your name, then your age plus 10. You just wrote your first two programs."] },
  { id: "habit", topic: "tips", tag: "Learning tips", emoji: "🌱", color: "#7fe3dc", mins: 4, course: "", date: "2026-12-08",
    title: "How to build a learning habit with short lessons",
    excerpt: "A little practice on a regular schedule can make a new skill feel more manageable.",
    body: ["Big goals feel exciting on day one and heavy by day five. Small daily steps are easier to keep.",
      "Pick a time you already have, like after lunch or before bed, and attach one short lesson to it. Five minutes is enough. The goal is to show up, not to finish everything.",
      "Streaks help because they make progress visible. When you see 🔥 7, you don’t want to break it. If you miss a day, start again the next day.",
      "Finally, celebrate small wins: a finished module, a new badge or a question you got right on the second try. Those moments keep you coming back."] },
  { id: "ai-learn", topic: "ai", tag: "AI · Explained", emoji: "🤖", color: "#b9a3ff", mins: 4, course: "ai-explorer", date: "2026-12-05",
    title: "What does it mean for a computer to learn?",
    excerpt: "Start with the idea of patterns in data and see how it connects to machine learning.",
    body: ["When people say a computer “learns”, they mean it gets better at a task by looking at examples, not by being given every rule.",
      "Show a program thousands of photos labelled “cat” or “dog” and it slowly finds patterns, like ear shapes and fur textures, that separate the two. That’s machine learning.",
      "The quality of the examples matters. If every cat photo is orange, the model might decide a grey cat is a dog. Good, varied data leads to fairer, smarter models.",
      "Next time an app recommends a song, remember: it noticed patterns in what you and people like you listened to."] },
  { id: "confident", topic: "soft", tag: "Soft skills · Communication", emoji: "🗣️", color: "#ff9bb3", mins: 3, course: "communication", date: "2026-12-02",
    title: "Three tricks to sound confident in any conversation",
    excerpt: "Small changes in how you listen and speak that make people really hear you.",
    body: ["Confidence isn’t about being loud. It’s about being clear and calm.",
      "Trick 1: say your main point first. “I think we should start at 4.” Then explain why. People remember the first thing they hear.",
      "Trick 2: pause. A one-second pause after an important sentence makes you sound sure of yourself, and it gives you time to think.",
      "Trick 3: listen actively. Repeat back what you heard: “So you mean…”. People trust speakers who clearly understand them."] },
  { id: "poster", topic: "basic", tag: "Basic skills · Canva", emoji: "🎨", color: "#f9a912", mins: 3, course: "canva", date: "2026-11-28",
    title: "Design your first poster in ten minutes",
    excerpt: "Pick a template, change the colors and fonts, and make it look like yours.",
    body: ["Open Canva and search for the kind of poster you need, like “science fair” or “birthday”. Pick a template that already looks close to what you want.",
      "Change the text first: a big, bold title and a few short details. Use just two fonts, one for headings and one for everything else.",
      "Then choose 2 to 3 colors and use them everywhere. Make sure the text stands out clearly from the background.",
      "Leave some empty space, then download it as a PDF for printing or a PNG for sharing. Done in ten minutes!"] },
  { id: "gravity", topic: "subjects", tag: "Subjects · Physics", emoji: "🍎", color: "#7fe3dc", mins: 2, course: "physics", date: "2026-11-25",
    title: "Why does a ball fall down? Gravity in one minute",
    excerpt: "A simple, everyday look at the force that keeps your feet on the ground.",
    body: ["Everything with mass pulls on everything else. That pull is called gravity.",
      "The Earth is so huge that its pull is the one we notice. When you let go of a ball, gravity pulls it towards the centre of the Earth, so it falls down.",
      "Without air, a feather and a hammer fall at the same speed. Astronauts tried it on the Moon, and they landed together!",
      "Gravity also keeps the Moon going around the Earth and the Earth going around the Sun."] },
  { id: "excel-sum", topic: "basic", tag: "Basic skills · Excel", emoji: "📈", color: "#b9a3ff", mins: 3, course: "ms-excel", date: "2026-11-20",
    title: "Stop adding numbers by hand: meet =SUM",
    excerpt: "One tiny formula that totals a whole column, and updates itself when the numbers change.",
    body: ["Every Excel formula starts with an equals sign. That tells Excel: calculate this.",
      "To add up the cells A1 to A10, type =SUM(A1:A10). The colon means “from A1 through A10”.",
      "Change any number in that range and the total updates instantly. No calculator needed.",
      "Try =AVERAGE(A1:A10) next to find the mean, and you’ve just learned two of the most-used formulas in the world."] },
  { id: "phishing", topic: "basic", tag: "Basic skills · Online safety", emoji: "🎣", color: "#ff9bb3", mins: 3, course: "email-internet", date: "2026-11-15",
    title: "Spot a scam message in five seconds",
    excerpt: "Urgent warnings, surprise prizes and strange links: the red flags that give phishing away.",
    body: ["Scam messages, called phishing, pretend to be from a bank, a game or a delivery company so you’ll hand over a password.",
      "Red flag 1: they rush you. “Your account will be deleted in 10 minutes!” Real companies rarely talk like that.",
      "Red flag 2: prizes you never entered for, and links that look slightly wrong, like mybank-1ogin.com instead of mybank-login.com.",
      "When unsure, don’t click. Open the official app or website yourself, or ask a trusted adult."] }
];

const colors = { python: "#f9a912", tips: "#7fe3dc", ai: "#b9a3ff", soft: "#ff9bb3", basic: "#f9a912", subjects: "#7fe3dc" };
const newId = /^post-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const validText = (value, max) => typeof value === "string" && value.trim() && value.length <= max;

export function blogPosts(records) {
  const posts = new Map(bundled.map(({ body, ...post }) => [post.id, {
    ...post, blocks: body.map(text => ({ type: "paragraph", text })), revision: 0
  }]));
  for (const [id, raw] of Object.entries(records || {})) {
    const base = posts.get(id);
    if (!raw || (!base && (id.length > 55 || !newId.test(id)))) continue;
    const { topic, title, excerpt, course = "", date, revision } = raw;
    const blocks = decodeArticle(raw.article);
    if (!blocks || !Object.hasOwn(BLOG_TOPICS, topic) || !validText(title, 140) || !validText(excerpt, 300)
      || typeof course !== "string" || (course && !/^[a-z0-9-]{1,49}$/.test(course))
      || typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date))
      || !Number.isInteger(revision) || revision < 1) continue;
    const [emoji, label] = BLOG_TOPICS[topic];
    const sameTopic = base?.topic === topic;
    posts.set(id, {
      id, title, excerpt, topic, date, course, revision, blocks,
      tag: sameTopic ? base.tag : label,
      emoji: sameTopic ? base.emoji : emoji,
      color: sameTopic ? base.color : colors[topic],
      mins: Math.max(1, Math.ceil(articleText(blocks).trim().split(/\s+/).length / 180))
    });
  }
  return [...posts.values()].sort((a, b) => b.date.localeCompare(a.date));
}

