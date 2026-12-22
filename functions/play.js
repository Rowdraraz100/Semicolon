import { createHash, randomInt, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { getDatabase } from "firebase-admin/database";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { dayIn } from "./dates.js";
import { checkGameAnswer, normalizeGameQuestion, gameExamQuestions } from "./game-rules.js";

const { games, items: shop } = JSON.parse(readFileSync(new URL("./play-catalog.json", import.meta.url), "utf8"));
const REGION = "us-central1";
const db = () => getDatabase();
const read = path => db().ref(path).get().then(s => s.val());
const shuffle = values => {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) { const j = randomInt(i + 1); [result[i], result[j]] = [result[j], result[i]]; }
  return result;
};
async function learner(request) {
  const uid = request.auth?.uid;
  if (!uid || request.auth.token.firebase?.sign_in_provider === "anonymous") throw new HttpsError("unauthenticated", "Sign in to save your adventure.");
  if (await read("users/" + uid + "/role") !== "user") throw new HttpsError("permission-denied", "Learner access required.");
  return uid;
}
const empty = () => ({ coins: 0, wardrobe: { palettes: { sunshine: true }, accessories: { none: true }, palette: "sunshine", accessory: "none" }, games: {}, daily: {}, adaptive: {} });
function progressState(old) {
  const seed = empty();
  return { ...seed, ...old, wardrobe: { ...seed.wardrobe, ...old?.wardrobe }, daily: { ...old?.daily }, games: { ...old?.games }, adaptive: { ...old?.adaptive } };
}
const today = p => p.daily[dayIn()] ||= { games: {}, quests: {}, arena: {}, adaptive: false };
async function changeProgress(uid, change) {
  const result = await db().ref("users/" + uid + "/playProgress").transaction(old => {
    const state = progressState(old);
    // Keep recent quest days only; lifetime rewards and unlocks stay stored.
    const days = Object.keys(state.daily).sort();
    for (const day of days.slice(0, Math.max(0, days.length - 31))) delete state.daily[day];
    return change(state) ? state : undefined;
  });
  if (!result.committed) throw new HttpsError("failed-precondition", "This reward is not available yet.");
  return result.snapshot.val();
}
export const submitPlayGame = onCall({ region: REGION }, async request => {
  const uid = await learner(request), { gameId, answers } = request.data || {};
  const game = games.find(item => item.id === gameId);
  if (!game || !Array.isArray(answers) || answers.length !== game.questions.length || JSON.stringify(answers).length > 24000) throw new HttpsError("invalid-argument", "Invalid game attempt.");
  const right = game.questions.filter((question, index) => checkGameAnswer(question, answers[index])).length;
  const score = Math.round(right / game.questions.length * 100), passed = score >= 70;
  const result = await changeProgress(uid, p => {
    const day = today(p), previous = p.games[game.id] || {};
    p.games[game.id] = { best: Math.max(previous.best || 0, score), last: score, attempts: Math.min(10000, (previous.attempts || 0) + 1), at: Date.now() };
    if (passed && !day.games?.[game.id]) {
      day.games ||= {}; day.games[game.id] = true;
      p.coins += 8;
    }
    return true;
  });
  return { score, right, total: game.questions.length, passed, coins: result.coins, progress: result };
});
export const claimPlayQuest = onCall({ region: REGION }, async request => {
  const uid = await learner(request), id = request.data?.quest;
  const verified = await read("users/" + uid + "/verifiedProgress/days/" + dayIn());
  const rewards = { first: 10, explorer: 20, lesson: 20, arena: 15, adaptive: 15 };
  if (!Object.hasOwn(rewards, id)) throw new HttpsError("invalid-argument", "Unknown daily quest.");
  const result = await changeProgress(uid, p => {
    const day = today(p), count = Object.keys(day.games || {}).length;
    const ready = { first: count >= 1, explorer: count >= 2, lesson: (verified || 0) >= 20, arena: Object.keys(day.arena || {}).length > 0, adaptive: day.adaptive === true };
    if (!ready[id] || day.quests?.[id]) return false;
    day.quests ||= {}; day.quests[id] = true; p.coins += rewards[id]; return true;
  });
  return { progress: result };
});
export const equipBitItem = onCall({ region: REGION }, async request => {
  const uid = await learner(request), { category, itemId } = request.data || {};
  if (!["palettes", "accessories"].includes(category)) throw new HttpsError("invalid-argument", "Unknown wardrobe category.");
  const item = shop[category].find(product => product.id === itemId);
  if (!item) throw new HttpsError("invalid-argument", "Unknown wardrobe item.");
  const equipped = category === "palettes" ? "palette" : "accessory";
  const result = await changeProgress(uid, p => {
    const owned = p.wardrobe[category] ||= {};
    if (!owned[item.id]) {
      if (p.coins < item.price) return false;
      p.coins -= item.price; owned[item.id] = true;
    }
    p.wardrobe[equipped] = item.id; return true;
  });
  return { progress: result };
});

