import { app } from "./firebase.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-functions.js";
const issue = httpsCallable(getFunctions(app, "us-central1"), "issueCertificate");
export async function issueVerifiedCertificate(kind, key) {
  const { data } = await issue({ kind, key });
  return data;
}
export function verificationLink(id) {
  return "verify-certificate.html#" + encodeURIComponent(id);
}
