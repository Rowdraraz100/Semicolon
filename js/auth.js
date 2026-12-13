// Shows who is signed in on every page.
// Any element with data-auth="signin" becomes the user's chip once they sign in;
// elements with data-auth="guest" are hidden for signed-in users.
import { auth } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import "./sync.js"; // cloud save of learning progress

function initials(name) {
  return (name || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();
}

function chip(user) {
  const wrap = document.createElement("span");
  wrap.className = "user-chip";
  wrap.dataset.auth = "user";

  const pic = document.createElement(user.photoURL ? "img" : "span");
  pic.className = "user-pic";
  if (user.photoURL) {
    pic.src = user.photoURL;
    pic.alt = "";
    pic.referrerPolicy = "no-referrer";
  } else {
    pic.textContent = initials(user.displayName || user.email);
  }

  const name = document.createElement("span");
  name.className = "user-name";
  name.textContent = (user.displayName || user.email || "Learner").split(" ")[0];

  const out = document.createElement("button");
  out.type = "button";
  out.className = "user-out";
  out.textContent = "Sign out";
  out.addEventListener("click", () => signOut(auth));

  const link = document.createElement("a");
  link.href = "profile.html";
  link.className = "user-link";
  link.title = "My profile";
  link.append(pic, name);

  wrap.append(link, out);
  return wrap;
}

onAuthStateChanged(auth, user => {
  document.querySelectorAll('[data-auth="user"]').forEach(el => el.remove());
  document.querySelectorAll('[data-auth="signin"]').forEach(el => {
    el.hidden = !!user;
    if (user) el.after(chip(user));
  });
  document.querySelectorAll('[data-auth="guest"]').forEach(el => { el.hidden = !!user; });
  document.documentElement.dataset.signedIn = user ? "yes" : "no";
});