// A private room is mutated atomically; clients can only read its public state.
// Player identifiers exposed in a room are scoped aliases, never Firebase UIDs.
const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join("");
const alias = (uid, code) => "Bit " + createHash("sha256").update(code + ":" + uid).digest("hex").slice(0, 5).toUpperCase();
const playerID = (uid, code) => createHash("sha256").update("room:" + code + ":" + uid).digest("hex").slice(0, 16);
const ROUND_MS = 20000;
const roomPath = code => "playRooms/" + code;
const MC_POOL = games.flatMap(game => game.questions.flatMap(gameExamQuestions)).filter(q => q.t === "mc" && q.o.length >= 2);
function randomQuestions() {
  return shuffle(MC_POOL).slice(0, 5).map(q => {
    const order = shuffle(q.o.map((_, index) => index));
    return { prompt: q.q, options: order.map(i => q.o[i]), correct: order.indexOf(q.a) };
  });
}
function beginRound(room, index, now) {
  const q = room.questions[index], state = room.state;
  state.phase = "question"; state.index = index; state.endsAt = now + ROUND_MS;
  state.question = { prompt: q.prompt, options: q.options }; delete state.reveal;
  room.answers = {};
  for (const player of Object.values(state.players)) { player.answered = false; delete player.lastCorrect; }
}
function revealRound(room) {
  const state = room.state, q = room.questions[state.index];
  state.phase = "reveal"; state.reveal = { correct: q.correct };
  for (const [id, player] of Object.entries(state.players)) {
    const answer = room.answers?.[id];
    const right = answer === q.correct;
    player.lastCorrect = right; player.score = (player.score || 0) + (right ? 100 : 0);
  }
}
async function usage(uid, key, cap) {
  const result = await db().ref("playUsage/" + uid + "/" + dayIn() + "/" + key).transaction(value => (value || 0) < cap ? (value || 0) + 1 : undefined);
  if (!result.committed) throw new HttpsError("resource-exhausted", "Daily limit reached.");
}
export const quizRoomAction = onCall({ region: REGION, maxInstances: 20 }, async request => {
  const uid = await learner(request), { action, choice, questionIndex } = request.data || {};
  let code = String(request.data?.code || "").toUpperCase();
  if (action === "create") {
    await usage(uid, "create", 15);
    for (let i = 0; i < 5; i++) {
      code = newCode(); const id = playerID(uid, code), now = Date.now();
      const room = { expiresAt: now + 2 * 60 * 60 * 1000, members: { [uid]: id }, questions: randomQuestions(), answers: {},
        state: { code, phase: "waiting", host: id, index: -1, total: 5, players: { [id]: { name: alias(uid, code), score: 0, answered: false, played: 0 } } } };
      const created = await db().ref(roomPath(code)).transaction(old => old ? undefined : room);
      if (created.committed) return { code, playerId: id };
    }
    throw new HttpsError("unavailable", "Could not create a room. Try again.");
  }
  if (!/^[A-Z2-9]{6}$/.test(code) || !["join", "start", "answer", "reveal", "next", "leave"].includes(action)) throw new HttpsError("invalid-argument", "Enter a valid room code.");
  if (action === "join") await usage(uid, "join", 100);
  const now = Date.now(), id = playerID(uid, code);
  let reason = "This room is unavailable.";
  const result = await db().ref(roomPath(code)).transaction(room => {
    if (!room || room.expiresAt < now) return undefined;
    const state = room.state, players = state.players || {};
    if (action === "join") {
      if (room.members?.[uid]) return room;
      if (state.phase !== "waiting" || Object.keys(players).length >= 8) { reason = "This quiz has started or is full."; return undefined; }
      room.members[uid] = id;
      players[id] = { name: alias(uid, code), score: 0, answered: false, played: 0 };
      return room;
    }
    if (room.members?.[uid] !== id || !players[id]) { reason = "Join this room first."; return undefined; }
    const host = state.host === id;
    if (action === "leave") {
      delete room.members[uid]; delete players[id]; if (room.answers) delete room.answers[id];
      const remaining = Object.keys(players);
      if (!remaining.length) return null;
      if (host) state.host = remaining[0];
      if (state.phase === "question" && remaining.every(p => players[p].answered)) revealRound(room);
      return room;
    }
    if (action === "start" && host && state.phase === "waiting") {
      if (Object.keys(players).length < 2) { reason = "At least two players must join."; return undefined; }
      beginRound(room, 0, now); return room;
    }
    if (action === "answer" && state.phase === "question" && state.index === questionIndex) {
      if (now >= state.endsAt) { revealRound(room); return room; }
      if (players[id].answered) return room;
      if (!Number.isInteger(choice) || choice < 0 || choice >= state.question.options.length) { reason = "Choose a valid answer."; return undefined; }
      room.answers ||= {}; room.answers[id] = choice; players[id].answered = true; players[id].played = (players[id].played || 0) + 1;
      if (Object.values(players).every(player => player.answered)) revealRound(room);
      return room;
    }
    if (action === "reveal" && state.phase === "question" && now >= state.endsAt) { revealRound(room); return room; }
    if (action === "next" && host && state.phase === "finished") return room;
    if (action === "next" && host && state.phase === "reveal" && state.index === questionIndex) {
      if (state.index + 1 >= state.total) state.phase = "finished";
      else beginRound(room, state.index + 1, now);
      return room;
    }
    reason = "This action is not available right now."; return undefined;
  });
  if (!result.committed) throw new HttpsError("failed-precondition", reason);
  const room = result.snapshot.val();
  if (room?.state.phase === "finished") await Promise.all(Object.entries(room.members).filter(([, member]) => (room.state.players[member]?.played || 0) > 0).map(([account]) => changeProgress(account, p => {
    const day = today(p); day.arena ||= {};
    if (!day.arena[code]) { const first = !Object.keys(day.arena).length; day.arena[code] = true; if (first) p.coins += 8; }
    return true;
  })));
  return { code, playerId: id };
});
export const prunePlayRooms = onSchedule({ region: REGION, schedule: "every day 04:00", timeZone: "Asia/Dhaka" }, async () => {
  const expired = await db().ref("playRooms").orderByChild("expiresAt").endAt(Date.now()).limitToFirst(100).get();
  const updates = {}; expired.forEach(room => { updates[room.key] = null; });
  if (Object.keys(updates).length) await db().ref("playRooms").update(updates);
});

