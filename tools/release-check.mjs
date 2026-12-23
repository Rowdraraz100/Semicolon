import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = relative => readFile(path.join(root, relative), "utf8");
const json = async relative => JSON.parse(await read(relative));
const failures = [];
const requireThat = (condition, message) => { if (!condition) failures.push(message); };

async function filesBelow(directory, include = () => true) {
  const absolute = path.join(root, directory), result = [];
  async function visit(folder) {
    for (const entry of await readdir(folder, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
      const target = path.join(folder, entry.name);
      if (entry.isDirectory()) await visit(target);
      else {
        const relative = path.relative(root, target).split(path.sep).join("/");
        if (include(relative)) result.push(relative);
      }
    }
  }
  await visit(absolute);
  return result.sort();
}

const firebase = await json("firebase.json");
const project = await json(".firebaserc");
const databaseRules = await json(firebase.database?.rules || "database.rules.json");
const storageRules = await read(firebase.storage?.rules || "storage.rules");
const functionPackage = await json(path.join(firebase.functions?.[0]?.source || "functions", "package.json"));
const firebaseClient = await read("assets/js/core/firebase.js");
const clientProject = firebaseClient.match(/projectId:\s*["']([^"']+)["']/)?.[1];
const selectedProject = project.projects?.default;

requireThat(firebase.database?.rules === "database.rules.json", "Realtime Database must deploy database.rules.json.");
requireThat(firebase.storage?.rules === "storage.rules", "Cloud Storage must deploy storage.rules.");
requireThat(firebase.hosting?.public === ".", "Hosting public root must remain the Semicolon project root.");
requireThat(functionPackage.main === "index.js" && functionPackage.engines?.node === "22", "Cloud Functions package entrypoint/runtime does not match Firebase deployment expectations.");
requireThat(selectedProject && clientProject === selectedProject, "Firebase web config and .firebaserc project IDs do not match.");
requireThat(firebaseClient.includes(`https://${selectedProject}-default-rtdb.firebaseio.com`), "Firebase Realtime Database URL does not match the selected Firebase project.");
requireThat(firebase.hosting?.ignore?.includes("functions/**") && firebase.hosting?.ignore?.includes("**/node_modules/**"), "Hosting must exclude Functions source and node_modules.");
for (const [service, config] of [["database", firebase.database], ["storage", firebase.storage], ["functions", firebase.functions?.[0]], ["hosting", firebase.hosting]]) {
  const commands = Array.isArray(config?.predeploy) ? config.predeploy : [];
  requireThat(commands.includes("node tools/build-learning-data.mjs") && commands.includes("node tools/release-check.mjs"), `${service} deploy must rebuild learner data and run the release preflight.`);
}
requireThat(!firebase.hosting?.ignore?.includes("release.json"), "Hosting must publish the generated release.json stamp.");

const routeFiles = ["index.html", "learn.html", "content-viewer.html", "play.html", "profile.html", "study.html", "placement.html", "admin.html"];
for (const route of routeFiles) {
  try { await read(route); } catch { failures.push(`Missing hosted route: ${route}`); }
}

const htmlFiles = await filesBelow(".", file => file.endsWith(".html"));
for (const htmlPath of htmlFiles) {
  const source = await read(htmlPath);
  for (const match of source.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)=["']([^"']+)["'][^>]*>/gi)) {
    const raw = match[1].split(/[?#]/, 1)[0];
    const element = match[0].slice(0, match[0].indexOf(">"));
    const isScript = /^<script/i.test(element), isStyle = /^<link/i.test(element) && /rel=["']stylesheet["']/i.test(element);
    if ((!isScript && !isStyle) || !raw || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(raw)) continue;
    const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(htmlPath), raw.replace(/^\//, "")));
    try { await read(resolved); } catch { failures.push(`${htmlPath} references missing asset ${raw}`); }
  }
}

const userRules = databaseRules.rules?.users?.$uid;
requireThat(String(userRules?.[".read"] || "").includes("auth.uid === $uid"), "User account reads must remain scoped to the signed-in account.");
const requestRules = databaseRules.rules?.accountRequests;
requireThat(String(requestRules?.[".read"] || "").includes("=== 'admin'") && String(requestRules?.$uid?.[".read"] || "").includes("auth.uid === $uid"), "Account requests must be readable only by their owner and admins.");
requireThat(storageRules.includes("function mediaAllowed()") && storageRules.includes("allow create: if mediaAllowed()"), "Storage media upload protections are missing.");
requireThat(databaseRules.rules?.learningContentDrafts?.[".read"] === false && databaseRules.rules?.learningContentDrafts?.[".write"] === false && databaseRules.rules?.learningContentReviews?.[".read"] === false && databaseRules.rules?.learningContentReviews?.[".write"] === false, "Learning-content drafts and review records must stay server-only.");
requireThat(databaseRules.rules?.siteContent?.learningContents?.$content?.[".write"] === false && databaseRules.rules?.siteContent?.learningContentIndex?.$content?.[".write"] === false, "Learning-content live writes must pass through the approval workflow.");
requireThat(storageRules.includes("match /system-backups/{all=**}") && storageRules.includes("allow read, write: if false"), "Database backups must remain private from Storage clients.");

const functionIndex = await read("functions/index.js");
const functionModules = [functionIndex, await read("functions/learning.js"), await read("functions/staff.js"), await read("functions/play.js"), await read("functions/content-workflow.js")].join("\n");
const exported = new Set([...functionModules.matchAll(/export\s+(?:const|async\s+function|function)\s+([A-Za-z_$][\w$]*)/g)].map(match => match[1]));
requireThat(exported.has("backupRealtimeDatabase") && exported.has("monitorOperations") && exported.has("contentWorkflow"), "Backup monitoring or content-approval Functions are not exported.");
for (const match of functionIndex.matchAll(/export\s*\{([^}]+)\}\s*from\s*["']\.\/(?:learning|staff|play|content-workflow)\.js["']/g)) {
  for (const item of match[1].split(",")) exported.add(item.trim().split(/\s+as\s+/).at(-1));
}
const jsFiles = await filesBelow("assets/js", file => file.endsWith(".js"));
const functionFiles = await filesBelow("functions", file => file.endsWith(".js"));
const called = new Set();
for (const jsPath of [...jsFiles, ...functionFiles]) {
  const source = await read(jsPath);
  const syntax = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: source, encoding: "utf8" });
  if (syntax.status !== 0) failures.push(`${jsPath} syntax check failed: ${(syntax.stderr || syntax.stdout || "unknown syntax error").trim().split("\n").at(-1)}`);
  for (const match of source.matchAll(/(?:from\s*|import\s*)["'](\.{1,2}\/[^"']+)["']/g)) {
    const specifier = match[1].split(/[?#]/, 1)[0];
    const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(jsPath), specifier));
    try { await read(resolved); } catch { failures.push(`${jsPath} imports missing module ${specifier}`); }
  }
  if (!jsPath.startsWith("assets/js/")) continue;
  for (const match of source.matchAll(/learningCall\s*\(\s*["']([A-Za-z_$][\w$]*)["']/g)) called.add(match[1]);
  for (const match of source.matchAll(/httpsCallable(?:FromURL)?\s*\([^\n]*,\s*["']([A-Za-z_$][\w$]*)["']/g)) called.add(match[1]);
}
for (const name of called) requireThat(exported.has(name), `Client callable ${name} is not exported by Cloud Functions.`);

const release = (await read("assets/js/core/footer.js")).match(/const release = ["'](v[^"']+)["']/)?.[1];
requireThat(!!release, "Could not read the release version from the shared footer.");
if (failures.length) {
  console.error("Release preflight failed:\n- " + failures.join("\n- "));
  process.exitCode = 1;
} else {
  const excluded = new Set(["release.json", "functions/release-build.json"]);
  const sourceFiles = await filesBelow(".", file => !excluded.has(file) && !file.endsWith(".log"));
  const sourceHash = createHash("sha256");
  for (const file of sourceFiles) {
    sourceHash.update(file).update("\0").update(await readFile(path.join(root, file))).update("\0");
  }
  const fingerprint = sourceHash.digest("hex");
  const rulesFingerprint = createHash("sha256").update(JSON.stringify(databaseRules)).digest("hex");
  const storageRulesFingerprint = createHash("sha256").update(storageRules).digest("hex");
  const build = { release, projectId: selectedProject, sourceFingerprint: fingerprint, rulesFingerprint, storageRulesFingerprint, builtAt: new Date().toISOString() };
  await writeFile(path.join(root, "release.json"), JSON.stringify(build, null, 2) + "\n");
  await writeFile(path.join(root, "functions/release-build.json"), JSON.stringify(build, null, 2) + "\n");
  console.log(`Release preflight passed: ${routeFiles.length} learner/admin routes, ${called.size} callable references, Firebase config/rules/storage consistency.`);
  console.log(`Release ${release} · source ${fingerprint.slice(0, 12)} · project ${selectedProject}`);
}
