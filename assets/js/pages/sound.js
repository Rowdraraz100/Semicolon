// Lesson sounds, made with the Web Audio API (no audio files to download or license).
// Use: SemicolonSound.play("step" | "correct" | "wrong" | "complete"). A 🔊/🔇 button (#snd) lets learners mute; the choice is remembered.
// Browsers only allow sound after a tap or click, and lessons always finish with one, so that's fine.
(function () {
  const KEY = "semicolon-sound";
  let ctx = null;

  const muted = () => { try { return localStorage.getItem(KEY) === "off"; } catch (e) { return false; } };

  function audio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // One soft note: quick attack, smooth fade.
  function note(ac, out, freq, start, length, type = "triangle", level = 0.5) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(level, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(out);
    osc.start(start);
    osc.stop(start + length + 0.05);
  }

  const SOUNDS = {
    // Teach card understood ("GOT IT"): a soft, short pop.
    step(ac, out, t) {
      const osc = ac.createOscillator(), gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 0.08);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.45, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.2);
    },
    // Right answer: a bright two-note "ding-ding" going up.
    correct(ac, out, t) {
      note(ac, out, 1318.5, t, 0.16, "sine", 0.5);          // E6
      note(ac, out, 1760, t + 0.09, 0.32, "sine", 0.5);      // A6
      note(ac, out, 3520, t + 0.09, 0.12, "sine", 0.08);     // a little shine on top
    },
    // Wrong answer: a gentle low "bwomp" sliding down (never harsh).
    wrong(ac, out, t) {
      const osc = ac.createOscillator(), gain = ac.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.28);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.5, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.36);
    },
    // Lesson complete: a rising C-major arpeggio, a warm chord, then two sparkles.
    complete(ac, out, t) {
      const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5;
      [C5, E5, G5].forEach((f, i) => note(ac, out, f, t + i * 0.1, 0.22));
      note(ac, out, C6, t + 0.3, 0.7, "triangle", 0.6);
      [C5, E5, G5].forEach(f => note(ac, out, f, t + 0.3, 0.9, "sine", 0.18));
      note(ac, out, 2093, t + 0.55, 0.18, "sine", 0.22);
      note(ac, out, 2637, t + 0.66, 0.25, "sine", 0.18);
    }
  };

  function play(name) {
    if (muted() || !SOUNDS[name]) return;
    const ac = audio();
    if (!ac) return;
    const out = ac.createGain();
    out.gain.value = 0.35;
    out.connect(ac.destination);
    SOUNDS[name](ac, out, ac.currentTime + 0.02);
  }

  // Mute toggle in the top bar.
  function syncButton(btn) {
    const off = muted();
    if (!btn.hasAttribute("data-custom-icon")) btn.textContent = off ? "🔇" : "🔊";
    btn.setAttribute("aria-label", off ? "Sound off. Turn sound on" : "Sound on. Turn sound off");
    btn.setAttribute("aria-pressed", String(!off));
  }
  const btn = document.getElementById("snd");
  if (btn) {
    syncButton(btn);
    btn.addEventListener("click", () => {
      try { localStorage.setItem(KEY, muted() ? "on" : "off"); } catch (e) {}
      syncButton(btn);
      if (!muted()) play("complete"); // a preview, so learners know what they turned on
    });
  }

  window.SemicolonSound = { play };
})();
