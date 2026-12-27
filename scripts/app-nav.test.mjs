// Pure contract tests for model/app-nav.mjs and the generated
// embed/app-nav.js. No DOM: the embed is checked as text against
// the registry it was generated from.
import { readFileSync } from "node:fs";
import { APP_NAV, appNavHref, validateAppNav } from "../model/app-nav.mjs";
import { renderAppNavEmbed } from "./build-app-nav-embed.mjs";

let fail = 0;
const eq = (got, want, msg) => {
  if (JSON.stringify(got) !== JSON.stringify(want)) {
    console.error(`${msg}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
    fail++;
  }
};

// The canonical twelve, in order. An app built for someone else is
// not in the set; adding or removing a surface is a deliberate
// registry change, and this list is where it shows up in review.
eq(APP_NAV.map((e) => e.id),
   ["home", "handoff", "commonplace", "read-later", "timer", "edition",
    "writing", "intention", "daily", "nutrition", "loose-ends", "dashboard"],
   "canonical app-nav order");
eq(APP_NAV.map((e) => e.label),
   ["home", "handoff", "commonplace", "read later", "timer", "edition",
    "writing", "intention", "daily", "nutrition", "loose ends", "dashboard"],
   "canonical app-nav labels");
eq(validateAppNav(), [], "registry validates");

// Hrefs are hostname-relative: built from the current host only.
const at = (id) => appNavHref(APP_NAV.find((e) => e.id === id),
                              { protocol: "https:", hostname: "server.example.com" });
eq(at("commonplace"), "https://server.example.com/", "same-origin root");
eq(at("read-later"), "https://server.example.com/articles", "same-origin path");
eq(at("intention"), "https://server.example.com:8443/", "bare port gets slash");
eq(at("handoff"), "https://server.example.com:8443/?view=handoff", "port plus path");
eq(appNavHref(APP_NAV[0], { protocol: "http:", hostname: "localhost" }),
   "http://localhost:8449/home", "protocol follows the page");

// Validation rejects hostnames, schemes, and duplicates in suffixes.
const bad = (entries, needle) => {
  const errors = validateAppNav(entries);
  if (!errors.some((e) => e.includes(needle))) {
    console.error(`validateAppNav should report ${needle}: ${JSON.stringify(errors)}`);
    fail++;
  }
};
bad([{ id: "x", label: "x", suffix: "https://server.example.com/" }], "suffix");
bad([{ id: "x", label: "x", suffix: "//server.example.com/" }], "suffix");
bad([{ id: "x", label: "X", suffix: "" }], "lowercase");
bad([{ id: "x", label: "x", suffix: "" }, { id: "x", label: "y", suffix: "" }], "duplicate id");
bad([{ id: "x", label: "x", suffix: ":99999" }], "port out of range");

// The shipped embed is exactly what the registry generates, and it
// carries the contract hooks apps rely on.
const embed = readFileSync(new URL("../embed/app-nav.js", import.meta.url), "utf8");
eq(embed, renderAppNavEmbed(), "embed/app-nav.js is generated, not hand-edited");
for (const needle of ["data-current", "data-ctrl-o", "aria-current", "app-links",
                      "Go to app", "location.hostname"])
  if (!embed.includes(needle)) { console.error(`embed missing ${needle}`); fail++; }
if (/data-token|username/i.test(embed)) {
  console.error("embed must not carry a token or username field");
  fail++;
}

console.log(fail ? `${fail} app-nav test failures` : "app-nav tests pass");
process.exit(fail ? 1 : 0);
