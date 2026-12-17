// "About you": the basic details a learner gives when creating an account.
// Saved in the Realtime Database at users/{uid}/about and cached on this device (semicolon-about),
// shown on the profile, used for the name on certificates and for the daily XP goal.
// Firebase loads only when details are read or saved, so pages using the form or the daily goal
// still draw straight away if the CDN is slow.

export const ABOUT_KEY = "semicolon-about";
export const PENDING_KEY = "semicolon-about-pending"; // filled in before sign-in, saved once the account exists

export const AGES = ["Under 13", "13–17", "18–24", "25–34", "35 or older"];
export const ROLES = [["🎒", "Student"], ["🧑‍🏫", "Teacher"], ["💼", "Working professional"], ["👪", "Parent"], ["✨", "Other"]];
export const WORLDS = [["technology", "💻", "Technology & Software"], ["soft-skills", "💬", "Soft Skills"], ["basic-skills", "🧰", "Basic Skills"], ["subjects", "📚", "Science & Subjects"], ["book-club", "📚", "Book Club"]];
export const GOALS = [[10, "Casual", "1 lesson most days"], [20, "Regular", "1 new lesson a day"], [40, "Serious", "2 lessons a day"], [60, "Intense", "3 lessons a day"]];
export const DEFAULT_GOAL = 20;

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const text = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

// Keep only known fields with sensible values.
export function cleanAbout(a) {
  if (!a || typeof a !== "object") return null;
  const name = text(a.name, 60);
  if (!name) return null;
  return {
    name,
    age: AGES.includes(a.age) ? a.age : "",
    role: ROLES.some(([, r]) => r === a.role) ? a.role : "",
    org: text(a.org, 80),
    country: text(a.country, 56),
    interests: Array.isArray(a.interests) ? a.interests.filter(i => WORLDS.some(([id]) => id === i)) : [],
    goal: GOALS.some(([g]) => g === +a.goal) ? +a.goal : DEFAULT_GOAL
  };
}

const readKey = (store, key) => { try { return cleanAbout(JSON.parse(store.getItem(key))); } catch { return null; } };
export const readAbout = () => readKey(localStorage, ABOUT_KEY);
export const readPending = () => readKey(sessionStorage, PENDING_KEY);
export function writeAboutLocal(a) {
  try { a ? localStorage.setItem(ABOUT_KEY, JSON.stringify(cleanAbout(a))) : localStorage.removeItem(ABOUT_KEY); } catch {}
  window.dispatchEvent(new Event("semicolon:about"));
}
export function writePending(a) { try { a ? sessionStorage.setItem(PENDING_KEY, JSON.stringify(cleanAbout(a))) : sessionStorage.removeItem(PENDING_KEY); } catch {} }
export const dailyGoal = () => readAbout()?.goal || DEFAULT_GOAL;

async function database() {
  const [{ app }, sdk] = await Promise.all([import("./firebase.js"), import("https://www.gstatic.com/firebasejs/13.5.0/firebase-database.js")]);
  return { db: sdk.getDatabase(app), ...sdk };
}
// Fetch the account's details (null when it has none yet) and cache them here.
export async function loadAbout(uid) {
  const { db, ref, get } = await database();
  const snap = await get(ref(db, `users/${uid}/about`));
  const a = cleanAbout(snap.val());
  writeAboutLocal(a);
  return a;
}
export async function saveAbout(uid, about, isNew = false) {
  const a = cleanAbout(about);
  const { db, ref, update, serverTimestamp } = await database();
  await update(ref(db, `users/${uid}/about`), { ...a, updatedAt: serverTimestamp(), ...(isNew ? { createdAt: serverTimestamp() } : {}) });
  writeAboutLocal(a);
  return a;
}

