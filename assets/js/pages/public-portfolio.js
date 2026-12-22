import { siteDatabase } from "../core/site-data.js";
import { escapeMarkup as esc } from "../core/article.js";
const host = document.getElementById("publicPortfolio"), id = location.hash.slice(1);
if (!/^[a-f0-9]{32}$/.test(id)) host.textContent = "Choose a published portfolio link.";
else try {
  const sdk = await siteDatabase();
  const p = (await sdk.get(sdk.ref(sdk.db, "publicPortfolios/" + id))).val();
  if (!p) host.textContent = "This portfolio is unavailable.";
  else host.innerHTML = '<h1 data-no-i18n>' + esc(p.name) + '</h1><p data-no-i18n class="study-text">' + esc(p.bio) + '</p><p class="upgrade-stat">' + Number(p.verifiedXp || 0) + ' verified XP</p><div class="upgrade-grid"><article class="upgrade-card"><h2>Verified certificates</h2><ul class="upgrade-list">' + (p.certificates || []).map(c => '<li><a href="verify-certificate.html#' + encodeURIComponent(c.id) + '">' + esc(c.title) + '</a></li>').join("") + '</ul></article><article class="upgrade-card"><h2>Skills & assessments</h2><ul class="upgrade-list">' + (p.skills || []).map(skill => '<li>' + esc(skill) + '</li>').join("") + (p.assessments || []).map(result => '<li>' + esc(result.title) + ' · ' + Number(result.score) + '%</li>').join("") + '</ul></article><article class="upgrade-card"><h2>Projects</h2><ul class="upgrade-list">' + (p.projects || []).map(item => '<li>' + (/^https:\/\//i.test(item.url) ? '<a href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer">' + esc(item.title) + '</a>' : esc(item.title)) + (item.skills?.length ? '<small> · ' + item.skills.map(esc).join(", ") + '</small>' : '') + (item.review ? '<small>' + (item.review.teacherReviewed ? ' · Teacher reviewed · ' + Number(item.review.total) + '/16' : '') + (item.review.peerCount ? ' · ' + Number(item.review.peerCount) + ' peer reviews' : '') + '</small>' : '') + '</li>').join("") + '</ul></article></div>';
} catch { host.textContent = "Could not load the portfolio. Check your connection."; }
