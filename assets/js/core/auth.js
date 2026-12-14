// Keeps every page in step with Firebase sign-in: confirms (or clears) the user chip that
// assets/js/core/session.js drew from memory, handles "Sign out", sends guests to login
// for members-only pages, and starts the cloud save of learning progress.
import { auth } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import "./sync.js"; // cloud save of learning progress

// Lessons, certificates and the profile are for members. Links to them open the login page
// first and come back afterwards. (Works for links added later too, like the homepage carousel.)
let signedIn = null; // null until Firebase knows
const MEMBERS_ONLY = /^(learn|lab|profile|certificate)\.html(#[\w/-]*)?$/;
document.addEventListener("click", e => {
  const a = e.target.closest("a[href]");
  if (!a || signedIn !== false) return;
  const href = a.getAttribute("href");
  if (!MEMBERS_ONLY.test(href)) return;
  e.preventDefault();
  location.href = "login.html?next=" + encodeURIComponent(href);
});

onAuthStateChanged(auth, user => {
  signedIn = !!user;
  if (window.SemicolonSession) window.SemicolonSession.set(user);
  else document.documentElement.dataset.signedIn = user ? "yes" : "no";
});

window.addEventListener("semicolon:signout", () => signOut(auth));
