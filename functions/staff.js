import { createHash } from "node:crypto";
import { getAuth } from "firebase-admin/auth";
import { getDatabase } from "firebase-admin/database";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { onValueWritten } from "firebase-functions/v2/database";
const REGION = "us-central1";
const mediaRoles = new Set(["admin", "instructor", "editor"]);
async function setMediaClaim(uid, allowed) {
  const auth = getAuth(), user = await auth.getUser(uid);
  const claims = { ...(user.customClaims || {}) };
  if (allowed) { claims.learningMedia = true; claims.learningMediaUntil = Date.now() + 10 * 60 * 1000; }
  else { if (!claims.learningMedia && !claims.learningMediaUntil) return; delete claims.learningMedia; delete claims.learningMediaUntil; }
  await auth.setCustomUserClaims(uid, claims);
}
export const prepareMediaAccess = onCall({ region: REGION }, async request => {
  const uid = request.auth?.uid;
  if (!uid) throw new HttpsError("unauthenticated", "Sign in first.");
  const role = (await getDatabase().ref("users/" + uid + "/role").get()).val();
  if (!mediaRoles.has(role)) throw new HttpsError("permission-denied", "Media editing access is required.");
  await setMediaClaim(uid, true);
  return { ok: true };
});
export const staffMediaClaim = onValueWritten({ ref: "/users/{uid}/role", region: REGION }, async event => {
  try {
    const role = event.data.after.val();
    await setMediaClaim(event.params.uid, mediaRoles.has(role));
    if (role === "deleted") {
      const id = createHash("sha256").update("portfolio:" + event.params.uid).digest("hex").slice(0, 32);
      await getDatabase().ref("publicPortfolios/" + id).remove();
    }
  }
  catch (error) { if (error.code !== "auth/user-not-found") throw error; }
});

async function audit(event, area, target) {
  const before = event.data.before, after = event.data.after;
  const id = createHash("sha256").update(event.id).digest("hex").slice(0, 32);
  const actor = event.authId || event.authType || "server";
  await getDatabase().ref("auditLogs/" + id).set({
    at: Date.parse(event.time) || Date.now(), actor: String(actor), area, target,
    action: !before.exists() ? "created" : !after.exists() ? "removed" : "updated"
  });
}
export const auditCourse = onValueWritten({ ref: "/siteContent/courses/{id}", region: REGION }, event => audit(event, "Course", event.params.id));
export const auditContent = onValueWritten({ ref: "/siteContent/learningContents/{id}", region: REGION }, event => audit(event, "Learning content", event.params.id));
export const auditRole = onValueWritten({ ref: "/users/{uid}/role", region: REGION }, event => audit(event, "Account role", event.params.uid));
export const auditBlog = onValueWritten({ ref: "/siteContent/blogPosts/{id}", region: REGION }, event => audit(event, "Blog", event.params.id));
export const auditLab = onValueWritten({ ref: "/labActivities/{mode}/{id}", region: REGION }, event => audit(event, "Lab", event.params.mode + "/" + event.params.id));
export const auditPage = onValueWritten({ ref: "/siteContent/pages/{id}", region: REGION }, event => audit(event, "Page", event.params.id));
export const auditNotice = onValueWritten({ ref: "/siteContent/notice", region: REGION }, event => audit(event, "Announcement", "site notice"));

async function notify(uid, id, title, body, href, at) {
  if ((await getDatabase().ref("users/" + uid + "/role").get()).val() !== "user") return;
  await getDatabase().ref("users/" + uid + "/notifications/" + id).set({ title, body, href, at });
}
export const assessmentNotification = onValueWritten({ ref: "/users/{uid}/assessmentResults/{id}", region: REGION }, async event => {
  const grade = event.data.after.val();
  if (!grade) return;
  await notify(event.params.uid, "exam-" + event.params.id, grade.passed ? "Assessment passed!" : "Assessment result", grade.title + " · " + grade.score + "%", "assessment.html#" + grade.kind + "/" + grade.key, grade.at);
});
export const projectNotification = onValueWritten({ ref: "/contentSubmissions/{content}/{uid}/{project}", region: REGION }, async event => {
  const record = event.data.after.val();
  if (record?.status !== "reviewed") return;
  await notify(event.params.uid, "project-" + event.params.content + "-" + event.params.project, "Project reviewed", record.projectTitle || "Your project has feedback.", "content-viewer.html#" + event.params.content, record.reviewedAt || Date.now());
});
export const certificateNotification = onValueWritten({ ref: "/users/{uid}/issuedCertificates/{id}", region: REGION }, async event => {
  const receipt = event.data.after.val();
  if (!receipt || event.data.before.exists()) return;
  await notify(event.params.uid, "certificate-" + event.params.id, "Certificate issued", receipt.title, "verify-certificate.html#" + receipt.id, receipt.issuedAt);
});

