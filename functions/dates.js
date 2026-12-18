// Dates in Bangladesh time (YYYY-MM-DD). The league week starts on Monday.
// weekStart() must match the copy in assets/js/pages/leaderboard.js.
export const TIME_ZONE = "Asia/Dhaka";
export const dayIn = (date = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
export const shiftDay = (day, n) => { const d = new Date(day + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const weekStart = (day = dayIn()) => shiftDay(day, -((new Date(day + "T00:00:00Z").getUTCDay() + 6) % 7));
// "Md. Mueid Shahriar" → "Md. M." : first name and an initial, so the league never shows a full name.
export const shortName = name => {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "Learner";
  return parts[0].slice(0, 24) + (parts[1] ? ` ${[...parts[1]][0]}.` : "");
};
