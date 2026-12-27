// Canonical cross-app navigation registry: the one list every web
// surface renders, twice over — the right-margin app-links stack and
// the Ctrl+Shift+O go-to bar. No app keeps a local copy; apps load
// embed/app-nav.js (generated from this file) with a current-app
// marker. Contract: docs/app-nav.md.
//
// `suffix` is hostname-relative: "" (same origin root), a path on
// the same origin ("/articles"), or a default port with optional
// path (":8443", ":8443/?view=handoff"). The href is built at
// runtime from the current protocol and hostname, so no hostname
// ever appears in code. These default ports are the one place port
// literals for other apps may live (see docs/server-url.md: one
// documented default port per app).
//
// An app built for someone else is outside the set: it is not in
// this list, and it loads no embed and shows no list of its own.

export const APP_NAV = Object.freeze([
  { id: "home", label: "home", suffix: ":8449/home" },
  { id: "handoff", label: "handoff", suffix: ":8443/?view=handoff" },
  { id: "commonplace", label: "commonplace", suffix: "" },
  { id: "read-later", label: "read later", suffix: "/articles" },
  { id: "timer", label: "timer", suffix: "/timer" },
  { id: "edition", label: "edition", suffix: "/edition" },
  { id: "writing", label: "writing", suffix: "/writing" },
  { id: "intention", label: "intention", suffix: ":8443" },
  { id: "daily", label: "daily", suffix: ":8444" },
  { id: "nutrition", label: "nutrition", suffix: ":8445" },
  { id: "loose-ends", label: "loose ends", suffix: ":8447" },
  { id: "dashboard", label: "dashboard", suffix: ":8449" },
].map((entry) => Object.freeze(entry)));

// Runtime href for one entry, from the serving page's own protocol
// and hostname. A bare port suffix gets a trailing slash.
export function appNavHref(entry, { protocol = "https:", hostname } = {}) {
  if (!hostname) throw new Error("appNavHref needs the current hostname");
  const suffix = /^:\d+$/.test(entry.suffix) ? entry.suffix + "/" : entry.suffix;
  return `${protocol}//${hostname}${suffix || "/"}`;
}

// Returns a list of error strings; empty means the registry is
// consistent. Guards the shape so a hostname or scheme can never
// sneak into a suffix, and ids/labels stay unique and lowercase.
export function validateAppNav(entries = APP_NAV) {
  const errors = [];
  const ids = new Set();
  const labels = new Set();
  for (const entry of entries) {
    if (!entry.id || !/^[a-z][a-z0-9-]*$/.test(entry.id))
      errors.push(`bad id: ${JSON.stringify(entry.id)}`);
    if (ids.has(entry.id)) errors.push(`duplicate id: ${entry.id}`);
    ids.add(entry.id);
    if (!entry.label || entry.label !== entry.label.toLowerCase())
      errors.push(`${entry.id}: label must be lowercase: ${JSON.stringify(entry.label)}`);
    if (labels.has(entry.label)) errors.push(`duplicate label: ${entry.label}`);
    labels.add(entry.label);
    if (typeof entry.suffix !== "string" ||
        !/^(:\d{1,5})?(\/(?!\/)[^\s\\]*)?$/.test(entry.suffix))
      errors.push(`${entry.id}: suffix must be "", a path, or :port[/path]: ${JSON.stringify(entry.suffix)}`);
    const port = entry.suffix?.match(/^:(\d+)/)?.[1];
    if (port && (Number(port) < 1 || Number(port) > 65535))
      errors.push(`${entry.id}: port out of range: ${port}`);
  }
  if (!entries.length) errors.push("app-nav registry is empty");
  return errors;
}
