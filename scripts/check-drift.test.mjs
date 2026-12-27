// Pure contract tests for scripts/check-drift.mjs against
// throwaway temp apps. No network, no database.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkAppDrift } from "./check-drift.mjs";
import { syncDesignSystem } from "./design-system-sync.mjs";

let fail = 0;
const ok = (cond, msg) => { if (!cond) { console.error(msg); fail++; } };

const base = mkdtempSync(join(tmpdir(), "ds-drift-test-"));
try {
  const ds = join(base, "design-system");
  const app = join(base, "some-app");
  for (const d of ["tokens", "embed", "model"]) mkdirSync(join(ds, d), { recursive: true });
  mkdirSync(app, { recursive: true });
  writeFileSync(join(ds, "package.json"), JSON.stringify({ name: "design-system", version: "9.9.9" }));
  writeFileSync(join(ds, "tokens", "tokens.css"), ":root {}\n");
  writeFileSync(join(ds, "embed", "app-nav.js"), "// canonical embed\n");
  writeFileSync(join(ds, "model", "shortcut-registry.mjs"), "// registry\n");
  writeFileSync(join(app, "design-system.json"), JSON.stringify({
    version: "0.0.1",
    files: {
      "public/tokens.css": "tokens/tokens.css",
      "public/app-nav.js": "embed/app-nav.js",
      "src/shortcut-registry.mjs": "model/shortcut-registry.mjs",
    },
  }, null, 2) + "\n");

  // Unsynced app: pin drift reported by app, files missing.
  let r = checkAppDrift({ root: app, from: ds });
  ok(r.drift && r.app === "some-app", "drift reported by app");
  ok(r.problems.some((p) => p.includes("pin drift: pins v0.0.1, canonical is v9.9.9")),
     `pin drift named: ${JSON.stringify(r.problems)}`);

  // Synced app is clean, no warnings (tokens, embed, registry pinned).
  syncDesignSystem({ root: app, from: ds });
  r = checkAppDrift({ root: app, from: ds });
  ok(!r.drift && r.problems.length === 0, `synced app clean: ${JSON.stringify(r.problems)}`);
  ok(r.warnings.length === 0, `no warnings when all registries pinned: ${JSON.stringify(r.warnings)}`);

  // A hand-copied destination list outside the embed is drift.
  writeFileSync(join(app, "nav.js"),
    'const apps = ["home","handoff","commonplace","read later","timer","edition","writing"];\n');
  r = checkAppDrift({ root: app, from: ds });
  ok(r.problems.some((p) => p.includes("local app-nav copy")), "local app-nav copy flagged");
  rmSync(join(app, "nav.js"));

  // A token field smuggled into a vendored file is drift.
  writeFileSync(join(app, "public", "app-nav.js"), '<script data-token="x"></script>\n');
  r = checkAppDrift({ root: app, from: ds });
  ok(r.problems.some((p) => p.includes("username/token field")), "token field flagged");

  // No pin file at all is drift with the reason named.
  const bare = join(base, "bare-app");
  mkdirSync(bare);
  r = checkAppDrift({ root: bare, from: ds });
  ok(r.drift && r.problems[0].includes("design-system.json"), "missing pin file reported");
} finally {
  rmSync(base, { recursive: true, force: true });
}

console.log(fail ? `${fail} check-drift test failures` : "check-drift tests pass");
process.exit(fail ? 1 : 0);
