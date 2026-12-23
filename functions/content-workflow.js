import { getDatabase } from "firebase-admin/database";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { normalizeGameQuestion } from "./game-rules.js";

const REGION = "us-central1";
const editors = new Set(["admin", "instructor", "editor"]);
const reviewers = new Set(["admin", "instructor"]);
const keyOk = value => typeof value === "string" && /^[a-z0-9-]{1,80}$/.test(value);
const parseRecord = value => {
  try { return value?.payload ? JSON.parse(value.payload) : null; } catch { return null; }
};
function qualityCheck(item) {
  const errors = [], warnings = [], modules = (Array.isArray(item?.nodes) ? item.nodes : []).filter(module => module && module.status !== "unpublished");
  if (!String(item?.title || "").trim() || !String(item?.description || "").trim()) errors.push("Add a title and description.");
  if (!modules.length) errors.push("Add at least one published module.");
  let lessons = 0;
  for (const module of modules) for (const lesson of (Array.isArray(module.lessons) ? module.lessons : []).filter(value => value && value.status !== "unpublished")) {
    lessons++;
    const blocks = Array.isArray(lesson.blocks) ? lesson.blocks : [];
    if (!String(lesson.title || "").trim()) errors.push("A published lesson is missing its title.");
    const quizzes = Array.isArray(lesson.quizzes) ? lesson.quizzes.filter(Boolean) : [];
    if (!blocks.length && !lesson.practice && !quizzes.length) errors.push(`“${lesson.title || "Untitled lesson"}” has no lesson content.`);
    for (const quiz of [...quizzes, ...blocks.filter(block => block?.type === "quiz")]) {
      const options = Array.isArray(quiz.options) ? quiz.options : Array.isArray(quiz.items) ? quiz.items : [], correct = Number(quiz.correct);
      const hasCorrect = quiz.correct !== null && quiz.correct !== "" && Number.isInteger(correct);
      if (!String(quiz.question || quiz.text || "").trim() || options.length < 2 || !hasCorrect || correct < 0 || correct >= options.length || options.some(option => !String(option || "").trim())) {
        errors.push(`“${lesson.title || "Untitled lesson"}” has a quiz with a missing question, choices, or valid answer.`);
      }
    }
    for (const block of blocks.filter(value => value?.type === "game")) if (!normalizeGameQuestion(block.game)) errors.push(`Finish the interactive game in “${lesson.title || "Untitled lesson"}”.`);
  }
  if (!lessons) errors.push("Add at least one published lesson.");
  if (item?.translationReview?.bnReviewed !== true) warnings.push("Bangla translation has not been marked as reviewed.");
  return { errors: [...new Set(errors)], warnings };
}
const toMeta = item => ({
  id: item.id, title: item.title, type: item.type, author: item.author, description: item.description,
  status: item.status, category: item.category, difficulty: item.difficulty, updatedAt: item.updatedAt || Date.now(),
  outline: (item.nodes || []).flatMap(module => [module.title, ...(module.lessons || []).map(lesson => lesson.title)]).join(" ").slice(0, 90000),
  moduleCount: (item.nodes || []).length,
  lessonCount: (item.nodes || []).reduce((sum, module) => sum + (module.lessons || []).length, 0)
});
const bumpIndex = async (path, index) => {
  const result = await path.transaction(current => ({ ...index, revision: (current?.revision || 0) + 1 }), { applyLocally: false });
  return result.snapshot.val();
};
const authRole = async request => {
  const uid = request.auth?.uid;
  if (!uid || request.auth.token.firebase?.sign_in_provider === "anonymous") throw new HttpsError("unauthenticated", "Sign in with a staff account first.");
  const role = (await getDatabase().ref("users/" + uid + "/role").get()).val();
  if (!editors.has(role)) throw new HttpsError("permission-denied", "Content editing access is required.");
  return { uid, role };
};

