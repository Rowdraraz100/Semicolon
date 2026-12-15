import { readSiteData } from "./site-data.js";
import { SITE_PAGES } from "../data/site-pages.js";

const page = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "");
const announcement = document.querySelector(".hero-home") || document.querySelector("main");

if (announcement && page !== "admin") {
  readSiteData("notice").then(notice => {
    if (notice?.enabled !== true || typeof notice.text !== "string" || !notice.text.trim()) return;
    const banner = document.createElement("aside");
    banner.className = "site-notice";
    banner.setAttribute("aria-label", "Site announcement");
    banner.textContent = notice.text;
    if (announcement.matches("main")) announcement.prepend(banner);
    else announcement.before(banner);
  }).catch(() => {});
}

const fields = Object.hasOwn(SITE_PAGES, page) ? SITE_PAGES[page][1] : null;
if (fields) {
  readSiteData("pages/" + page).then(record => {
    for (const [key, [, selector]] of Object.entries(fields)) {
      const value = record?.copy?.[key];
      if (typeof value === "string" && value.trim()) {
        const target = document.querySelector(selector);
        if (target) target.textContent = value;
      }
    }
  }).catch(() => {});
}