export const publishPortfolio = onCall({ region: REGION }, async request => {
  const uid = request.auth?.uid;
  if (!uid || request.auth.token.firebase?.sign_in_provider === "anonymous") throw new HttpsError("unauthenticated", "Sign in first.");
  const db = getDatabase(), account = (await db.ref("users/" + uid).get()).val();
  if (account?.role !== "user") throw new HttpsError("permission-denied", "Learner access required.");
  const id = createHash("sha256").update("portfolio:" + uid).digest("hex").slice(0, 32);
  if (request.data?.publish !== true) {
    const current = account.portfolio;
    await db.ref().update({
      ["publicPortfolios/" + id]: null,
      ["users/" + uid + "/portfolio"]: current ? { ...current, published: false, updatedAt: Date.now() } : null
    });
    return { published: false };
  }
  const name = String(request.data.name || "").trim().slice(0, 60);
  if (!name) throw new HttpsError("invalid-argument", "Choose a display name.");
  const bio = String(request.data.bio || "").trim().slice(0, 600);
  const projects = (Array.isArray(request.data.projects) ? request.data.projects : []).slice(0, 8).flatMap(project => {
    const title = String(project?.title || "").trim().slice(0, 100), url = String(project?.url || "").trim().slice(0, 2048);
    if (!title) return [];
    if (url) { try { if (new URL(url).protocol !== "https:") return []; } catch { return []; } }
    const sourceProject = project?.source === "completed-learning" && /^[a-z0-9_-]{1,160}$/.test(project.contentId || "") && /^[a-z0-9_-]{1,160}$/.test(project.projectId || "")
      ? account.contentProgress?.[project.contentId]?.projects?.[project.projectId] : null;
    const source = sourceProject?.completed === true ? "completed-learning" : "learner-link";
    const skills = [...new Set((source === "completed-learning" ? sourceProject.skills || [] : Array.isArray(project?.skills) ? project.skills : []).map(value => String(value).trim().slice(0, 60)).filter(Boolean))].slice(0, 12);
    const reviewRecord = source === "completed-learning" ? account.projectReviews?.[project.contentId]?.[project.projectId] : null;
    const savedReview = reviewRecord?.teacherReview || (reviewRecord?.rubric ? reviewRecord : null);
    const peerCount = Object.keys(reviewRecord?.peerReviews || {}).length;
    const review = savedReview || peerCount ? { teacherReviewed: !!savedReview, total: savedReview ? Object.values(savedReview.rubric || {}).reduce((sum, score) => sum + Math.min(4, Math.max(1, Number(score) || 0)), 0) : 0, reviewer: String(savedReview?.reviewer || "Teacher").slice(0, 48), at: Number(savedReview?.at) || 0, peerCount } : null;
    return [{ title: source === "completed-learning" ? String(sourceProject.title || title).slice(0, 100) : title, url, skills, source, ...(source === "completed-learning" ? { review } : {}) }];
  });
  const assessments = Object.values(account.assessmentResults || {}).filter(result => result.passed).map(result => ({ title: result.title, score: result.score, at: result.at }));
  const skills = [...new Set([...projects.flatMap(project => project.skills), ...assessments.map(result => result.title).filter(Boolean)])].slice(0, 40);
  const record = { name, bio, projects, skills, assessments, verifiedXp: account.verifiedProgress?.xp || 0, certificates: Object.values(account.issuedCertificates || {}).map(c => ({ id: c.id, title: c.title, completed: c.completed })), published: true, updatedAt: Date.now() };
  await db.ref().update({ ["publicPortfolios/" + id]: record, ["users/" + uid + "/portfolio"]: { id, ...record } });
  return { id, ...record, published: true };
});
