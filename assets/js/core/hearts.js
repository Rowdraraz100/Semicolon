// Hearts: 5 at most, saved on this device (localStorage "semicolon-hearts").
// A wrong answer in a lesson costs one; one comes back every 5 minutes. Used by the learn page and the profile.

export const HEART_KEY = "semicolon-hearts", MAX_HEARTS = 5, REFILL_MS = 5 * 60 * 1000;
export function readHearts() {
  let h = null;
  try { h = JSON.parse(localStorage.getItem(HEART_KEY)); } catch (e) {}
  let n = Number.isInteger(h?.n) ? Math.max(0, Math.min(MAX_HEARTS, h.n)) : MAX_HEARTS;
  let t = Number.isFinite(h?.t) ? Math.min(h.t, Date.now()) : Date.now();
  if (n < MAX_HEARTS) {
    const back = Math.floor((Date.now() - t) / REFILL_MS);
    if (back > 0) { n = Math.min(MAX_HEARTS, n + back); t += back * REFILL_MS; }
  }
  if (n >= MAX_HEARTS) t = Date.now();
  return { n, t };
}
export function writeHearts(h) { try { localStorage.setItem(HEART_KEY, JSON.stringify(h)); } catch (e) {} }
export function loseHeart() {
  const h = readHearts();
  if (h.n === MAX_HEARTS) h.t = Date.now(); // the refill clock starts with the first lost heart
  h.n = Math.max(0, h.n - 1);
  writeHearts(h);
  return h.n;
}
export const heartWait = () => { const h = readHearts(); return h.n >= MAX_HEARTS ? 0 : Math.max(0, REFILL_MS - (Date.now() - h.t)); };
export const clock = ms => { const sec = Math.ceil(ms / 1000); return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); };
export const heartRow = (n, drawHeart = full => full ? "❤️" : "🤍") =>
  Array.from({ length: MAX_HEARTS }, (_, i) => `<i class="${i < n ? "full" : "lost"}" aria-hidden="true">${drawHeart(i < n)}</i>`).join("") +
  `<span class="sr-only">${n} of ${MAX_HEARTS} hearts</span>`;
