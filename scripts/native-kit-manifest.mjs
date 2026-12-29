// Native kit manifest: the published list of canonical native
// kit files, a sha256 per file, and the exact parameters an app
// may set — vendored files themselves are verbatim and are
// never edited locally (docs/vendoring.md, docs/native-kit.md).
//
//   node scripts/native-kit-manifest.mjs           # regenerate examples/native/kit-manifest.json
//   node scripts/native-kit-manifest.mjs --check   # fail if the manifest is stale
//
// The manifest is how an app knows what to put in its
// design-system.json pin; the vendored sync script
// (scripts/design-system-sync.mjs) then keeps those copies
// byte-identical and --check fails on any hand edit.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const MANIFEST_PATH = "examples/native/kit-manifest.json";

// Canonical kit files. `vendorFrom` is the design-system path
// an app's pin maps from; the token mirror is canonical in
// tokens/, the reference pieces in examples/native.
export const KIT_FILES = [
  { path: "examples/native/Sources/DesignSystemExample/DesignTokens.swift", vendorFrom: "tokens/DesignTokens.swift" },
  { path: "examples/native/Sources/DesignSystemExample/ServerConfig.swift", vendorFrom: "examples/native/Sources/DesignSystemExample/ServerConfig.swift" },
  { path: "examples/native/Sources/DesignSystemExample/ServerSettingsForm.swift", vendorFrom: "examples/native/Sources/DesignSystemExample/ServerSettingsForm.swift" },
  { path: "examples/native/Sources/DesignSystemExample/KeyboardHints.swift", vendorFrom: "examples/native/Sources/DesignSystemExample/KeyboardHints.swift" },
  { path: "examples/native/Sources/DesignSystemExample/ShortcutList.swift", vendorFrom: "examples/native/Sources/DesignSystemExample/ShortcutList.swift" },
  { path: "examples/native/Sources/DesignSystemExample/AppNavigation.swift", vendorFrom: "examples/native/Sources/DesignSystemExample/AppNavigation.swift" },
];

// The only things that may differ per app — all passed at call
// sites in the app's own code, never edited into a vendored file.
export const KIT_PARAMETERS = [
  {
    name: "defaultPort",
    type: "Int?",
    where: "ServerURLConfig(base:portOverride:defaultPort:) and ServerSettingsForm(initial:)",
    rule: "The app's one documented default port; the only port literal allowed in the app target.",
  },
  {
    name: "login",
    type: "ServerSettingsForm.Login?",
    where: "ServerSettingsForm(initial:test:onSave:onReset:login:)",
    rule: "Password-only login wiring, passed only when the app's server has login; nil hides the section. No username or token value ever passes through a vendored file.",
  },
  {
    name: "currentAppId",
    type: "String",
    where: "AppDestinationPicker(currentAppId:hostname:scheme:)",
    rule: "The running app's registry id, so the Go to menu excludes it. An app outside the registry shows no picker.",
  },
  {
    name: "serverHost",
    type: "String + scheme",
    where: "AppDestinationPicker(currentAppId:hostname:scheme:) and the settings form's Test Connection probe",
    rule: "Read from the app's configured server at runtime; no hostname or scheme is ever written into a vendored file.",
  },
];

export function sha256Hex(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

export function buildManifest(root) {
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const files = KIT_FILES.map(({ path, vendorFrom }) => {
    const full = join(root, path);
    if (!existsSync(full)) throw new Error(`kit file missing: ${path}`);
    return { path, vendorFrom, sha256: sha256Hex(readFileSync(full)) };
  });
  return { version: pkg.version, parameters: KIT_PARAMETERS, files };
}

export function serializeManifest(manifest) {
  return JSON.stringify(manifest, null, 2) + "\n";
}

export function manifestDrift(root) {
  const expected = serializeManifest(buildManifest(root));
  const path = join(root, MANIFEST_PATH);
  if (!existsSync(path)) return { drift: true, detail: `missing: ${MANIFEST_PATH}` };
  const actual = readFileSync(path, "utf8");
  return actual === expected
    ? { drift: false, detail: "in sync" }
    : { drift: true, detail: `differs: ${MANIFEST_PATH} (regenerate: node scripts/native-kit-manifest.mjs)` };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const check = process.argv.includes("--check");
  try {
    if (check) {
      const { drift, detail } = manifestDrift(root);
      console.log(drift ? `native kit manifest drift: ${detail}` : `native kit manifest in sync at v${buildManifest(root).version}`);
      process.exit(drift ? 1 : 0);
    }
    const manifest = buildManifest(root);
    writeFileSync(join(root, MANIFEST_PATH), serializeManifest(manifest));
    console.log(`wrote ${MANIFEST_PATH} (v${manifest.version}, ${manifest.files.length} files)`);
  } catch (err) {
    console.error(`native-kit-manifest: ${err.message}`);
    process.exit(2);
  }
}
