import assert from "node:assert";
import { chordId, formatChord, validateRegistry, groupShortcuts, CROSS_APP_SHORTCUTS } from "../model/shortcut-registry.mjs";

const registry = {
  pages: [
    { id: "list", title: "List" },
    { id: "reader", title: "Reader" },
  ],
  entries: [
    { id: "help", label: "Keyboard shortcuts", chord: { key: "?", modifiers: [] }, scope: "universal", surfaces: ["web", "mac", "ios"] },
    { id: "go-to-app", label: "Go to app", chord: { key: "O", modifiers: ["shift", "ctrl"] }, scope: "universal", surfaces: ["web"], crossApp: true, typingGuard: "active" },
    { id: "next", label: "Next item", chord: { key: "j", modifiers: [] }, scope: "list", surfaces: ["web", "mac", "ios"] },
    { id: "zoom-reset", label: "Zoom reset", chord: { key: "0", modifiers: ["ctrl"] }, scope: "reader", surfaces: ["web"] },
  ],
};

// A consistent registry validates clean.
assert.deepEqual(validateRegistry(registry), []);
// Chord identity ignores modifier order and key case; display does not.
assert.equal(chordId({ key: "o", modifiers: ["ctrl", "shift"] }), chordId({ key: "O", modifiers: ["shift", "ctrl"] }));
assert.equal(formatChord({ key: "O", modifiers: ["shift", "ctrl"] }), "Ctrl-Shift-O");
assert.equal(formatChord({ key: "?", modifiers: [] }), "?");

// Universal first, current page next and marked, rest in nav order;
// surface filter drops web-only chords on Mac.
let sections = groupShortcuts(registry, { surface: "web", currentPage: "reader" });
assert.deepEqual(sections.map((s) => [s.title, s.current]), [["Universal", false], ["Reader", true], ["List", false]]);
assert.deepEqual(sections[0].entries.map((e) => e.chordLabel), ["?", "Ctrl-Shift-O"]);
sections = groupShortcuts(registry, { surface: "mac", currentPage: "list" });
assert.deepEqual(sections.map((s) => s.title), ["Universal", "List"]);

// Inconsistencies are errors, each named.
const bad = (entries) => validateRegistry({ pages: registry.pages, entries });
assert.ok(bad([...registry.entries,
  { id: "dupe", label: "Dupe", chord: { key: "J", modifiers: [] }, scope: "list", surfaces: ["web"] },
]).some((e) => e.includes("already bound")));
assert.ok(bad([...registry.entries,
  { id: "shadow", label: "Shadow", chord: { key: "?", modifiers: [] }, scope: "reader", surfaces: ["web"] },
]).some((e) => e.includes("shadows universal")));
assert.ok(bad([
  { id: "cmd-web", label: "Nope", chord: { key: "k", modifiers: ["cmd"] }, scope: "universal", surfaces: ["web"] },
]).some((e) => e.includes("never bound on web")));
// The one web Cmd exception: Cmd-S scoped to a writing page.
assert.deepEqual(bad([
  { id: "save", label: "Save piece", chord: { key: "s", modifiers: ["cmd"] }, scope: "reader", surfaces: ["web"] },
]), []);
assert.ok(bad([
  { id: "orphan", label: "Orphan", chord: { key: "z", modifiers: [] }, scope: "nowhere", surfaces: ["web"] },
]).some((e) => e.includes("not \"universal\" or a page id")));
assert.ok(bad([
  { id: "x", label: "", chord: { key: "", modifiers: ["hyper"] }, scope: "universal", surfaces: [] },
]).length >= 3);
// Canonical cross-app entries validate and group Universal-first.
assert.deepEqual(validateRegistry({ pages: [], entries: CROSS_APP_SHORTCUTS }), []);
assert.deepEqual(CROSS_APP_SHORTCUTS.map((e) => formatChord(e.chord)), ["Ctrl-O", "Ctrl-Shift-O"]);
assert.deepEqual(groupShortcuts({ pages: registry.pages, entries: [...CROSS_APP_SHORTCUTS, ...registry.entries.slice(2)] },
  { surface: "web", currentPage: "list" })[0].entries.map((e) => e.id),
  ["quick-bar", "go-to-app"]);
console.log("shortcut-registry tests pass");
