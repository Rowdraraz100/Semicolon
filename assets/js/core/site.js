const menu = document.getElementById("menu");
const burger = document.getElementById("burger");

if (menu && burger) {
  const nav = burger.closest("nav");
  const mobile = matchMedia("(max-width: 980px)");
  burger.setAttribute("aria-controls", menu.id);
  menu.querySelector("a.on")?.setAttribute("aria-current", "page");

  function setMenu(open, restoreFocus = false) {
    menu.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) {
      menu.scrollTop = 0;
      (menu.querySelector("a[aria-current]") || menu.querySelector("a"))?.focus({ preventScroll: true });
    } else if (restoreFocus) burger.focus({ preventScroll: true });
  }
  setMenu(false);

  burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  menu.addEventListener("click", e => {
    if (e.target.closest("a,button")) setMenu(false);
  });
  document.addEventListener("click", e => {
    if (menu.classList.contains("open") && !nav.contains(e.target)) setMenu(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      e.preventDefault();
      setMenu(false, true);
    }
  });
  mobile.addEventListener("change", e => {
    if (!e.matches) setMenu(false);
  });
}
