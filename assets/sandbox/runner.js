// Code runner, inside a sandboxed iframe (see runner.html and assets/js/core/sandbox.js).
//
// Learner code runs in a Web Worker started from here, so:
//   - it never touches the Semicolon page (no DOM, no localStorage, no Firebase tokens: this
//     frame's origin is opaque),
//   - an endless loop only blocks the worker; the parent page removes the whole frame on timeout.
// Python runs on Pyodide (CPython compiled to WebAssembly), loaded from jsDelivr on first use.
// JavaScript runs on the browser's own engine, inside the worker.
//
// Messages from the parent: { id, lang: "python" | "javascript", code, vars, stdin, demo, tests, mode }
// Messages to the parent:   { id, type: "status", text } · { id, type: "started" } · { id, type: "result", ... }
(function () {
  "use strict";
  // Only work inside an opaque-origin sandbox, embedded in a page.
  if (self.origin !== "null" || window.parent === window) return;

  const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.29.5/full/";

  // ---- Python: a small harness that runs main.py, captures output and checks tests ----
  const PY_HARNESS = String.raw`
import sys, io, json, math, traceback, builtins, linecache

def _remember(name, src):
    linecache.cache[name] = (len(src), None, src.splitlines(True), name)

class _Capture(io.StringIO):
    LIMIT = 20000
    def write(self, s):
        if self.tell() > self.LIMIT:
            raise RuntimeError("Too much output (over 20,000 characters). Is something printing in an endless loop?")
        return super().write(s)

def _describe(e):
    tb = traceback.extract_tb(e.__traceback__)
    frames = [f for f in tb if f.filename in ("main.py", "demo.py", "test")]
    line = None
    for f in frames:
        if f.filename == "main.py":
            line = f.lineno
    if isinstance(e, SyntaxError) and e.filename == "main.py":
        line = e.lineno
        trace = "".join(traceback.format_exception_only(type(e), e)).rstrip()
    else:
        parts = ["Traceback (most recent call last):"] if frames else []
        for f in frames:
            parts.append('  File "%s", line %s, in %s' % (f.filename, f.lineno, f.name))
            if f.line:
                parts.append("    " + f.line.strip())
        parts.append("".join(traceback.format_exception_only(type(e), e)).rstrip())
        trace = "\n".join(parts)
    return {"type": type(e).__name__, "message": str(e), "line": line, "trace": trace}

def _is_num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool)

def _same(a, b):
    if _is_num(a) and _is_num(b):
        return math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-9)
    if type(a) is not type(b):
        return False
    if isinstance(a, (list, tuple)):
        return len(a) == len(b) and all(_same(x, y) for x, y in zip(a, b))
    if isinstance(a, dict):
        return a.keys() == b.keys() and all(_same(a[k], b[k]) for k in a)
    return a == b

def _short(v, limit=300):
    r = repr(v)
    return r if len(r) <= limit else r[:limit] + "…"

def __semicolon_run(job_json):
    job = json.loads(job_json)
    out = _Capture()
    stdin = [str(s) for s in (job.get("stdin") or [])]
    def _input(prompt=""):
        out.write(str(prompt))
        if not stdin:
            raise EOFError("input() was called, but this exercise has no more input to give")
        value = stdin.pop(0)
        out.write(value + "\n")
        return value
    testing = job.get("mode") == "test"
    ns = {"__name__": "__semicolon_test__" if testing else "__main__", "__builtins__": builtins}
    ns.update(job.get("vars") or {})
    old_out, old_err, old_input = sys.stdout, sys.stderr, builtins.input
    sys.stdout = sys.stderr = out
    builtins.input = _input
    error = None
    tests = []
    try:
        try:
            code = job.get("code") or ""
            _remember("main.py", code)
            exec(compile(code, "main.py", "exec"), ns)
            demo = job.get("demo")
            if demo and not testing:
                _remember("demo.py", demo)
                exec(compile(demo, "demo.py", "exec"), ns)
        except SystemExit:
            pass
        except BaseException as e:
            error = _describe(e)
        stdout = out.getvalue()
        for t in job.get("tests") or []:
            r = {"name": t.get("name", ""), "hidden": bool(t.get("hidden")), "pass": False}
            if error:
                r["error"] = "The program stopped with an error before this test could run."
                tests.append(r)
                continue
            out.seek(0); out.truncate(0)
            try:
                _remember("test", t["call"])
                got = eval(compile(t["call"], "test", "eval"), ns)
                printed = out.getvalue()
                if "raises" in t:
                    r["expected"] = t["raises"] + " to be raised"
                    r["got"] = "returned " + _short(got)
                elif "prints" in t:
                    r["expected"] = t["prints"]
                    r["got"] = printed
                    r["pass"] = printed.rstrip() == t["prints"].rstrip()
                else:
                    want = eval(t["expect"], {})
                    r["expected"] = _short(want)
                    r["got"] = _short(got)
                    r["pass"] = _same(got, want)
            except BaseException as e:
                if "raises" in t and type(e).__name__ == t["raises"]:
                    r["pass"] = True
                    r["expected"] = r["got"] = t["raises"]
                else:
                    d = _describe(e)
                    r["error"] = d["type"] + ": " + d["message"]
                    r["line"] = d["line"]
            tests.append(r)
    finally:
        sys.stdout, sys.stderr, builtins.input = old_out, old_err, old_input
    return json.dumps({"stdout": stdout, "error": error, "tests": tests})
`;

  function pythonWorker(cfg) {
    let py = null, booting = null;
    async function boot() {
      importScripts(cfg.base + "pyodide.js");
      py = await loadPyodide({ indexURL: cfg.base });
      py.runPython(cfg.harness);
    }
    self.onmessage = async e => {
      const job = e.data;
      try {
        if (!py) {
          postMessage({ id: job.id, type: "status", text: "Loading Python (first run only)…" });
          booting = booting || boot();
          await booting;
        }
      } catch (err) {
        booting = null;
        postMessage({ id: job.id, type: "result", error: { type: "LoadError", message: "Couldn’t load Python. Check your internet connection and try again." } });
        return;
      }
      postMessage({ id: job.id, type: "started" });
      const t0 = performance.now();
      try {
        const res = JSON.parse(py.globals.get("__semicolon_run")(JSON.stringify(job)));
        postMessage({ id: job.id, type: "result", ms: Math.round(performance.now() - t0), ...res });
      } catch (err) {
        postMessage({ id: job.id, type: "result", error: { type: "SandboxError", message: String(err && err.message || err) } });
      }
    };
  }

  // ---- JavaScript: run main.js with console.log captured; tests are expressions ----
  function javascriptWorker() {
    const show = (v, nested) => {
      if (typeof v === "string") return nested ? "'" + v + "'" : v;
      if (v === undefined) return "undefined";
      if (v === null) return "null";
      if (typeof v === "function") return "[Function: " + (v.name || "anonymous") + "]";
      if (Array.isArray(v)) return v.length ? "[ " + v.map(x => show(x, true)).join(", ") + " ]" : "[]";
      if (typeof v === "object") {
        const keys = Object.keys(v);
        return keys.length ? "{ " + keys.map(k => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : "'" + k + "'") + ": " + show(v[k], true)).join(", ") + " }" : "{}";
      }
      return String(v);
    };
    const same = (a, b) => {
      if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)) || (Number.isNaN(a) && Number.isNaN(b));
      if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
      if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) {
        const ka = Object.keys(a), kb = Object.keys(b);
        return ka.length === kb.length && ka.every(k => same(a[k], b[k]));
      }
      return Object.is(a, b);
    };
    const LIMIT = 20000;
    let out = "";
    const write = s => {
      if (out.length > LIMIT) throw new RangeError("Too much output (over 20,000 characters). Is something logging in an endless loop?");
      out += s + "\n";
    };
    const log = (...args) => write(args.map(a => show(a)).join(" "));
    self.console = { log, info: log, warn: log, error: log };

    const lineOf = stack => {
      const m = /main\.js[^:]*:(\d+):\d+/.exec(String(stack || "")) || /blob:[^\s)]*:(\d+):\d+/.exec(String(stack || ""));
      return m ? +m[1] : null;
    };
    const describe = (err, line) => ({
      type: err && err.name || "Error",
      message: err && err.message || String(err),
      line: line ?? lineOf(err && err.stack),
      trace: (err && err.name || "Error") + ": " + (err && err.message || String(err)) + ((line ?? lineOf(err && err.stack)) ? "\n    at main.js line " + (line ?? lineOf(err && err.stack)) : "")
    });

    self.onmessage = e => {
      const job = e.data;
      postMessage({ id: job.id, type: "started" });
      out = "";
      const t0 = performance.now();
      let error = null, evaluate = null;
      try {
        const url = URL.createObjectURL(new Blob([job.src], { type: "text/javascript" }));
        try { importScripts(url); } finally { URL.revokeObjectURL(url); }
        evaluate = self.__main();
      } catch (err) {
        error = describe(err);
        if (err instanceof SyntaxError) {
          error.message = error.message.replace(/^Failed to execute 'importScripts'[^:]*: /, "");
          error.line = null;
          error.trace = "SyntaxError: " + error.message;
        }
      }
      const stdout = out;
      const tests = (job.tests || []).map(t => {
        const r = { name: t.name || "", hidden: !!t.hidden, pass: false };
        if (error || !evaluate) { r.error = "The program stopped with an error before this test could run."; return r; }
        out = "";
        try {
          const got = evaluate(t.call);
          if ("raises" in t) { r.expected = t.raises + " to be thrown"; r.got = "returned " + show(got, true); }
          else if ("prints" in t) { r.expected = t.prints; r.got = out; r.pass = out.trimEnd() === t.prints.trimEnd(); }
          else {
            const want = (0, eval)("(" + t.expect + ")");
            r.expected = show(want, true); r.got = show(got, true); r.pass = same(got, want);
          }
        } catch (err) {
          if ("raises" in t && err && err.name === t.raises) { r.pass = true; r.expected = r.got = t.raises; }
          else { r.error = (err && err.name || "Error") + ": " + (err && err.message || err); r.line = lineOf(err && err.stack); }
        }
        return r;
      });
      postMessage({ id: job.id, type: "result", ms: Math.round(performance.now() - t0), stdout, error, tests });
    };
  }

  // Line 1 of the script holds the wrapper and injected values, so the learner's line numbers
  // match the script's own. Tests are evaluated in the program's scope through the returned function.
  function javascriptSource(job) {
    const vars = job.vars || {};
    const head = "self.__main = function (__expr) {" + Object.keys(vars)
      .filter(k => /^[A-Za-z_$][\w$]*$/.test(k))
      .map(k => "var " + k + " = " + JSON.stringify(vars[k]) + ";").join(" ");
    return head + (job.code || "") + "\n;" + (job.demo && job.mode !== "test" ? job.demo + "\n;" : "") +
      "return function (e) { return eval(e); };\n};\n//# sourceURL=main.js";
  }

  // A JavaScript syntax error doesn't say which line it is on. A throwaway worker that only
  // parses the same script does: its error event carries the line number. Nothing runs,
  // because a script that fails to parse never starts.
  function syntaxLine(src) {
    return new Promise(resolve => {
      const url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
      const w = new Worker(url);
      const done = line => { w.terminate(); URL.revokeObjectURL(url); resolve(line); };
      w.onerror = e => { e.preventDefault(); done(e.lineno || null); };
      setTimeout(() => done(null), 1500);
    });
  }

  // ---- Workers, started on first use and kept for the next run ----
  const workers = {};
  function worker(lang) {
    if (workers[lang]) return workers[lang];
    const body = lang === "python"
      ? "(" + pythonWorker + ")(" + JSON.stringify({ base: PYODIDE, harness: PY_HARNESS }) + ");"
      : "(" + javascriptWorker + ")();";
    const w = new Worker(URL.createObjectURL(new Blob([body], { type: "text/javascript" })));
    w.onmessage = async e => {
      const msg = e.data;
      if (lang === "javascript" && msg.type === "result" && msg.error && msg.error.type === "SyntaxError" && w.__src) {
        const line = await syntaxLine(w.__src);
        if (line) { msg.error.line = line; msg.error.trace = "SyntaxError: " + msg.error.message + "\n    at main.js line " + line; }
      }
      parent.postMessage(msg, "*");
    };
    w.onerror = e => { e.preventDefault(); parent.postMessage({ id: w.__job, type: "result", error: { type: "SandboxError", message: e.message || "The code runner stopped unexpectedly." } }, "*"); delete workers[lang]; };
    return (workers[lang] = w);
  }

  window.addEventListener("message", e => {
    if (e.source !== window.parent) return;
    const job = e.data;
    if (!job || typeof job !== "object" || typeof job.id !== "number") return;
    if (job.lang !== "python" && job.lang !== "javascript") return;
    if (job.lang === "javascript") job.src = javascriptSource(job);
    const w = worker(job.lang);
    w.__job = job.id;
    w.__src = job.src;
    w.postMessage(job);
  });

  parent.postMessage({ type: "ready" }, "*");
})();
