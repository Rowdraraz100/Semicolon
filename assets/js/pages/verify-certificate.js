import { siteDatabase } from "../core/site-data.js";
import { escapeMarkup as esc } from "../core/article.js";
const $ = id => document.getElementById(id);
let revision = 0;
async function verify() {
  const request = ++revision;
  const id = $("verifyId").value.trim().toUpperCase(), result = $("verifyResult");
  result.hidden = false;
  if (!/^SC-[A-F0-9]{24}$/.test(id)) { result.textContent = "Enter a valid issued certificate ID."; return; }
  result.textContent = "Checking the issuance record…";
  try {
    const sdk = await siteDatabase();
    const record = (await sdk.get(sdk.ref(sdk.db, "certificates/" + id))).val();
    if (request !== revision) return;
    if (!record) { result.textContent = "No issued certificate was found with this ID."; return; }
    result.innerHTML = '<h2>✅ Verified issuance</h2><dl class="upgrade-list"><div><dt>Recipient</dt><dd><b>' + esc(record.name) + '</b></dd></div><div><dt>Learning program</dt><dd>' + esc(record.title) + '</dd></div><div><dt>Lessons</dt><dd>' + esc(record.count) + '</dd></div><div><dt>Completion date</dt><dd>' + esc(record.completed) + '</dd></div><div><dt>Certificate ID</dt><dd>' + esc(id) + '</dd></div></dl><p>This record confirms a certificate issued by Semicolon for recorded course completion.</p>';
  } catch { if (request === revision) result.textContent = "Could not verify the certificate. Check your connection and try again."; }
}
$("verifyForm").onsubmit = event => { event.preventDefault(); history.replaceState(null, "", "#" + encodeURIComponent($("verifyId").value.trim().toUpperCase())); void verify(); };
if (location.hash) { $("verifyId").value = location.hash.slice(1); void verify(); }
