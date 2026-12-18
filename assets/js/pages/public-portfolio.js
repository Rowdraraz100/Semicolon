import { siteDatabase } from "../core/site-data.js";
import { escapeMarkup as esc } from "../core/article.js";
const host = document.getElementById("publicPortfolio"), id = location.hash.slice(1);
if (!/^[a-f0-9]{32}$/.test(id)) host.textContent = "Choose a published portfolio link.";
else try {
  const sdk = await siteDatabase();
  const p = (await sdk.get(sdk.ref(sdk.db, "publicPortfolios/" + id))).val();
  if (!p) host.textContent = "This portfolio is unavailable.";
  else host.innerHTML = '<h1>' + esc(p.name) + '</h1><p class="study-text">' + esc(p.bio) + '</p><p class="upgrade-stat">' + Number(p.verifiedXp || 0) + ' verified XP</p><div class="upgrade-grid"><article class="upgrade-card"><h2>Verified certificates</h2><ul class="upgrade-list">' + (p.certificates || []).map(c => '<li><a href="verify-certificate.html#' + encodeURIComponent(c.id) + '">' + esc(c.title) + '</a></li>').join("") + '</ul></article><article class="upgrade-card"><h2>Projects</h2><ul class="upgrade-list">' + (p.projects || []).filter(item => /^https:\/\//i.test(item.url)).map(item => '<li><a href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer">' + esc(item.title) + '</a></li>').join("") + '</ul></article></div>';
} catch { host.textContent = "Could not load the portfolio. Check your connection."; }