// AI-generated questions remain private until submitted; difficulty is adapted
// from previous server-scored attempts. Curated practice is the fallback.
const topics = ["Technology", "Math", "Science", "Basic skills", "Soft skills"];
export async function beginAdaptivePractice(request, generate) {
  const uid = await learner(request), topic = request.data?.topic;
  if (!topics.includes(topic)) throw new HttpsError("invalid-argument", "Choose a learning topic.");
  await usage(uid, "adaptive", 10);
  const previous = await read("users/" + uid + "/playProgress/adaptive/" + topic.replaceAll(" ", "-").toLowerCase()) || {};
  const difficulty = previous.highStreak >= 2 ? "hard" : previous.last >= 85 ? previous.difficulty === "easy" || !previous.difficulty ? "medium" : "hard" : previous.last < 60 ? "easy" : previous.difficulty || "easy";
  let questions, source = "ai";
  try { questions = (await generate(topic, difficulty)).map(normalizeGameQuestion).filter(q => q?.kind === "mc").slice(0, 5); } catch {}
  if (!questions || questions.length < 3) {
    source = "curated";
    const pool = games.filter(game => game.topic === topic).flatMap(game => game.questions.flatMap(gameExamQuestions)).filter(q => q.t === "mc");
    const byPrompt = new Map([...shuffle(pool), ...shuffle(MC_POOL)].map(q => [q.q, q]));
    questions = [...byPrompt.values()].slice(0, 5).map(q => ({ kind: "mc", prompt: q.q, options: q.o, correct: q.a }));
  }
  questions = questions.map(q => {
    const order = shuffle(q.options.map((_, i) => i));
    return { ...q, options: order.map(i => q.options[i]), correct: order.indexOf(q.correct) };
  });
  const attemptId = randomUUID(), expiresAt = Date.now() + 15 * 60 * 1000;
  await db().ref("playAdaptiveSessions/" + uid).set({ attemptId, topic, difficulty, questions, expiresAt });
  return { attemptId, topic, difficulty, source, questions: questions.map(q => ({ kind: "mc", prompt: q.prompt, options: q.options })) };
}
export const submitAdaptivePractice = onCall({ region: REGION }, async request => {
  const uid = await learner(request), { attemptId, answers } = request.data || {};
  if (typeof attemptId !== "string" || !Array.isArray(answers) || answers.length > 5) throw new HttpsError("invalid-argument", "Invalid practice attempt.");
  const now = Date.now(), ref = db().ref("playAdaptiveSessions/" + uid);
  const result = await ref.transaction(session => {
    if (session?.attemptId !== attemptId) return undefined;
    if (session.result) return session;
    if (session.expiresAt < now || answers.length !== session.questions.length) return undefined;
    const right = session.questions.filter((q, i) => checkGameAnswer(q, answers[i])).length;
    return { ...session, result: { right, total: session.questions.length, score: Math.round(right / session.questions.length * 100), at: now } };
  });
  if (!result.committed) throw new HttpsError("failed-precondition", "Start a new adaptive practice session.");
  const session = result.snapshot.val(), grade = session.result, key = session.topic.replaceAll(" ", "-").toLowerCase();
  const progress = await changeProgress(uid, p => {
    if (p.adaptive[key]?.attemptId === attemptId) return true;
    const highStreak = grade.score >= 85 ? Math.min(9, (p.adaptive[key]?.highStreak || 0) + 1) : 0;
    p.adaptive[key] = { attemptId, difficulty: session.difficulty, last: grade.score, best: Math.max(p.adaptive[key]?.best || 0, grade.score), highStreak, mastered: highStreak >= 2, at: grade.at };
    const day = today(p); if (grade.score >= 70 && !day.adaptive) { day.adaptive = true; p.coins += 8; }
    return true;
  });
  return { ...grade, topic: session.topic, difficulty: session.difficulty, progress };
});
