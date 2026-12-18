// How It Works page: a step switcher with a small live demo for each step, a sample lesson
// anyone can try (hearts, XP, wrong answers come back at the end) and scroll-in animations.
(() => {
  const $ = id => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const play = n => window.SemicolonSound?.play?.(n);

  // ---- 1. Steps ----
  const STEPS = [
    { title: "Learn one small idea", text: "Every lesson starts with a friendly explanation from Bit, our robot guide, plus a real example. No walls of text: one idea at a time.",
      demo: () => `<div class="demo-say"><span class="demo-bot" aria-hidden="true">🤖</span><p>A variable is a labelled box. Put something inside and use the name to find it later!</p></div><pre class="demo-code">name = "Mia"\nage = 7</pre>` },
    { title: "Practice right away", text: "Tap an answer, build code from pieces or type it yourself. You get instant feedback and a short tip every time.",
      demo: () => `<p class="demo-q">Which word makes Python say something?</p><div class="demo-opts">${["sleep", "print", "jump"].map(o => `<button type="button" data-ok="${o === "print"}">${o}</button>`).join("")}</div><p class="demo-fb" aria-live="polite"></p>`,
      wire: el => el.querySelectorAll(".demo-opts button").forEach(b => b.onclick = () => {
        const ok = b.dataset.ok === "true";
        el.querySelectorAll(".demo-opts button").forEach(x => x.classList.remove("ok", "no"));
        b.classList.add(ok ? "ok" : "no");
        el.querySelector(".demo-fb").textContent = ok ? "Nice! print is the “say it” word. 🎉" : "Not quite. Try another one!";
        play(ok ? "correct" : "wrong");
      }) },
    { title: "Play to keep going", text: "Earn XP, keep your daily streak alive and protect your hearts. Little wins every day add up fast.",
      demo: () => `<div class="demo-stats"><span>🔥 <b id="dStreak">3</b><small>day streak</small></span><span>⭐ <b id="dXp">120</b><small>XP</small></span><span>❤️ <b>5</b><small>hearts</small></span></div><button type="button" class="btn yellow demo-earn">Finish a lesson +20 XP</button>`,
      wire: el => { let xp = 120; el.querySelector(".demo-earn").onclick = e => {
        xp += 20; el.querySelector("#dXp").textContent = xp; play("complete");
        const pop = document.createElement("span"); pop.className = "demo-pop"; pop.textContent = "+20 XP";
        e.currentTarget.append(pop); setTimeout(() => pop.remove(), 900);
      }; } },
    { title: "Create and get certified", text: "Use what you learned in your own projects. Finish a course to unlock an A4 certificate you can download and share.",
      demo: () => `<div class="demo-cert"><small>CERTIFICATE</small><i>of Completion</i><b>Your Name</b><span>🐍 Python Beginner</span><em aria-hidden="true">🏅</em></div>` }
  ];
  const tabs = [...document.querySelectorAll(".hiw-tabs [role=tab]")];
  const panel = $("hiwPanel");
  let current = 0, auto = !reduce, timer;

  function show(i, focus) {
    current = (i + STEPS.length) % STEPS.length;
    tabs.forEach((t, k) => { t.setAttribute("aria-selected", k === current); t.tabIndex = k === current ? 0 : -1; });
    if (focus) tabs[current].focus();
    const s = STEPS[current];
    panel.setAttribute("aria-labelledby", tabs[current].id);
    panel.style.setProperty("--c", tabs[current].style.getPropertyValue("--c"));
    panel.innerHTML = `<div class="hiw-copy"><span class="hiw-kicker">Step ${current + 1} of ${STEPS.length}</span><h2>${s.title}</h2><p>${s.text}</p></div><div class="hiw-demo">${s.demo()}</div>`;
    s.wire?.(panel);
    restartTimer();
  }
  function restartTimer() {
    clearTimeout(timer);
    const bar = $("hiwTimer");
    bar.classList.remove("run"); void bar.offsetWidth;
    if (!auto) return;
    bar.style.setProperty("--x", tabs[current].offsetLeft + "px");
    bar.style.setProperty("--w", tabs[current].offsetWidth + "px");
    bar.classList.add("run");
    timer = setTimeout(() => show(current + 1), 6000);
  }
  const stopAuto = () => { auto = false; restartTimer(); };
  tabs.forEach((t, i) => t.addEventListener("click", () => { stopAuto(); show(i); }));
  $("hiwPanel").addEventListener("pointerdown", stopAuto);
  document.querySelector(".hiw-tabs").addEventListener("keydown", e => {
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (move) { e.preventDefault(); stopAuto(); show(current + move, true); }
    if (e.key === "Home" || e.key === "End") { e.preventDefault(); stopAuto(); show(e.key === "Home" ? 0 : STEPS.length - 1, true); }
  });
  show(0);

  // ---- 2. Sample lesson ----
  const QUESTIONS = [
    { world: "🐍 Python", q: "What does  print(2 + 3)  show?", o: ["5", "2 + 3", "23"], tip: "Python does the maths for you!" },
    { world: "⚛️ Physics", q: "A bike goes 30 m in 10 s. What is its speed?", o: ["3 m/s", "300 m/s", "40 m/s"], tip: "Speed = distance ÷ time = 30 ÷ 10." },
    { world: "🗣️ Communication", q: "Which is an open question?", o: ["What did you like most?", "Did you like it?", "Was it good?"], tip: "Open questions start with what, how or why." }
  ];
  let queue, hearts, xp, cleared, missed;
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  function stats() {
    $("tryHearts").textContent = "❤️ " + hearts;
    $("tryXp").textContent = "⭐ " + xp + " XP";
    $("tryBar").style.width = cleared / QUESTIONS.length * 100 + "%";
  }
  function restart() { queue = QUESTIONS.map((_, i) => i); hearts = 3; xp = 0; cleared = 0; missed = new Set(); ask(); }
  function ask() {
    stats();
    const box = $("tryQuiz");
    if (!hearts) {
      box.innerHTML = `<div class="hiw-end"><span aria-hidden="true">💔</span><h3>Out of hearts</h3><p>In real lessons a heart comes back every 5 minutes. Here you can try again right away.</p><button type="button" class="btn yellow" id="tryAgain">Try again</button></div>`;
      $("tryAgain").onclick = restart; return;
    }
    if (!queue.length) {
      play("complete");
      box.innerHTML = `<div class="hiw-end"><span aria-hidden="true">🎉</span><h3>Lesson complete! +${xp} XP</h3><p>${missed.size ? `You fixed ${missed.size} mistake${missed.size > 1 ? "s" : ""} on the way.` : "Perfect run, no mistakes!"} Sign in to save XP like this to your profile.</p>` +
        `<div class="hiw-end-actions"><a class="btn pink" href="login.html?mode=join&amp;next=learn.html%23beginner">Start learning free</a><button type="button" class="btn" id="tryAgain">Play again</button></div></div>`;
      $("tryAgain").onclick = restart; return;
    }
    const i = queue[0], item = QUESTIONS[i];
    box.innerHTML = `${missed.has(i) ? `<p class="hiw-again">🔁 Previous mistake: try it again</p>` : ""}<small class="hiw-world">${item.world}</small><h3>${item.q}</h3>` +
      `<div class="hiw-opts">${shuffle(item.o.map((o, k) => [o, k])).map(([o, k]) => `<button type="button" data-k="${k}">${o}</button>`).join("")}</div><p class="hiw-fb" aria-live="polite"></p>`;
    box.querySelectorAll(".hiw-opts button").forEach(b => b.onclick = () => {
      const ok = b.dataset.k === "0";
      box.querySelectorAll(".hiw-opts button").forEach(x => { x.disabled = true; if (x.dataset.k === "0") x.classList.add("ok"); });
      if (!ok) b.classList.add("no");
      play(ok ? "correct" : "wrong");
      queue.shift();
      if (ok) { cleared++; xp += 10; } else { hearts--; missed.add(i); queue.push(i); $("tryHearts").classList.remove("hit"); void $("tryHearts").offsetWidth; $("tryHearts").classList.add("hit"); }
      stats();
      const fb = box.querySelector(".hiw-fb");
      fb.className = "hiw-fb " + (ok ? "ok" : "no");
      fb.innerHTML = `${ok ? "Nice! 🎉" : "Not quite. It’ll come back at the end."} <span>${item.tip}</span> <button type="button" class="btn yellow">Continue</button>`;
      fb.querySelector("button").onclick = ask;
      fb.querySelector("button").focus();
    });
  }
  restart();

  // ---- 3. Journey: stops pop in as they scroll into view ----
  const stops = document.querySelectorAll(".hiw-road li");
  if (reduce || !("IntersectionObserver" in window)) stops.forEach(li => li.classList.add("in"));
  else {
    const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .4 });
    stops.forEach((li, i) => { li.style.transitionDelay = i * 90 + "ms"; io.observe(li); });
  }
})();