// The form. Draws into `box`, prefilled from `initial`; calls onSubmit(details) when valid.
export function aboutForm(box, initial = {}, { submitLabel = "Continue", onSubmit, terms = false, stepCount = 0 } = {}) {
  const a = { goal: DEFAULT_GOAL, interests: [], ...initial };
  const guided = stepCount > 0;
  box.innerHTML = `<form class="about-form" novalidate>
    ${guided ? '<p class="login-step" tabindex="-1"></p>' : ""}
    <div class="af-stage" data-about-stage="details">
    <label class="af-field"><span>Your name <em>*</em></span><input name="name" autocomplete="name" maxlength="60" required value="${esc(a.name)}" placeholder="e.g. Ayesha Rahman"><small>Shown on your profile and certificates.</small></label>
    <div class="af-row">
      <label class="af-field"><span>Age group <em>*</em></span><select name="age" required><option value="">Choose…</option>${AGES.map(x => `<option${x === a.age ? " selected" : ""}>${x}</option>`).join("")}</select></label>
      <label class="af-field"><span>Country</span><input name="country" autocomplete="country-name" maxlength="56" value="${esc(a.country)}" placeholder="e.g. Bangladesh"></label>
    </div>
    <p class="af-kid" hidden>👪 Under 13? Please ask a parent or guardian before creating an account.</p>
    <fieldset class="af-field"><legend>I am a… <em>*</em></legend><div class="af-chips">${ROLES.map(([i, r]) =>
      `<label class="af-chip"><input type="radio" name="role" value="${r}"${r === a.role ? " checked" : ""} required><span>${i} ${r}</span></label>`).join("")}</div></fieldset>
    <label class="af-field"><span>School, college or workplace</span><input name="org" autocomplete="organization" maxlength="80" value="${esc(a.org)}" placeholder="Optional"></label>
    </div>
    <div class="af-stage" data-about-stage="interests" ${guided ? "hidden" : ""}>
    <fieldset class="af-field"><legend>What do you want to learn? <em>*</em> <small>Pick one or more</small></legend><div class="af-chips">${WORLDS.map(([id, i, n]) =>
      `<label class="af-chip"><input type="checkbox" name="interests" value="${id}"${a.interests.includes(id) ? " checked" : ""}><span>${i} ${n}</span></label>`).join("")}</div></fieldset>
    ${guided ? "" : `<fieldset class="af-field"><legend>Daily goal</legend><div class="af-goals">${GOALS.map(([g, n, d]) =>
      `<label class="af-goal"><input type="radio" name="goal" value="${g}"${g === +a.goal ? " checked" : ""}><span><b>${n}</b><small>${g} XP · ${d}</small></span></label>`).join("")}</div></fieldset>`}
    ${terms ? `<label class="af-terms"><input type="checkbox" name="terms" required${initial.interests?.length ? " checked" : ""}> <span>I agree to the <a href="terms.html">Terms</a> and <a href="privacy.html">Privacy Policy</a>.</span></label>` : ""}
    </div>
    <p class="af-error" role="alert" hidden></p>
    <button type="submit" class="btn yellow af-submit">${esc(submitLabel)}</button>
    ${guided ? '<button type="button" class="login-back" hidden>← Personal details</button>' : ""}
  </form>`;
  const form = box.querySelector("form"), err = form.querySelector(".af-error"), kid = form.querySelector(".af-kid");
  const ageSel = form.elements.age;
  const kidNote = () => { kid.hidden = ageSel.value !== "Under 13"; };
  ageSel.addEventListener("change", kidNote); kidNote();
  const btn = form.querySelector(".af-submit");
  const back = form.querySelector(".login-back");
  let step = 1;
  function showStep(next, focus = false) {
    step = next;
    form.querySelector('[data-about-stage="details"]').hidden = step !== 1;
    form.querySelector('[data-about-stage="interests"]').hidden = step !== 2;
    const heading = form.querySelector(".login-step");
    heading.textContent = `Step ${step} of ${stepCount} · ${step === 1 ? "Personal details" : "Your interests"}`;
    btn.textContent = step === 1 ? "Next: choose interests →" : submitLabel;
    back.hidden = step === 1;
    err.hidden = true;
    if (focus) heading.focus();
  }
  if (guided) {
    showStep(initial.interests?.length ? 2 : 1);
    back.onclick = () => showStep(1, true);
  }
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const f = form.elements;
    const details = {
      name: f.name.value, age: f.age.value, country: f.country.value, org: f.org.value,
      role: form.querySelector("[name=role]:checked")?.value || "",
      interests: [...form.querySelectorAll("[name=interests]:checked")].map(x => x.value),
      goal: guided ? DEFAULT_GOAL : +(form.querySelector("[name=goal]:checked")?.value || DEFAULT_GOAL)
    };
    const detailsProblem = !text(details.name, 60) ? ["Please enter your name.", f.name]
      : !details.age ? ["Please choose your age group.", f.age]
      : !details.role ? ["Please tell us who you are.", form.querySelector("[name=role]")] : null;
    if (guided && step === 1 && !detailsProblem) { showStep(2, true); return; }
    if (guided && detailsProblem && step !== 1) showStep(1);
    const problem = detailsProblem || (!details.interests.length ? ["Pick at least one thing you want to learn.", form.querySelector("[name=interests]")]
      : terms && !f.terms.checked ? ["Please agree to the Terms to continue.", f.terms] : null);
    if (problem) { err.textContent = problem[0]; err.hidden = false; problem[1].focus(); return; }
    err.hidden = true;
    btn.disabled = true;
    try { await onSubmit?.(cleanAbout(details)); }
    catch (x) { err.textContent = x?.message || "Couldn’t save. Please try again."; err.hidden = false; }
    finally { btn.disabled = false; }
  });
  return form;
}
