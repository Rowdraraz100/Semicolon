// Blog page: search and topic filters, a featured post, likes saved on this device,
// and a reader dialog with a reading-progress bar and a link to the matching course.
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const TOPICS = { python: ["🐍", "Python"], tips: ["💡", "Learning tips"], ai: ["🤖", "AI"], soft: ["💬", "Soft skills"], basic: ["🧰", "Basic skills"], subjects: ["📚", "Subjects"] };
  const POSTS = [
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

  const LIKES = "semicolon-blog-likes";
  const liked = () => { try { return JSON.parse(localStorage.getItem(LIKES)) || {}; } catch (e) { return {}; } };
  let topic = "all", query = "";

  $("blogChips").innerHTML = [["all", "✨", "All"], ...Object.entries(TOPICS).map(([k, [i, n]]) => [k, i, n])].map(([k, i, n]) =>
    `<button type="button" class="blog-chip" data-t="${k}" aria-pressed="${k === topic}"><span aria-hidden="true">${i}</span> ${n} <small>${k === "all" ? POSTS.length : POSTS.filter(p => p.topic === k).length}</small></button>`).join("");
  $("blogChips").addEventListener("click", e => {
    const b = e.target.closest("[data-t]"); if (!b) return;
    topic = b.dataset.t;
    $("blogChips").querySelectorAll("[data-t]").forEach(x => x.setAttribute("aria-pressed", x === b));
    draw();
  });
  $("blogSearch").addEventListener("input", e => { query = e.target.value.trim().toLowerCase(); draw(); });

  const date = d => new Date(d + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
  function card(p, featured) {
    const on = !!liked()[p.id];
    return `<article class="blog-card${featured ? " featured" : ""}" style="--c:${p.color}">
      <div class="blog-art" aria-hidden="true"><span>${p.emoji}</span></div>
      <div class="blog-copy">
        <small class="blog-tag">${esc(p.tag)}</small>
        <h2>${esc(p.title)}</h2>
        <p>${esc(p.excerpt)}</p>
        <div class="blog-meta"><span>📅 ${date(p.date)}</span><span>⏱️ ${p.mins} min read</span></div>
        <div class="blog-actions">
          <button type="button" class="btn yellow" data-read="${p.id}">Read article</button>
          <button type="button" class="blog-like${on ? " on" : ""}" data-like="${p.id}" aria-pressed="${on}" aria-label="${on ? "Unlike" : "Like"} ${esc(p.title)}">${on ? "❤️" : "🤍"} <span>${on ? "Liked" : "Like"}</span></button>
        </div>
      </div>
    </article>`;
  }
  function draw() {
    const list = POSTS.filter(p => (topic === "all" || p.topic === topic) &&
      (!query || (p.title + " " + p.excerpt + " " + p.tag + " " + p.body.join(" ")).toLowerCase().includes(query)));
    const showFeatured = topic === "all" && !query && list.length;
    $("blogFeatured").innerHTML = showFeatured ? card(list[0], true) : "";
    const rest = showFeatured ? list.slice(1) : list;
    $("blogGrid").innerHTML = rest.map(p => card(p)).join("") ||
      (list.length ? "" : `<div class="blog-empty"><span aria-hidden="true">🔍</span><p>No articles match “${esc(query)}”.</p><button type="button" class="btn" id="blogReset">Show all articles</button></div>`);
    $("blogCount").textContent = `${list.length} article${list.length === 1 ? "" : "s"}${topic !== "all" ? " in " + TOPICS[topic][1] : ""}${query ? ` for “${query}”` : ""}`;
    $("blogReset")?.addEventListener("click", () => { $("blogSearch").value = ""; query = ""; topic = "all"; $("blogChips").querySelector('[data-t="all"]').click(); });
  }

  // Likes are saved on this device.
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-like]"); if (!b) return;
    const all = liked(), id = b.dataset.like;
    all[id] ? delete all[id] : all[id] = 1;
    try { localStorage.setItem(LIKES, JSON.stringify(all)); } catch (err) {}
    document.querySelectorAll(`[data-like="${id}"]`).forEach(x => {
      const on = !!all[id];
      x.classList.toggle("on", on); x.setAttribute("aria-pressed", on);
      x.innerHTML = `${on ? "❤️" : "🤍"} <span>${on ? "Liked" : "Like"}</span>`;
      if (on) { x.classList.remove("pop"); void x.offsetWidth; x.classList.add("pop"); }
    });
  });

  // ---- Reader ----
  const dlg = $("blogReader");
  let opener = null;
  function openPost(id) {
    const i = POSTS.findIndex(p => p.id === id), p = POSTS[i];
    if (!p) return;
    const prev = POSTS[i - 1], next = POSTS[i + 1];
    const t = TOPICS[p.topic];
    $("readerBody").innerHTML = `<div class="reader-art" style="--c:${p.color}" aria-hidden="true">${p.emoji}</div>
      <small class="blog-tag">${t[0]} ${esc(p.tag)}</small><h2 id="readerTitle">${esc(p.title)}</h2>
      <div class="blog-meta"><span>📅 ${date(p.date)}</span><span>⏱️ ${p.mins} min read</span></div>
      ${p.body.map(x => `<p>${esc(x)}</p>`).join("")}
      ${p.course ? `<a class="reader-cta" href="learn.html#${p.course}"><span aria-hidden="true">🚀</span><span><b>Try the lesson</b><small>Practise this in a free Semicolon course</small></span><span aria-hidden="true">→</span></a>`
        : `<a class="reader-cta" href="programs.html"><span aria-hidden="true">🧭</span><span><b>Find a course</b><small>Start a learning habit today</small></span><span aria-hidden="true">→</span></a>`}
      <nav class="reader-nav" aria-label="More articles">${prev ? `<button type="button" data-read="${prev.id}">← ${esc(prev.title)}</button>` : "<span></span>"}${next ? `<button type="button" data-read="${next.id}">${esc(next.title)} →</button>` : ""}</nav>`;
    if (!dlg.open) { opener = document.activeElement; dlg.showModal(); document.body.style.overflow = "hidden"; }
    dlg.scrollTop = 0; progress();
    history.replaceState(null, "", "#" + p.id);
    $("readerClose").focus();
  }
  function progress() {
    const max = dlg.scrollHeight - dlg.clientHeight;
    $("readerBar").style.width = (max > 0 ? dlg.scrollTop / max * 100 : 100) + "%";
  }
  dlg.addEventListener("scroll", progress, { passive: true });
  dlg.addEventListener("close", () => { document.body.style.overflow = ""; history.replaceState(null, "", location.pathname); opener?.focus?.(); });
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  $("readerClose").onclick = () => dlg.close();
  document.addEventListener("click", e => { const b = e.target.closest("[data-read]"); if (b) openPost(b.dataset.read); });

  draw();
  if (location.hash) openPost(location.hash.slice(1)); // blog.html#print opens that article
})();
