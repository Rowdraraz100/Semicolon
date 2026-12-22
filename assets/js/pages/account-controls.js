import { onAccessChanged } from "../core/access.js";
import { siteDatabase } from "../core/site-data.js";
import { learningCall } from "../core/learning-api.js";

const $ = id => document.getElementById(id);
const panel = $("pfAccountControls");
const status = $("pfAccountStatus");
const leaderboard = $("pfPrivacyLeaderboard");
const portfolioVisibility = $("pfPrivacyPortfolio");
let user = null, portfolio = null, dbApi = null, stops = [], busy = false;

function say(message) { status.textContent = message; }

function drawRequests(records = {}) {
  const host = $("pfAccountRequests");
  host.replaceChildren();
  const items = Object.entries(records).sort((a, b) => (b[1]?.createdAt || 0) - (a[1]?.createdAt || 0));
  if (!items.length) return;
  const heading = document.createElement("h3"); heading.textContent = "Your requests"; host.append(heading);
  for (const [, record] of items) {
    const item = document.createElement("p");
    const kind = record?.type === "delete" ? "Account deletion" : "Account data copy";
    const label = { pending: "Waiting for review", in_review: "In review", completed: "Completed", dismissed: "Closed" }[record?.status] || "Status unavailable";
    item.textContent = `${kind} · ${label}${record?.createdAt ? " · " + new Date(record.createdAt).toLocaleDateString() : ""}`;
    host.append(item);
  }
}

function drawProjectPrivacy(contentProgress = {}) {
  const host = $("pfProjectPrivacy");
  host.replaceChildren();
  const projects = Object.entries(contentProgress || {}).flatMap(([contentId, content]) => Object.entries(content?.projects || {})
    .filter(([, project]) => project?.completed === true)
    .map(([projectId, project]) => ({ contentId, projectId, project })));
  const heading = document.createElement("h3"); heading.textContent = "Peer project reviews"; host.append(heading);
  const hint = document.createElement("p"); hint.textContent = "Choose which completed projects cohort peers may review."; host.append(hint);
  if (!projects.length) { const empty = document.createElement("small"); empty.textContent = "Completed projects will appear here."; host.append(empty); return; }
  for (const { contentId, projectId, project } of projects) {
    const label = document.createElement("label"); label.className = "pf-privacy-toggle";
    const input = document.createElement("input"); input.type = "checkbox"; input.checked = project.peerReviewOptIn === true; input.disabled = busy;
    const detail = document.createElement("span"), title = document.createElement("b"), subtitle = document.createElement("small");
    title.textContent = project.title || "Learning project";
    subtitle.textContent = project.contentTitle || "Completed project";
    detail.append(title, subtitle); label.append(input, detail); host.append(label);
    input.addEventListener("change", async () => {
      const checked = input.checked;
      input.disabled = true; busy = true;
      try {
        await learningCall("syncContentProgress", { key: contentId, state: { projects: { [projectId]: { ...project, peerReviewOptIn: checked, at: Date.now() } } } });
        say(checked ? "Peer reviews are enabled for this project." : "Peer reviews are disabled for this project.");
      } catch {
        input.checked = !checked;
        say("Could not update this project’s sharing setting. Try again from the learning content page.");
      } finally { busy = false; input.disabled = false; }
    });
  }
}

async function watchAccount(account) {
  const generation = account.uid;
  const sdk = await siteDatabase();
  if (!user || user.uid !== generation) return;
  dbApi = sdk;
  const { db, ref, onValue } = sdk;
  stops.forEach(stop => stop()); stops = [];
  stops.push(onValue(ref(db, `users/${generation}/leaderboard/optIn`), snap => { leaderboard.checked = snap.val() === true; }));
  stops.push(onValue(ref(db, `users/${generation}/portfolio`), snap => {
    portfolio = snap.val();
    portfolioVisibility.checked = portfolio?.published === true;
    portfolioVisibility.disabled = busy || (!portfolio && !portfolioVisibility.checked);
  }));
  stops.push(onValue(ref(db, `users/${generation}/contentProgress`), snap => drawProjectPrivacy(snap.val() || {}), () => say("Could not load project sharing settings.")));
  stops.push(onValue(ref(db, `accountRequests/${generation}`), snap => drawRequests(snap.val() || {}), () => say("Could not load your request history.")));
}

