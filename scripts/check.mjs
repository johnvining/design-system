import { readFileSync } from "node:fs";
import { APP_NAV, validateAppNav } from "../model/app-nav.mjs";
import { CROSS_APP_SHORTCUTS, formatChord, validateRegistry } from "../model/shortcut-registry.mjs";
import { renderAppNavEmbed } from "./build-app-nav-embed.mjs";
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
// App nav: one registry, generated embed, docs in the same order.
// The private family app is excluded by construction: the registry
// is exactly the twelve, and a local list anywhere is drift
// (scripts/check-drift.mjs scans apps for one).
for (const e of validateAppNav()) bad(`app-nav registry: ${e}`);
const embed = readFileSync("embed/app-nav.js", "utf8");
if (embed !== renderAppNavEmbed()) bad("embed/app-nav.js stale; run node scripts/build-app-nav-embed.mjs");
if (/data-token|name="username"/i.test(embed)) bad("embed carries a username/token field");
const labelOrder = APP_NAV.map((e) => e.label).join(", ");
for (const [name, text] of [["docs/app-nav.md", readFileSync("docs/app-nav.md", "utf8")],
                            ["docs/guidelines.md", guidelines],
                            ["docs/shortcuts.md", shortcuts]]) {
  const flat = text.replace(/\s+/g, " ");
  // The order may wrap across lines; check the label sequence.
  let at = -1, ordered = true;
  for (const label of APP_NAV.map((e) => e.label)) {
    const next = flat.indexOf(label, at + 1);
    if (next === -1) { ordered = false; break; }
    at = next;
  }
  if (!ordered) bad(`${name} does not list app-nav destinations in registry order (${labelOrder})`);
}
if (!examples.includes('src="../embed/app-nav.js"')) bad("examples missing app-nav embed demo");
// Cross-app shortcut entries: canonical, Universal, Ctrl chords.
for (const e of validateRegistry({ pages: [], entries: CROSS_APP_SHORTCUTS }))
  bad(`cross-app shortcuts: ${e}`);
if (CROSS_APP_SHORTCUTS.map((e) => formatChord(e.chord)).join() !== "Ctrl-O,Ctrl-Shift-O")
  bad("cross-app shortcuts must be Ctrl-O (quick bar) and Ctrl-Shift-O (go to app)");
// Link rule: plain anchors, modified/middle click is the
// browser's background-tab gesture. Stated in guidelines,
// shortcuts, and both skills; the embed keeps rows as real
// anchors with Ctrl+Enter background-tab and no auxclick or
// click interception.
const applySkill = readFileSync("skills/apply-design-system/SKILL.md", "utf8");
const reviewSkill = readFileSync("skills/review-design/SKILL.md", "utf8");
for (const [name, text] of [["docs/guidelines.md", guidelines],
                            ["docs/shortcuts.md", shortcuts],
                            ["skills/apply-design-system/SKILL.md", applySkill],
                            ["skills/review-design/SKILL.md", reviewSkill]])
  if (!/middle-click/i.test(text)) bad(`${name} missing middle-click link rule`);
if (!/e\.button !== 0/.test(guidelines))
  bad("guidelines.md missing modified/middle-click guard shape");
if (/href=\\?["']#|href=\\?["']javascript:/i.test(examples + embed))
  bad("examples/embed carry a placeholder href");
if (!/createElement\("a"\)/.test(embed) || !/\.href = entry\.href/.test(embed))
  bad("embed/app-nav.js rows are not plain anchors with real hrefs");
if (!/e\.ctrlKey\) window\.open\(shown\[selected\]\.href, "_blank"\)/.test(embed))
  bad("embed/app-nav.js lost Ctrl+Enter background-tab");
if (/auxclick/.test(embed)) bad("embed/app-nav.js intercepts auxclick (middle-click)");
console.log(fail ? `${fail} check failures` : "design-system checks pass");
process.exit(fail ? 1 : 0);
