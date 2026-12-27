// Pure contract tests for scripts/design-system-sync.mjs, the
// vendoring sync/check every web app adopts (docs/vendoring.md).
// Runs against throwaway temp directories; no network, no database.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadPin, syncDesignSystem } from "./design-system-sync.mjs";

let fail = 0;
const ok = (cond, msg) => { if (!cond) { console.error(msg); fail++; } };
const eq = (got, want, msg) => ok(JSON.stringify(got) === JSON.stringify(want),
  `${msg}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

const base = mkdtempSync(join(tmpdir(), "ds-sync-test-"));
try {
  const ds = join(base, "design-system");
  const app = join(base, "app");
  mkdirSync(join(ds, "tokens"), { recursive: true });
  mkdirSync(join(ds, "embed"), { recursive: true });
  mkdirSync(app, { recursive: true });
  writeFileSync(join(ds, "package.json"), JSON.stringify({ name: "design-system", version: "9.9.9" }));
  writeFileSync(join(ds, "tokens", "tokens.css"), ":root { --accent: #2557c9; }\n");
  writeFileSync(join(ds, "embed", "app-nav.js"), "// embed\n");
  writeFileSync(join(app, "design-system.json"), JSON.stringify({
    version: "0.0.1",
    files: { "public/tokens.css": "tokens/tokens.css", "public/app-nav.js": "embed/app-nav.js" },
  }, null, 2) + "\n");

  // Check before sync: pin drift plus both files missing.
  let r = syncDesignSystem({ root: app, from: ds, check: true });
  eq(r.drift, true, "check before sync reports drift");
  eq(r.pinDrift, true, "pin drift reported");
  eq(r.results.map((x) => x.status), ["missing", "missing"], "missing files reported");

  // Sync copies verbatim and re-pins.
  r = syncDesignSystem({ root: app, from: ds });
  eq(r.results.map((x) => x.status), ["synced", "synced"], "sync copies files");
  eq(readFileSync(join(app, "public", "tokens.css"), "utf8"),
     ":root { --accent: #2557c9; }\n", "vendored copy is verbatim");
  eq(loadPin(app).version, "9.9.9", "pin updated to checkout version");

  // Check after sync passes; a hand edit fails it.
  r = syncDesignSystem({ root: app, from: ds, check: true });
  eq(r.drift, false, "check passes after sync");
  writeFileSync(join(app, "public", "tokens.css"), ":root { --accent: red; }\n");
  r = syncDesignSystem({ root: app, from: ds, check: true });
  eq(r.drift, true, "hand-edited vendored file is drift");
  eq(r.results[0].status, "differs", "differing file named");

  // CLI: --check exits 1 on drift, sync exits 0 and repairs.
  const script = new URL("./design-system-sync.mjs", import.meta.url).pathname;
  let code = 0;
  try { execFileSync("node", [script, "--check", "--root", app, "--from", ds], { stdio: "pipe" }); }
  catch (e) { code = e.status; }
  eq(code, 1, "CLI --check exits 1 on drift");
  execFileSync("node", [script, "--root", app, "--from", ds], { stdio: "pipe" });
  execFileSync("node", [script, "--check", "--root", app, "--from", ds], { stdio: "pipe" });

  // A pin path escaping the app root is rejected, never written.
  writeFileSync(join(app, "design-system.json"), JSON.stringify({
    version: "9.9.9", files: { "../outside.css": "tokens/tokens.css" },
  }));
  let threw = false;
  try { syncDesignSystem({ root: app, from: ds }); } catch { threw = true; }
  ok(threw, "escaping destination path rejected");
} finally {
  rmSync(base, { recursive: true, force: true });
}

console.log(fail ? `${fail} design-system-sync test failures` : "design-system-sync tests pass");
process.exit(fail ? 1 : 0);