export const contentWorkflow = onCall({ region: REGION, timeoutSeconds: 30, maxInstances: 20 }, async request => {
  const { uid, role } = await authRole(request), data = request.data || {};
  const db = getDatabase(), base = "siteContent/";
  if (data.action === "list") {
    const [publicSnapshot, draftSnapshot] = await Promise.all([
      db.ref(base + "learningContentIndex").get(), db.ref("learningContentDraftIndex").get()
    ]);
    const published = publicSnapshot.val() || {}, drafts = draftSnapshot.val() || {}, records = {};
    for (const id of new Set([...Object.keys(published), ...Object.keys(drafts)])) {
      const live = published[id] || {}, draft = drafts[id];
      records[id] = draft ? { ...live, ...draft, draftMeta: draft.meta, meta: live.meta || draft.meta, contentRevision: live.contentRevision || 0 } : live;
    }
    return { records };
  }
  const id = data.id;
  if (!keyOk(id)) throw new HttpsError("invalid-argument", "Invalid learning content id.");
  const livePath = base + "learningContents/" + id;
  const draftPath = "learningContentDrafts/" + id, draftIndexPath = "learningContentDraftIndex/" + id;
  const indexPath = base + "learningContentIndex/" + id;
  const reviewPath = "learningContentReviews/" + id;
  const [liveSnapshot, draftSnapshot, indexSnapshot, reviewSnapshot, draftIndexSnapshot] = await Promise.all([
    db.ref(livePath).get(), db.ref(draftPath).get(), db.ref(indexPath).get(), db.ref(reviewPath).get(), db.ref(draftIndexPath).get()
  ]);
  const live = liveSnapshot.val(), draft = draftSnapshot.val(), currentIndex = indexSnapshot.val() || {}, review = reviewSnapshot.val(), draftIndex = draftIndexSnapshot.val() || {};
  const liveItem = parseRecord(live), draftItem = parseRecord(draft);
  const adminIndex = privateIndex => privateIndex ? { ...currentIndex, ...privateIndex, meta: currentIndex.meta || privateIndex.meta, draftMeta: privateIndex.meta, contentRevision: currentIndex.contentRevision || 0 } : currentIndex;

  if (data.action === "get") {
    const source = draftItem ? "draft" : liveItem ? "published" : null;
    if (!source) throw new HttpsError("not-found", "Learning content was not found.");
    return { body: source === "draft" ? draft : live, source, review: review || null, index: adminIndex(draftIndex) };
  }

  if (data.action === "save") {
    if (typeof data.payload !== "string" || data.payload.length < 2 || data.payload.length > 10000000) throw new HttpsError("invalid-argument", "Invalid content draft size.");
    const item = (() => { try { return JSON.parse(data.payload); } catch { return null; } })();
    if (!item || item.id !== id || typeof item.title !== "string" || !item.title.trim()) throw new HttpsError("invalid-argument", "Content needs a matching id and title.");
    item.status = "draft";
    const payload = JSON.stringify(item), expected = Number(data.expectedRevision) || 0;
    if (!Number.isSafeInteger(expected) || expected < 0) throw new HttpsError("invalid-argument", "Invalid draft revision.");
    const transaction = await db.ref(draftPath).transaction(current => {
      if (current?.lockedBy || (current?.revision || 0) !== expected) return;
      const history = [...(Array.isArray(current?.history) ? current.history : []),
        ...(!current && live?.payload ? [{ id: "published-" + (live.revision || 1), source: "published", revision: live.revision || 1, payload: live.payload, savedAt: live.savedAt || Date.now() }] : []),
        ...(current?.payload ? [{ id: "draft-" + (current.revision || expected), source: "draft", revision: current.revision || expected, payload: current.payload, savedAt: current.savedAt || Date.now() }] : [])].slice(-5);
      return { payload, revision: expected + 1, history, savedAt: Date.now() };
    }, { applyLocally: false });
    if (!transaction.committed) throw new HttpsError("aborted", "This draft changed elsewhere. Reload the latest version before saving.");
    const savedReview = review ? { ...review, status: "draft", stale: review.status === "pending" || review.stale === true, updatedAt: Date.now() } : null;
    if (savedReview) await db.ref(reviewPath).set(savedReview);
    const index = {
      ...draftIndex, meta: JSON.stringify(toMeta(item)), draftRevision: expected + 1, reviewStatus: "draft",
      contentRevision: live?.revision || 0
    };
    return { body: transaction.snapshot.val(), source: "draft", review: savedReview, index: adminIndex(await bumpIndex(db.ref(draftIndexPath), index)) };
  }

  if (data.action === "submit") {
    const revision = Number(data.revision);
    if (!draft || !Number.isSafeInteger(revision) || revision !== draft.revision) throw new HttpsError("failed-precondition", "Save the latest draft before requesting review.");
    if (review?.status === "pending") throw new HttpsError("failed-precondition", "This draft is already waiting for review.");
    const item = draftItem;
    const audit = qualityCheck(item);
    if (audit.errors.length) throw new HttpsError("failed-precondition", "Fix these content issues before review: " + audit.errors.slice(0, 8).join(" "));
    const lock = await db.ref(draftPath).transaction(current => current?.revision === revision && !current.lockedBy ? { ...current, lockedBy: uid } : undefined, { applyLocally: false });
    if (!lock.committed) throw new HttpsError("aborted", "This draft is being edited or reviewed. Refresh and try again.");
    const unlockedDraft = { ...lock.snapshot.val() }; delete unlockedDraft.lockedBy;
    const record = { status: "pending", revision, submittedBy: uid, submittedAt: Date.now(), reviewer: null, reviewedAt: null, note: "", warnings: audit.warnings };
    const index = { ...draftIndex, meta: JSON.stringify(toMeta(item)), reviewStatus: "pending", draftRevision: revision, contentRevision: live?.revision || 0, revision: (draftIndex.revision || 0) + 1 };
    try { await db.ref().update({ [draftPath]: unlockedDraft, [reviewPath]: record, [draftIndexPath]: index }); }
    catch (error) {
      await db.ref(draftPath).transaction(current => current?.lockedBy === uid ? unlockedDraft : undefined, { applyLocally: false }).catch(() => {});
      throw error;
    }
    return { review: record, index: adminIndex(index) };
  }

  if (data.action === "review") {
    if (!reviewers.has(role)) throw new HttpsError("permission-denied", "Only an instructor or admin can review content.");
    if (review?.status !== "pending" || review.submittedBy === uid) throw new HttpsError("failed-precondition", "A different reviewer must review a pending draft.");
    if (!draft || draft.revision !== review.revision) throw new HttpsError("aborted", "The submitted draft changed. Submit its latest revision again.");
    const decision = data.decision;
    const note = typeof data.note === "string" ? data.note.trim().slice(0, 2000) : "";
    if (!['approved', 'changes_requested'].includes(decision)) throw new HttpsError("invalid-argument", "Choose approval or request changes.");
    if (decision === "changes_requested" && !note) throw new HttpsError("invalid-argument", "Add a short note explaining the requested changes.");
    const lock = await db.ref(draftPath).transaction(current => current?.revision === review.revision && !current.lockedBy ? { ...current, lockedBy: uid } : undefined, { applyLocally: false });
    if (!lock.committed) throw new HttpsError("aborted", "This draft is being edited or reviewed. Refresh and try again.");
    const lockedDraft = lock.snapshot.val();
    const unlockedDraft = { ...lockedDraft }; delete unlockedDraft.lockedBy;
    if (decision === "changes_requested") {
      const nextReview = { ...review, status: decision, reviewer: uid, reviewedAt: Date.now(), note };
      const nextIndex = { ...draftIndex, meta: JSON.stringify(toMeta(draftItem)), reviewStatus: decision, revision: (draftIndex.revision || 0) + 1 };
      try { await db.ref().update({ [draftPath]: unlockedDraft, [reviewPath]: nextReview, [draftIndexPath]: nextIndex }); }
      catch (error) {
        await db.ref(draftPath).transaction(current => current?.lockedBy === uid ? unlockedDraft : undefined, { applyLocally: false }).catch(() => {});
        throw error;
      }
      return { review: nextReview, index: adminIndex(nextIndex) };
    }
    const item = { ...parseRecord(lockedDraft), status: "published", updatedAt: Date.now() };
    const nextRevision = (live?.revision || 0) + 1;
    let history = Array.isArray(lockedDraft.history) ? lockedDraft.history.slice(-5) : [];
    if (live?.payload && !history.some(entry => entry.payload === live.payload)) {
      history = [...history, { id: "published-" + (live.revision || 1), source: "published", revision: live.revision || 1, payload: live.payload, savedAt: live.savedAt || Date.now() }].slice(-5);
    }
    const nextReview = { ...review, status: "approved", reviewer: uid, reviewedAt: Date.now(), note };
    const finalIndex = { meta: JSON.stringify(toMeta(item)), contentRevision: nextRevision };
    const nextIndex = { ...finalIndex, revision: (currentIndex.revision || 0) + 1 };
    try {
      await db.ref().update({
        [livePath]: { payload: JSON.stringify(item), revision: nextRevision, history, savedAt: Date.now() },
        [draftPath]: null,
        [draftIndexPath]: null,
        [reviewPath]: nextReview,
        [indexPath]: nextIndex
      });
    } catch (error) {
      await db.ref(draftPath).transaction(current => {
        if (current?.lockedBy !== uid) return;
        const unlocked = { ...current }; delete unlocked.lockedBy; return unlocked;
      }, { applyLocally: false }).catch(() => {});
      throw error;
    }
    return { review: nextReview, index: nextIndex, body: { payload: JSON.stringify(item), revision: nextRevision, history, savedAt: Date.now() }, source: "published" };
  }

  if (data.action === "unpublish") {
    if (role !== "admin") throw new HttpsError("permission-denied", "Only an admin can unpublish learning content.");
    if (!liveItem || draft) throw new HttpsError("failed-precondition", "Published content is missing or already has a review draft.");
    const item = { ...liveItem, status: "draft" }, record = {
      payload: JSON.stringify(item), revision: 1,
      history: [{ id: "published-" + (live.revision || 1), source: "published", revision: live.revision || 1, payload: live.payload, savedAt: live.savedAt || Date.now() }],
      savedAt: Date.now()
    };
    const index = { meta: JSON.stringify(toMeta(item)), contentRevision: 0, draftRevision: 1, reviewStatus: "draft", revision: (draftIndex.revision || 0) + 1 };
    await db.ref().update({ [livePath]: null, [indexPath]: null, [draftPath]: record, [draftIndexPath]: index, [reviewPath]: null });
    return { body: record, source: "draft", review: null, index: adminIndex(index) };
  }

  if (data.action === "delete") {
    await db.ref().update({ [livePath]: null, [draftPath]: null, [draftIndexPath]: null, [reviewPath]: null, [indexPath]: null });
    return { deleted: true };
  }
  throw new HttpsError("invalid-argument", "Unknown content workflow action.");
});