async function setLeaderboard(enabled) {
  if (!user || !dbApi || busy) return;
  busy = true; leaderboard.disabled = true;
  try {
    await dbApi.set(dbApi.ref(dbApi.db, `users/${user.uid}/leaderboard`), { optIn: enabled });
    say(enabled ? "Weekly leaderboard sharing is on." : "You left the weekly leaderboard.");
  } catch { leaderboard.checked = !enabled; say("Could not save this privacy setting. Try again."); }
  finally { busy = false; leaderboard.disabled = false; }
}

async function setPortfolioVisibility(enabled) {
  if (!user || busy) return;
  if (enabled && !portfolio) {
    portfolioVisibility.checked = false;
    say("Create and publish a portfolio first.");
    location.href = "study.html#portfolio";
    return;
  }
  if (enabled && portfolio?.published !== true && !portfolio?.name) {
    portfolioVisibility.checked = false;
    say("Add portfolio details before publishing.");
    location.href = "study.html#portfolio";
    return;
  }
  busy = true; portfolioVisibility.disabled = true;
  try {
    if (enabled) {
      await learningCall("publishPortfolio", { publish: true, name: portfolio.name, bio: portfolio.bio || "", projects: portfolio.projects || [] });
      say("Your public portfolio is visible again.");
    } else {
      if (!confirm("Unpublish your portfolio? Its saved details will stay private and you can publish it again later.")) {
        portfolioVisibility.checked = true;
        return;
      }
      await learningCall("publishPortfolio", { publish: false });
      say("Your portfolio is now private. Its details are still saved to your account.");
    }
  } catch { portfolioVisibility.checked = !enabled; say("Could not update portfolio visibility. Try again."); }
  finally { busy = false; portfolioVisibility.disabled = false; }
}

function localAccountData(uid) {
  const data = {};
  const explicit = new Set([
    "coding-py", "semicolon-about", "semicolon-user", "semicolon-reduce-motion",
    `semicolon-progress-account-${uid}`, `semicolon-study-items-${uid}`,
    `semicolon-study-pending-${uid}`, `semicolon-lesson-evidence-${uid}`
  ]);
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (explicit.has(key) || key.startsWith(`semicolon-content-completion-${uid}-`))) {
        try { data[key] = JSON.parse(localStorage.getItem(key)); }
        catch { data[key] = localStorage.getItem(key); }
      }
    }
  } catch { /* Cloud account data remains exportable when browser storage is unavailable. */ }
  return data;
}

async function exportData() {
  if (!user || busy) return;
  const button = $("pfExportData"); button.disabled = true; say("Preparing your data export…");
  try {
    const cloudAccount = (await dbApi.get(dbApi.ref(dbApi.db, `users/${user.uid}`))).val();
    const payload = {
      format: "semicolon-account-export-v1",
      exportedAt: new Date().toISOString(),
      account: { uid: user.uid, email: user.email || null, createdAt: user.metadata?.creationTime || null },
      cloudAccount: cloudAccount || null,
      browserData: localAccountData(user.uid)
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url; link.download = `semicolon-account-${user.uid.slice(0, 8)}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    say("Your cloud account data and this device’s saved learning progress were downloaded as JSON.");
  } catch { say("Could not read your cloud account data. Check your connection and try again."); }
  finally { button.disabled = false; }
}

async function requestAccountData(type) {
  if (!user || busy) return;
  if (type === "delete" && !confirm("Send an account deletion request to the Semicolon admin team? Your account will remain active until the request is reviewed.")) return;
  const button = type === "delete" ? $("pfRequestDelete") : $("pfRequestDownload");
  button.disabled = true; say("Submitting your request…");
  try {
    const result = await learningCall("submitAccountRequest", { type });
    say(result.duplicate ? "You already have an open request of this type." : "Your request was sent for admin review.");
  } catch (error) {
    say(error?.code === "functions/permission-denied" ? "This account cannot submit account data requests." : "Could not submit the request. Check your connection and try again.");
  } finally { button.disabled = false; }
}

leaderboard.addEventListener("change", () => { void setLeaderboard(leaderboard.checked); });
portfolioVisibility.addEventListener("change", () => { void setPortfolioVisibility(portfolioVisibility.checked); });
$("pfExportData").addEventListener("click", () => { void exportData(); });
$("pfRequestDownload").addEventListener("click", () => { void requestAccountData("download"); });
$("pfRequestDelete").addEventListener("click", () => { void requestAccountData("delete"); });

onAccessChanged(({ status: accessStatus, user: account }) => {
  if (account?.uid !== user?.uid) { stops.forEach(stop => stop()); stops = []; portfolio = null; dbApi = null; }
  user = accessStatus === "user" ? account : null;
  panel.hidden = !user;
  if (user && !dbApi) void watchAccount(user).catch(() => say("Could not connect to account settings."));
});
