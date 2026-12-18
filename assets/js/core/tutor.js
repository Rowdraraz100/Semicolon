// "Ask Bit": the AI hint tutor. Calls the askBit Cloud Function (functions/index.js), which asks Claude
// for a short hint that nudges the learner without giving the answer away.
// The function checks sign-in and a daily limit; the API key never reaches the browser.
import { app } from "./firebase.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-functions.js";

const call = httpsCallable(getFunctions(app, "us-central1"), "askBit", { timeout: 45000 });

// payload: { course, lesson, kind, question, choices, answer, learner, context, hint, lang }
// Resolves to { reply, left } or throws an Error whose .reason is "limit", "signin" or "offline".
export async function askBit(payload) {
  try {
    const { data } = await call(payload);
    return data;
  } catch (err) {
    const code = String(err?.code || "").replace(/^functions\//, "");
    const error = new Error(err?.message || "Bit couldn’t answer");
    error.reason = code === "resource-exhausted" ? "limit" : code === "unauthenticated" || code === "permission-denied" ? "signin" : "offline";
    throw error;
  }
}
