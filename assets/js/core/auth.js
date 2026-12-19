// Shared by public and learner pages. Admins stay in the separate dashboard.
import { auth } from "./firebase.js";
import { ADMIN_PAGE, currentAccess, onAccessChanged, signInPage } from "./access.js";
import { signOut } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import "./sync.js";
import "./content-progress.js";
import "./site-copy.js";

const MEMBERS_ONLY = /^(?:(?:profile|certificate|studio)\.html(?:#[\w/-]*)?|lab\.html#(?!demo$)[\w/-]+)$/;
document.addEventListener("click", event => {
  const link = event.target.closest("a[href]");
  const href = link?.getAttribute("href");
  if (currentAccess().status !== "guest" || !MEMBERS_ONLY.test(href || "")) return;
  // Leave new-tab and modified clicks alone; the destination page has its own gate.
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === "_blank") return;
  event.preventDefault();
  location.href = signInPage(href);
});

onAccessChanged(({ status, user }) => {
  if (status === "admin" && !document.documentElement.hasAttribute("data-public-receipt")) {
    location.replace(ADMIN_PAGE);
    return;
  }
  if (status === "checking" || status === "error") {
    document.documentElement.dataset.signedIn = "no";
    if (status === "error") document.documentElement.classList.remove("signed-in");
    return;
  }
  const learner = status === "user" ? user : null;
  if (window.SemicolonSession) window.SemicolonSession.set(learner);
  else document.documentElement.dataset.signedIn = learner ? "yes" : "no";
});

window.addEventListener("semicolon:signout", () => {
  signOut(auth)
    .then(() => location.replace("index.html"))
    .catch(error => console.error("Unable to sign out:", error));
});
