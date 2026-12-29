// Pure tests for the native kit contract (#13): the published
// manifest matches the canonical files, the Swift app-nav
// registry mirrors model/app-nav.mjs, and an app vendoring the
// kit files through its design-system.json pin passes the drift
// check until a vendored copy is hand-edited. Temp dirs only.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { APP_NAV } from "../model/app-nav.mjs";
import { loadPin, syncDesignSystem } from "./design-system-sync.mjs";
import { KIT_FILES, buildManifest, manifestDrift, sha256Hex } from "./native-kit-manifest.mjs";

let fail = 0;
const ok = (cond, msg) => { if (!cond) { console.error(msg); fail++; } };
const eq = (got, want, msg) => ok(JSON.stringify(got) === JSON.stringify(want),
  `${msg}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// The published manifest is current: every checksum matches
// the canonical bytes, and the example token copy is
// byte-identical to tokens/DesignTokens.swift.
eq(manifestDrift(root).drift, false, "kit manifest in sync");
const manifest = buildManifest(root);
eq(manifest.files.length, KIT_FILES.length, "manifest lists every kit file");
for (const f of manifest.files) {
  eq(sha256Hex(readFileSync(join(root, f.path))), f.sha256, `checksum matches: ${f.path}`);
}
eq(readFileSync(join(root, "tokens/DesignTokens.swift"), "utf8"),
   readFileSync(join(root, "examples/native/Sources/DesignSystemExample/DesignTokens.swift"), "utf8"),
   "example token copy is verbatim canonical");

// The Swift registry mirrors APP_NAV exactly (ids, labels,
// suffixes, order), so native and web navigate identically.
const swift = readFileSync(join(root, "examples/native/Sources/DesignSystemExample/AppNavigation.swift"), "utf8");
const swiftEntries = [...swift.matchAll(/AppDestination\(id: "([^"]+)", label: "([^"]+)", suffix: "([^"]*)"\)/g)]
  .map((m) => ({ id: m[1], label: m[2], suffix: m[3] }));
eq(swiftEntries, APP_NAV.map(({ id, label, suffix }) => ({ id, label, suffix })),
   "Swift AppNavigation destinations mirror APP_NAV");

// An app vendoring the kit through its pin: sync, check, then
// a hand edit to any vendored file fails the check.
const base = mkdtempSync(join(tmpdir(), "ds-native-kit-"));
try {
  const app = join(base, "app");
  mkdirSync(app, { recursive: true });
  const files = {};
  for (const f of KIT_FILES) files[`native/${f.path.split("/").pop()}`] = f.vendorFrom;
  writeFileSync(join(app, "design-system.json"),
    JSON.stringify({ version: "0.0.1", files }, null, 2) + "\n");

  let r = syncDesignSystem({ root: app, from: root, check: true });
  eq(r.drift, true, "check before sync reports drift");
  r = syncDesignSystem({ root: app, from: root });
  eq(r.results.every((x) => x.status === "synced"), true, "sync vendors every kit file");
  eq(loadPin(app).version, manifest.version, "pin updated to kit version");
  r = syncDesignSystem({ root: app, from: root, check: true });
  eq(r.drift, false, "vendored kit passes the drift check");

  const vendored = join(app, "native/ServerConfig.swift");
  writeFileSync(vendored, readFileSync(vendored, "utf8") + "// local tweak\n");
  r = syncDesignSystem({ root: app, from: root, check: true });
  eq(r.drift, true, "hand-edited vendored file is drift");
  eq(r.results.find((x) => x.dest === "native/ServerConfig.swift")?.status, "differs",
     "edited file is named");

  // CLI: --check exits 1 on the edited fixture.
  const script = join(root, "scripts/design-system-sync.mjs");
  let code = 0;
  try { execFileSync("node", [script, "--check", "--root", app, "--from", root], { stdio: "pipe" }); }
  catch (e) { code = e.status; }
  eq(code, 1, "CLI --check exits 1 on an edited vendored file");

  // The same proof inside an iOS app repo (#14): an app with
  // an iOS target vendors the kit under its Apps/<App>IOS
  // layout; the check passes, then a local edit to the
  // vendored ShortcutList fails it and names the file.
  const iosApp = join(base, "ExampleIOSApp");
  mkdirSync(join(iosApp, "native", "Apps", "ExampleIOS"), { recursive: true });
  const iosFiles = {};
  for (const f of KIT_FILES) iosFiles[`native/Sources/Kit/${f.path.split("/").pop()}`] = f.vendorFrom;
  writeFileSync(join(iosApp, "design-system.json"),
    JSON.stringify({ version: "0.0.1", files: iosFiles }, null, 2) + "\n");
  let ri = syncDesignSystem({ root: iosApp, from: root });
  eq(ri.results.every((x) => x.status === "synced"), true, "iOS app sync vendors every kit file");
  ri = syncDesignSystem({ root: iosApp, from: root, check: true });
  eq(ri.drift, false, "iOS app vendored kit passes the drift check");
  const iosVendored = join(iosApp, "native/Sources/Kit/ShortcutList.swift");
  writeFileSync(iosVendored, readFileSync(iosVendored, "utf8") + "// local tweak\n");
  ri = syncDesignSystem({ root: iosApp, from: root, check: true });
  eq(ri.drift, true, "iOS app hand-edited vendored file is drift");
  eq(ri.results.find((x) => x.dest === "native/Sources/Kit/ShortcutList.swift")?.status, "differs",
     "iOS edited file is named");
} finally {
  rmSync(base, { recursive: true, force: true });
}

if (fail) { console.error(`native-kit: ${fail} failure(s)`); process.exit(1); }
console.log("native-kit tests passed");
