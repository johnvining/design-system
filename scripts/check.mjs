import { readFileSync } from "node:fs";
const tokens = JSON.parse(readFileSync("tokens/tokens.json", "utf8"));
const css = readFileSync("tokens/tokens.css", "utf8");
const swift = readFileSync("tokens/DesignTokens.swift", "utf8");
const components = readFileSync("components/components.css", "utf8");
let fail = 0;
// Native mirror pending: the v0.13.0 amber family landed web-first;
// remove each name here when DesignTokens.swift catches up.
const nativePending = ["icon-surface", "warning-soft", "review", "review-soft", "priority-medium"];
for (const [name, v] of Object.entries(tokens.color)) {
  for (const mode of ["light", "dark"]) {
    if (!css.toLowerCase().includes(v[mode].toLowerCase())) { console.error(`tokens.css missing ${name} ${mode} ${v[mode]}`); fail++; }
    const hex = "0x" + v[mode].slice(1).toUpperCase();
    if (!swift.includes(hex) && !nativePending.includes(name)) { console.error(`DesignTokens.swift missing ${name} ${hex}`); fail++; }
  }
}
const rawHex = components.match(/#[0-9a-fA-F]{3,8}\b/g);
if (rawHex) { console.error("components.css raw hex:", rawHex); fail++; }
const rawFont = components.match(/font-size:\s*\d/g);
if (rawFont) { console.error("components.css raw font-size:", rawFont); fail++; }
if (/border-left/.test(components)) { console.error("components.css border-left status bar"); fail++; }
console.log(fail ? `${fail} check failures` : "design-system checks pass");
process.exit(fail ? 1 : 0);
