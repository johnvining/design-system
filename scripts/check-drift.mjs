// Registry drift check across apps: tokens, app-nav, shortcuts.
//
//   node scripts/check-drift.mjs <app-dir> [<app-dir> ...]
//   node scripts/check-drift.mjs --from <design-system-checkout> <app-dir> ...
//
// For each app, against the canonical design-system checkout
// (default: this repo): the design-system.json pin vs the
// canonical version, every vendored file byte-compared with its
// source (tokens.css, embed/app-nav.js, model registries —
// whatever the pin lists), a scan for a hand-copied app-nav list
// outside the vendored embed, and a scan of vendored files for a
// username or client-token field (neither may exist; login is
// password-only where a server has login at all). Reports pin
// drift by app and exits 1 if any app has drifted. Pure file
// reads; apps are never modified.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { APP_NAV } from "../model/app-nav.mjs";
import { loadPin, sourceVersion, syncDesignSystem } from "./design-system-sync.mjs";

const SCAN_EXT = /\.(?:js|mjs|cjs|ts|tsx|jsx|html)$/;
const SKIP_DIR = new Set(["node_modules", ".git", "dist", "build", ".next", "vendor"]);
const MAX_SCAN_FILES = 4000;
// A file naming this many canonical destinations as quoted strings
// is a hand-copied app-nav list, not a coincidence.
const LOCAL_COPY_THRESHOLD = 6;
const FORBIDDEN_FIELD = /data-token|name\s*=\s*["']username["']|id\s*=\s*["']username["']/i;

function scanFiles(root, vendored) {
  const found = [];
  const walk = (dir) => {
    if (found.length >= MAX_SCAN_FILES) return;
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      const rel = relative(root, path);
      let st;
      try { st = statSync(path); } catch { continue; }
      if (st.isDirectory()) {
        if (!SKIP_DIR.has(name)) walk(path);
      } else if (SCAN_EXT.test(name) && !/\.test\./.test(name) &&
                 !vendored.has(rel) && st.size < 2_000_000) {
        found.push(rel);
      }
    }
  };
  walk(root);
  return found;
}

// Returns { app, pin, version, drift, problems, warnings }.
export function checkAppDrift({ root, from }) {
  root = resolve(root);
  from = resolve(from);
  const app = basename(root);
  const problems = [];
  const warnings = [];
  let pin = null;
  let version = null;
  try {
    version = sourceVersion(from);
    pin = loadPin(root).version;
  } catch (err) {
    return { app, pin, version, drift: true, problems: [err.message], warnings };
  }
  const { pinDrift, results } = syncDesignSystem({ root, from, check: true });
  if (pinDrift) problems.push(`pin drift: pins v${pin}, canonical is v${version}`);
  for (const r of results)
    if (r.status !== "ok") problems.push(`${r.status}: ${r.dest} (vendored from ${r.source})`);

  const files = loadPin(root).files;
  const sources = new Set(Object.values(files));
  if (!sources.has("tokens/tokens.css") && !sources.has("tokens/DesignTokens.swift"))
    warnings.push("no vendored tokens in pin file");
  if (!sources.has("embed/app-nav.js"))
    warnings.push("app-nav embed not vendored (load the shared embed, or vendor it)");
  if (!sources.has("model/shortcut-registry.mjs"))
    warnings.push("shortcut registry model not vendored (mirror CROSS_APP_SHORTCUTS exactly)");

  // Vendored files carry no username/token field, ever.
  for (const dest of Object.keys(files)) {
    const path = join(root, dest);
    if (existsSync(path) && FORBIDDEN_FIELD.test(readFileSync(path, "utf8")))
      problems.push(`username/token field in vendored file: ${dest}`);
  }

  // No hand-copied app-nav list outside the vendored embed: the
  // destinations come from the one registry or not at all. (An app
  // outside the set loads no embed and shows no list; a local list
  // there is the same bug.)
  const vendored = new Set(Object.keys(files));
  for (const rel of scanFiles(root, vendored)) {
    const text = readFileSync(join(root, rel), "utf8");
    const named = APP_NAV.filter((e) =>
      text.includes(`"${e.label}"`) || text.includes(`'${e.label}'`));
    if (named.length >= LOCAL_COPY_THRESHOLD)
      problems.push(`possible local app-nav copy: ${rel} names ${named.length} canonical destinations; load embed/app-nav.js instead`);
  }

  return { app, pin, version, drift: problems.length > 0, problems, warnings };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  let from = resolve(fileURLToPath(new URL("..", import.meta.url)));
  const apps = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--from") from = resolve(argv[++i]);
    else apps.push(argv[i]);
  }
  if (!apps.length) {
    console.error("usage: node scripts/check-drift.mjs [--from <design-system-checkout>] <app-dir> [...]");
    process.exit(2);
  }
  let drift = false;
  for (const root of apps) {
    const r = checkAppDrift({ root, from });
    console.log(`${r.app}: pin v${r.pin ?? "?"} vs canonical v${r.version ?? "?"} — ${r.drift ? "DRIFT" : "in sync"}`);
    for (const p of r.problems) console.log(`  problem: ${p}`);
    for (const w of r.warnings) console.log(`  note: ${w}`);
    drift ||= r.drift;
  }
  process.exit(drift ? 1 : 0);
}
