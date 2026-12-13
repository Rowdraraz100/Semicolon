// Firebase setup, shared by every page.
// Loaded from Google's CDN as ES modules because this site has no build step.
// (Firebase web config is meant to be public; access is controlled in the Firebase Console.)
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { getAnalytics, isSupported } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyCYnlWoez97BG9M9swdA1sYkOFw3A3N_Iw",
  authDomain: "semicolon-5b61c.firebaseapp.com",
  databaseURL: "https://semicolon-5b61c-default-rtdb.firebaseio.com",
  projectId: "semicolon-5b61c",
  storageBucket: "semicolon-5b61c.firebasestorage.app",
  messagingSenderId: "851078880515",
  appId: "1:851078880515:web:036aeda42ce40191825d36",
  measurementId: "G-40PGKXVLPW"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Analytics only works in some environments (not file://, not some privacy modes).
isSupported().then(ok => { if (ok) getAnalytics(app); }).catch(() => {});
