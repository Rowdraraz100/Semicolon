// The site footer, written once here and drawn on every page that has <footer id="site-footer">.
// The <footer> in each page keeps a one-line copyright as a fallback if scripts don't run.
// Load before assets/js/core/session.js so its sign-in aware bits ([data-auth]) are in place.
(function () {
  const el = document.getElementById("site-footer");
  if (!el) return;

  const year = new Date().getFullYear();
  const release = "v1.0.0";
  const here = location.pathname.split("/").pop() || "index.html";
  const link = (href, text, members = false) => `<a href="${href}"${members ? " data-member-only" : ""}${href === here ? ' aria-current="page"' : ""}>${text}</a>`;

  el.className = "site-footer";
  el.innerHTML = `
<div class="wrap">
  <div class="ft-cta">
    <svg class="ft-bot" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="#f9a912" stroke="#23232b" stroke-width="3"/><circle cx="50" cy="52" r="29" fill="#1c2133"/><ellipse class="ft-eye" cx="41" cy="47" rx="5" ry="7" fill="#19d3e6"/><ellipse class="ft-eye" cx="59" cy="47" rx="5" ry="7" fill="#19d3e6"/><path d="M40 62Q50 72 60 62" stroke="#19d3e6" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M26 22L18 6M74 22L82 6" stroke="#ec2a5c" stroke-width="5" stroke-linecap="round"/></svg>
    <div class="ft-cta-text">
      <h2><span class="ft-guest">Ready to learn something new?</span><span class="ft-member">Ready for your next lesson?</span></h2>
      <p>Bite-sized lessons, daily streaks and badges. One fun step at a time.</p>
    </div>
    <div class="ft-cta-btns">
      <a class="btn yellow" href="learn.html#beginner"><span class="ft-guest">Start learning free</span><span class="ft-member">Continue learning</span></a>
      <a class="btn ghost" href="programs.html">Browse programs</a>
    </div>
  </div>

  <div class="ft-grid">
    <div class="ft-brand">
      <a href="index.html" class="brand"><i aria-hidden="true"></i><span class="brand-name">semicolon</span></a>
      <p>Learn anything, the fun way: coding and AI, soft skills, everyday tools, science and maths.</p>
      <div class="ft-app" data-install-app>
        <img src="assets/images/app/icon-192.png" alt="" width="46" height="46" loading="lazy">
        <div class="ft-app-txt"><b>Get the Semicolon app</b><span>Free. Opens full screen from your home screen.</span></div>
        <button type="button" class="ft-app-btn" aria-label="Install the Semicolon app">📲 Install</button>
      </div>
    </div>
    <nav class="ft-col" aria-label="Learn">
      <h4>Learn</h4>
      ${link("programs.html", "Learning Programs")}
      ${link("study.html#search", "Search Semicolon")}
      ${link("play.html", "Adventure Hub")}
      ${link("how-it-works.html", "How It Works")}
      <a href="learn.html#beginner">🐍 Python Beginner</a>
      <a href="learn.html#advanced">⚙️ Python Advanced</a>
      ${link("lab.html", "🧪 The Lab: debug real code", true)}
    </nav>
    <nav class="ft-col" aria-label="Company">
      <h4>Company</h4>
      ${link("about.html", "About Us")}
      ${link("blog.html", "Blog")}
      ${link("team.html", "Team")}
    </nav>
    <nav class="ft-col" aria-label="Your account">
      <h4>Your account</h4>
      <a href="login.html?mode=join" data-auth="guest">Sign in / Join</a>
      ${link("profile.html", "My Profile", true)}
      <a href="learn.html" data-member-only>My Learning</a>
    </nav>
  </div>

  <div class="ft-bottom">
    <span>© ${year} Semicolon. All rights reserved. <span class="ft-version" aria-label="Release ${release}" data-no-i18n>${release}</span></span>
    <span class="ft-legal"><a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms</a></span>
    <span class="ft-made">Made with 💛 and a lot of <b>;</b></span>
    <button type="button" class="ft-motion" aria-pressed="false">Reduce motion</button>
    <button type="button" class="ft-top" aria-label="Back to top">↑</button>
  </div>
</div>`;

  el.querySelector(".ft-top").addEventListener("click", () => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
  const motion = el.querySelector(".ft-motion");
  const motionKey = "semicolon-reduce-motion";
  const applyMotion = enabled => {
    document.documentElement.toggleAttribute("data-reduce-motion", enabled);
    motion.setAttribute("aria-pressed", String(enabled));
    motion.textContent = enabled ? "Motion reduced" : "Reduce motion";
  };
  let reduceMotion = false;
  try { reduceMotion = localStorage.getItem(motionKey) === "1"; } catch {}
  applyMotion(reduceMotion);
  motion.addEventListener("click", () => {
    reduceMotion = !reduceMotion;
    try { localStorage.setItem(motionKey, reduceMotion ? "1" : "0"); } catch {}
    applyMotion(reduceMotion);
  });
})();
