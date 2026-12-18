// Run learner code safely, in the learner's own browser. Nothing is sent to a server.
//
//   import { runCode } from "../core/sandbox.js";
//   const result = await runCode({ lang: "python", code, tests, demo, vars, stdin, mode: "run" | "test" });
//   // → { stdout, error: { type, message, line, trace } | null, tests: [{ name, pass, expected, got, error }], ms, timedOut }
//
// How it stays safe: the code runs in a Web Worker inside <iframe sandbox="allow-scripts">
// (assets/sandbox/runner.html). The frame has an opaque origin, so the code can't read this
// site's storage, cookies or sign-in tokens, and can't touch the page. If a run takes too long
// (say, an endless loop) the whole frame is thrown away and a fresh one is made next time.
const RUNNER_URL = new URL("../../sandbox/runner.html", import.meta.url).href;
const RUNNER_SCRIPT = new URL("../../sandbox/runner.js", import.meta.url).href;
const LOAD_TIMEOUT_MS = 90_000; // first Python run downloads the interpreter
const RUN_TIMEOUT_MS = 6_000;

let frame = null, frameReady = null, seq = 0;
let queue = Promise.resolve();
const jobs = new Map();

async function makeFrame() {
  // A sandboxed navigation has an opaque origin, so its script request may
  // bypass the site's service worker. Load the trusted cached runner from
  // the parent while offline, then execute it only inside the opaque iframe.
  let offlineScript;
  if (!navigator.onLine) {
    const response = await fetch(RUNNER_SCRIPT);
    if (!response.ok) throw new Error("The offline code runner is not saved yet.");
    offlineScript = await response.text();
  }
  const f = document.createElement("iframe");
  f.setAttribute("sandbox", "allow-scripts");
  f.setAttribute("aria-hidden", "true");
  f.tabIndex = -1;
  f.title = "Code runner";
  f.style.cssText = "position:absolute;width:0;height:0;border:0;visibility:hidden";
  frameReady = new Promise((resolve, reject) => {
    const onReady = e => {
      if (e.source !== f.contentWindow || e.data?.type !== "ready") return;
      window.removeEventListener("message", onReady);
      resolve();
    };
    window.addEventListener("message", onReady);
    setTimeout(() => reject(new Error("The code runner didn’t start.")), 20_000);
  });
  if (offlineScript) f.srcdoc = '<!doctype html><meta charset="utf-8"><script>' + offlineScript.replace(/<\/script/gi, "<\\/script") + '</script>';
  else f.src = RUNNER_URL;
  document.body.append(f);
  frame = f;
}

function dropFrame() {
  frame?.remove();
  frame = null;
  frameReady = null;
}

window.addEventListener("message", e => {
  if (!frame || e.source !== frame.contentWindow) return;
  const msg = e.data;
  const job = msg && jobs.get(msg.id);
  if (!job) return;
  if (msg.type === "status") job.onStatus?.(msg.text);
  else if (msg.type === "started") job.started();
  else if (msg.type === "result") job.finish(msg);
});

function runOnce(spec, { timeout = RUN_TIMEOUT_MS, onStatus } = {}) {
  return new Promise(async resolve => {
    try { if (!frame) await makeFrame(); await frameReady; } catch (err) {
      dropFrame();
      return resolve({ stdout: "", tests: [], error: { type: "LoadError", message: err.message } });
    }
    const id = ++seq;
    let timer = null;
    const finish = msg => {
      clearTimeout(timer);
      jobs.delete(id);
      resolve({
        stdout: String(msg.stdout ?? ""),
        error: msg.error || null,
        tests: Array.isArray(msg.tests) ? msg.tests : [],
        ms: msg.ms ?? null,
        timedOut: !!msg.timedOut
      });
    };
    const kill = (message, type) => {
      dropFrame();
      finish({ timedOut: type === "TimeoutError", error: { type, message, line: null } });
    };
    jobs.set(id, {
      onStatus,
      started() {
        clearTimeout(timer);
        timer = setTimeout(() => kill(`Your code ran for more than ${Math.round(timeout / 1000)} seconds, so it was stopped. Look for a loop that never ends.`, "TimeoutError"), timeout);
      },
      finish
    });
    timer = setTimeout(() => kill("The code runner took too long to start. Check your connection and try again.", "LoadError"), LOAD_TIMEOUT_MS);
    frame.contentWindow.postMessage({
      id,
      lang: spec.lang,
      code: String(spec.code ?? ""),
      demo: spec.demo || "",
      vars: spec.vars || null,
      stdin: spec.stdin || null,
      tests: spec.tests || [],
      mode: spec.mode === "test" ? "test" : "run"
    }, "*");
  });
}

// Runs one job at a time, in order.
export function runCode(spec, options) {
  const next = queue.then(() => runOnce(spec, options));
  queue = next.catch(() => {});
  return next;
}

// Start the runner (and download Python) in the background, so the first real run is quick.
export function warmUp(lang = "python", onStatus) {
  return runCode({ lang, code: "", mode: "run" }, { onStatus });
}
