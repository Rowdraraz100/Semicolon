import { app } from "./firebase.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-functions.js";
const functions = getFunctions(app, "us-central1");
export async function learningCall(name, payload = {}) {
  const response = await httpsCallable(functions, name, { timeout: 45000 })(payload);
  return response.data;
}
