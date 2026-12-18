// Translate authored learning copy only, never learner notes, code, form values,
// assessment answers or user identity. Existing hand-translated strings win.
import { currentAccess } from "./access.js";
import { learningCall } from "./learning-api.js";
const SKIP = "pre,code,textarea,input,script,style,svg,.chips,.slot,.study-pieces,.content-project-status,.quiz-feedback,.bit-msg,[data-no-i18n]";
const cacheKey = "semicolon-bn-learning-cache-v1";
function readCache() { try { return JSON.parse(localStorage.getItem(cacheKey)) || {}; } catch { return {}; } }
let memory = readCache();
const pending = new Map();
async function translate(parts) {
  const key = JSON.stringify(parts);
  if (pending.has(key)) return pending.get(key);
  const task = learningCall("translateLearning", { parts }).then(result => result.parts).finally(() => pending.delete(key));
  pending.set(key, task); return task;
}
export async function translateLearningNodes(root) {
  if (!root || document.documentElement.lang !== "bn" || currentAccess().status !== "user") return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), entries = [];
  let node;
  while ((node = walker.nextNode())) {
    const value = node.nodeValue.trim();
    if (!node.parentElement || node.parentElement.closest(SKIP) || value.length < 3 || value.length > 3000 || !/[a-zA-Z]{2}/.test(value) || /[\u0980-\u09ff]/.test(value)) continue;
    const cached = memory[value];
    if (typeof cached === "string") node.nodeValue = node.nodeValue.replace(value, cached);
    else entries.push({ node, value });
  }
  if (!navigator.onLine || !entries.length) return;
  const unique = [...new Set(entries.map(entry => entry.value))];
  for (let start = 0; start < unique.length;) {
    const group = []; let length = 0;
    while (start < unique.length && group.length < 20 && length + unique[start].length < 9500) {
      group.push(unique[start]); length += unique[start++].length;
    }
    if (!group.length) break;
    try {
      const result = await translate(group);
      group.forEach((value, i) => { if (typeof result?.[i] === "string") memory[value] = result[i]; });
      // Bound device storage while still supporting previously opened offline lessons.
      memory = Object.fromEntries(Object.entries(memory).slice(-1500));
      try { localStorage.setItem(cacheKey, JSON.stringify(memory)); } catch {}
      for (const { node, value } of entries) if (node.isConnected && node.nodeValue.trim() === value && typeof memory[value] === "string") node.nodeValue = node.nodeValue.replace(value, memory[value]);
    } catch { break; /* Keep original content readable when translation is unavailable. */ }
  }
}
