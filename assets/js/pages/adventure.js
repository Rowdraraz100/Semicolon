// Homepage "It's an Adventure" cards: each card flips over to a tiny live demo of the feature.
// The cards are plain HTML in index.html; this script adds the "Try it" side, so they still read fine without JS.
(() => {
  const cards = [...document.querySelectorAll(".adventure .feat")];
  if (!cards.length) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const play = n => window.SemicolonSound?.play?.(n);

  // One demo per card, in the same order as the cards. html() draws it, wire(el) makes it work.
  const DEMOS = [
    { // Bite-sized lessons
      html: () => `<p class="fd-q">How long is one lesson?</p><div class="fd-ring"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34"/><circle class="fd-ring-fg" cx="40" cy="40" r="34"/></svg><b class="fd-ring-num">3:00</b></div><button type="button" class="fd-btn">▶ Start a 3-min lesson</button><p class="fd-fb" aria-live="polite"></p>`,
      wire: el => {
        const fg = el.querySelector(".fd-ring-fg"), num = el.querySelector(".fd-ring-num"), fb = el.querySelector(".fd-fb"), L = 2 * Math.PI * 34;
        fg.style.strokeDasharray = L; fg.style.strokeDashoffset = 0;
        let t;
        el.querySelector(".fd-btn").onclick = () => {
          clearInterval(t); let s = 180; fb.textContent = "Sped up for the demo ⚡";
          t = setInterval(() => {
            s = Math.max(0, s - 6);
            num.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
            fg.style.strokeDashoffset = L * (1 - s / 180);
            if (!s) { clearInterval(t); fb.textContent = "Done! One idea learned. 🎉"; play("complete"); }
          }, 50);
        };
      } },
    { // Hands-on practice
      html: () => `<p class="fd-q">Your turn: change the message and run it.</p><label class="fd-code"><span>print("</span><input type="text" value="Hello, world!" maxlength="40" aria-label="Message to print" spellcheck="false"><span>")</span></label><button type="button" class="fd-btn">▶ Run</button><pre class="fd-out" aria-live="polite">&gt;&gt;&gt;</pre>`,
      wire: el => {
        const input = el.querySelector("input"), out = el.querySelector(".fd-out");
        const run = () => { out.textContent = ">>> " + (input.value || " "); out.classList.remove("flash"); void out.offsetWidth; out.classList.add("flash"); play("correct"); };
        el.querySelector(".fd-btn").onclick = run;
        input.onkeydown = e => { if (e.key === "Enter") run(); };
      } },
    { // AI personal tutor
      html: () => `<p class="fd-q">What is 7 × 8?</p><div class="fd-chat" aria-live="polite"><p class="fd-bot">Stuck? Ask me for a hint. I won’t just give it away. 😉</p></div><div class="fd-row"><button type="button" class="fd-btn" data-hint>💡 Hint</button><input type="text" inputmode="numeric" maxlength="3" placeholder="?" aria-label="Your answer"><button type="button" class="fd-btn ghost" data-check>Check</button></div>`,
      wire: el => {
        const hints = ["Try 7 × 4 first. What is that?", "7 × 4 = 28. Now double it!", "28 + 28 = …? You’ve got this."];
        let h = 0; const chat = el.querySelector(".fd-chat"), input = el.querySelector("input");
        const say = (text, who = "bot") => {
          const message = document.createElement("p");
          message.className = `fd-${who}`;
          message.textContent = text;
          chat.append(message);
          chat.scrollTop = chat.scrollHeight;
        };
        el.querySelector("[data-hint]").onclick = () => { say(hints[Math.min(h, hints.length - 1)]); h++; };
        const check = () => {
          const v = input.value.trim(); if (!v) return;
          say(v, "me");
          if (v === "56") { say("Yes! 56. You worked it out yourself. 🎉"); play("correct"); }
          else { say("Close! Want another hint?"); play("wrong"); }
          input.value = "";
        };
        el.querySelector("[data-check]").onclick = check;
        input.onkeydown = e => { if (e.key === "Enter") check(); };
      } },
    { // Fun learning games
      html: () => `<p class="fd-q">Bug hunt! Squash 5 bugs.</p><div class="fd-game" role="group" aria-label="Bug hunt game"><button type="button" class="fd-bug" aria-label="Squash the bug">🐞</button></div><p class="fd-fb" aria-live="polite">Score: 0 / 5</p>`,
      wire: el => {
        const game = el.querySelector(".fd-game"), bug = el.querySelector(".fd-bug"), fb = el.querySelector(".fd-fb");
        let score = 0;
        const move = () => { bug.style.left = 8 + Math.random() * 76 + "%"; bug.style.top = 10 + Math.random() * 64 + "%"; };
        move();
        bug.onclick = () => {
          score++; play("correct");
          const pop = document.createElement("span"); pop.className = "fd-pop"; pop.textContent = "+1";
          pop.style.left = bug.style.left; pop.style.top = bug.style.top; game.append(pop); setTimeout(() => pop.remove(), 700);
          if (score >= 5) { fb.textContent = "All bugs squashed! +20 XP 🏆"; bug.hidden = true; play("complete");
            setTimeout(() => { score = 0; bug.hidden = false; fb.textContent = "Score: 0 / 5"; move(); }, 2200); return; }
          fb.textContent = `Score: ${score} / 5`; move();
        };
      } },
    { // Daily streaks
      html: () => `<p class="fd-q">Tap each day you learn.</p><div class="fd-week">${["M", "T", "W", "T", "F", "S", "S"].map((d, i) => `<button type="button" aria-pressed="false" aria-label="Day ${i + 1}"><span>·</span><small>${d}</small></button>`).join("")}</div><p class="fd-fb fd-big" aria-live="polite">🔥 0 day streak</p>`,
      wire: el => {
        const days = [...el.querySelectorAll(".fd-week button")], fb = el.querySelector(".fd-fb");
        const streak = () => { let n = 0, best = 0; days.forEach(d => { n = d.getAttribute("aria-pressed") === "true" ? n + 1 : 0; best = Math.max(best, n); }); return best; };
        days.forEach(d => d.onclick = () => {
          const on = d.getAttribute("aria-pressed") !== "true";
          d.setAttribute("aria-pressed", on); d.querySelector("span").textContent = on ? "🔥" : "·";
          const s = streak();
          fb.textContent = s === 7 ? "🔥 7 days! Week Warrior badge unlocked 🗓️" : `🔥 ${s} day streak`;
          play(s === 7 ? "complete" : on ? "step" : "wrong");
        });
      } },
    { // Achievement badges
      html: () => `<p class="fd-q">Tap a badge to unlock it.</p><div class="fd-badges">${[["👋", "First Steps"], ["💯", "Flawless"], ["🎓", "Graduate"], ["🔥", "On Fire"]].map(([i, n]) => `<button type="button" aria-pressed="false"><span>${i}</span><small>${n}</small></button>`).join("")}</div><p class="fd-fb" aria-live="polite">0 of 4 unlocked</p>`,
      wire: el => {
        const all = [...el.querySelectorAll(".fd-badges button")], fb = el.querySelector(".fd-fb");
        all.forEach(b => b.onclick = () => {
          if (b.getAttribute("aria-pressed") === "true") return;
          b.setAttribute("aria-pressed", "true"); play("correct");
          const n = all.filter(x => x.getAttribute("aria-pressed") === "true").length;
          fb.textContent = n === 4 ? "Collector! 27 more badges wait inside. 🏅" : `${n} of 4 unlocked`;
          if (n === 4) play("complete");
        });
      } },
    { // Organized roadmaps
      html: () => `<p class="fd-q">Clear a stop to unlock the next one.</p><ol class="fd-road">${["Basics", "Variables", "Decisions", "Loops", "Project"].map((s, i) => `<li class="${i ? "" : "cur"}"><button type="button" ${i ? "disabled" : ""}>${i ? "🔒" : "⭐"}</button><small>${s}</small></li>`).join("")}</ol><p class="fd-fb" aria-live="polite">Tap the ⭐ to start</p>`,
      wire: el => {
        const stops = [...el.querySelectorAll(".fd-road li")], fb = el.querySelector(".fd-fb");
        let at = 0;
        stops.forEach((li, i) => li.querySelector("button").onclick = () => {
          if (i !== at) return;
          li.className = "done"; li.querySelector("button").textContent = "✓"; li.querySelector("button").disabled = true; at++;
          if (at < stops.length) { const nx = stops[at]; nx.className = "cur"; const b = nx.querySelector("button"); b.disabled = false; b.textContent = "⭐"; b.focus(); fb.textContent = `${at} of ${stops.length} done. Next: ${nx.querySelector("small").textContent}`; play("step"); }
          else { fb.textContent = "Path complete! Certificate earned 🎓"; play("complete"); }
        });
      } },
    { // Real-world projects
      html: () => `<p class="fd-q">Need an idea? Roll for a project.</p><div class="fd-idea" aria-live="polite"><span>🎲</span><b>Roll the dice!</b><small>Ideas from every world</small></div><button type="button" class="fd-btn">🎲 New idea</button>`,
      wire: el => {
        const ideas = [["🐍", "A Python quiz game", "Ask 5 questions and keep score"], ["🌐", "Your own web page", "HTML + CSS about your hobby"], ["🎨", "A school event poster", "Design it in Canva in 10 minutes"],
          ["📈", "A pocket-money tracker", "Excel with SUM and a chart"], ["🎤", "A 2-minute talk", "Hook, three points, strong ending"], ["🧪", "A kitchen experiment", "Baking soda + vinegar, write it up"], ["🤖", "A tiny chatbot", "If/else replies in Python"]];
        let last = -1; const box = el.querySelector(".fd-idea");
        el.querySelector(".fd-btn").onclick = () => {
          let i; do { i = Math.floor(Math.random() * ideas.length); } while (i === last); last = i;
          const [ico, t, d] = ideas[i];
          box.classList.remove("roll"); void box.offsetWidth; box.classList.add("roll");
          box.innerHTML = `<span>${ico}</span><b>${t}</b><small>${d}</small>`; play("step");
        };
      } }
  ];

  cards.forEach((card, i) => {
    const demo = DEMOS[i];
    if (!demo) return;
    const front = document.createElement("div");
    front.className = "feat-face feat-front";
    front.append(...card.childNodes);
    const tryBtn = document.createElement("button");
    tryBtn.type = "button"; tryBtn.className = "feat-try";
    tryBtn.innerHTML = `Try it <span aria-hidden="true">→</span>`;
    tryBtn.setAttribute("aria-label", "Try it: " + front.querySelector("h3").textContent);
    front.append(tryBtn);
    const back = document.createElement("div");
    back.className = "feat-face feat-back";
    back.inert = true;
    back.setAttribute("role", "group");
    back.setAttribute("aria-label", front.querySelector("h3").textContent + " demo");
    back.innerHTML = `<div class="feat-back-head"><span aria-hidden="true">${front.querySelector("span").textContent}</span><b>${front.querySelector("h3").textContent}</b><button type="button" class="feat-close" aria-label="Back">↩</button></div><div class="feat-demo">${demo.html()}</div>`;
    card.append(front, back);
    card.classList.add("flippable");
    demo.wire(back.querySelector(".feat-demo"));

    const flip = open => {
      card.classList.toggle("flipped", open);
      front.inert = open; back.inert = !open;
      (open ? back.querySelector(".feat-demo button:not([disabled]), .feat-demo input") || back.querySelector(".feat-close") : tryBtn).focus({ preventScroll: true });
    };
    tryBtn.onclick = () => flip(true);
    back.querySelector(".feat-close").onclick = () => flip(false);
    card.addEventListener("keydown", e => { if (e.key === "Escape" && card.classList.contains("flipped")) flip(false); });

    // A gentle 3D tilt that follows the pointer (mouse only, front side only).
    if (!reduce) {
      card.addEventListener("pointermove", e => {
        if (e.pointerType !== "mouse" || card.classList.contains("flipped")) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--rx", ((e.clientY - r.top) / r.height - .5) * -8 + "deg");
        card.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 10 + "deg");
      });
      card.addEventListener("pointerleave", () => { card.style.removeProperty("--rx"); card.style.removeProperty("--ry"); });
    }
  });

  // Cards pop in one after another as the section scrolls into view.
  if (!reduce && "IntersectionObserver" in window) {
    cards.forEach((c, i) => { c.classList.add("pre"); c.style.setProperty("--d", i * 70 + "ms"); });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove("pre"); io.unobserve(e.target); } }), { threshold: .2 });
    cards.forEach(c => io.observe(c));
  }
})();
