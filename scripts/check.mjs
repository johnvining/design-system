import { readFileSync } from "node:fs";
const tokens = JSON.parse(readFileSync("tokens/tokens.json", "utf8"));
const css = readFileSync("tokens/tokens.css", "utf8");
const swift = readFileSync("tokens/DesignTokens.swift", "utf8");
const components = readFileSync("components/components.css", "utf8");
const shortcuts = readFileSync("docs/shortcuts.md", "utf8");
const examples = readFileSync("examples/index.html", "utf8");
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
let fail = 0;
const bad = (m) => { console.error(m); fail++; };
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

// Colors: every token, both modes, in CSS and Swift.
for (const [name, v] of Object.entries(tokens.color)) {
  for (const mode of ["light", "dark"]) {
    if (!css.toLowerCase().includes(`--${name}: ${v[mode].toLowerCase()}`))
      bad(`tokens.css missing --${name} ${mode} ${v[mode]}`);
    const hex = "0x" + v[mode].slice(1).toUpperCase();
    if (!swift.includes(hex)) bad(`DesignTokens.swift missing ${name} ${hex}`);
  }
  if (!swift.includes(camel(name))) bad(`DesignTokens.swift missing DS.Color.${camel(name)}`);
}
// Numeric tokens: CSS custom property and Swift constant must both exist.
const numeric = [
  ...Object.entries(tokens.font.size).map(([k, v]) => [`text-${k}`, v, camel(k)]),
  ...Object.entries(tokens.space).map(([k, v]) => [`space-${k}`, v, k]),
  ...Object.entries(tokens.radius).map(([k, v]) => [`radius-${k}`, v, k]),
  ...Object.entries(tokens.layout).map(([k, v]) => [k, v, camel(k)]),
  ...Object.entries(tokens.opacity).map(([k, v]) => [`opacity-${k}`, String(v), camel(k)]),
];
for (const [cssName, value, swiftName] of numeric) {
  if (!css.includes(`--${cssName}: ${value}`)) bad(`tokens.css missing --${cssName}: ${value}`);
  const num = parseFloat(value);
  if (!new RegExp(`\\b${swiftName}\\b[^\\n]*=\\s*${num}\\b`).test(swift))
    bad(`DesignTokens.swift missing ${swiftName} = ${num}`);
}
// Type roles beyond sizes.
for (const [group, entries] of [["weight", tokens.font.weight], ["leading", tokens.font.leading], ["tracking", tokens.font.tracking]]) {
  for (const [k, v] of Object.entries(entries)) {
    const cssName = group === "weight" ? `weight-${k}` : `${group}-${k}`;
    if (!css.includes(`--${cssName}: ${v}`)) bad(`tokens.css missing --${cssName}: ${v}`);
    if (!swift.includes(String(parseFloat(v)))) bad(`DesignTokens.swift missing ${group} ${k} ${v}`);
  }
}
// Version pin agrees everywhere.
if (!swift.includes(`version = "${pkg.version}"`)) bad(`DesignTokens.swift version != package.json ${pkg.version}`);
if (!css.includes(`design-system v${pkg.version} tokens`)) bad(`tokens.css version stamp != package.json ${pkg.version}`);
if (!examples.includes(`v${pkg.version}`)) bad(`examples/index.html missing v${pkg.version}`);
// Appearance is OS-only: no stored-theme machinery anywhere.
if (/data-theme/.test(css.replace(/no data-theme[^\n]*/g, ""))) bad("tokens.css ships data-theme override");
if (/theme/i.test(examples.replace(/theme-color|no toggle/g, ""))) bad("examples teach a theme toggle");
for (const meta of ['name="color-scheme" content="light dark"', 'name="theme-color"'])
  if (!examples.includes(meta)) bad(`examples missing meta ${meta}`);
// No priority feature in reference components or examples.
if (/\.pri-|class="[^"]*priority/i.test(components + examples)) bad("priority component/example present");
// Login is password-only: no username field in the standard form
// (multi-account exception lives in docs/server-url.md prose).
const serverUrl = readFileSync("docs/server-url.md", "utf8");
const guidelines = readFileSync("docs/guidelines.md", "utf8");
if (!/password-only/i.test(serverUrl)) bad("server-url.md missing password-only login");
if (!/multiple accounts/i.test(serverUrl)) bad("server-url.md missing multi-account exception");
if (/username and password|username, password/i.test(serverUrl + guidelines + examples))
  bad("standard login form teaches a username field");
// Components: tokens only.
const rawHex = components.match(/#[0-9a-fA-F]{3,8}\b/g);
if (rawHex) bad("components.css raw hex: " + rawHex);
if (/font-size:\s*\d/.test(components)) bad("components.css raw font-size");
if (/border-left/.test(components)) bad("components.css border-left status bar");
// Shortcut list: spec, registry format, component, rendered sample.
for (const needle of ["## The shortcut list", "### Registry format", "Universal"])
  if (!shortcuts.includes(needle)) bad(`docs/shortcuts.md missing ${needle}`);
if (!components.includes(".shortcut-list")) bad("components.css missing .shortcut-list");
if (!examples.includes("data-shortcut-list")) bad("examples missing shortcut-list sample");
console.log(fail ? `${fail} check failures` : "design-system checks pass");
process.exit(fail ? 1 : 0);
