// Reference logic for the shortcut list in docs/shortcuts.md.
// Each app keeps one registry; bindings and the rendered list are
// both generated from it, so a working-but-unlisted or
// listed-but-not-working shortcut is a bug this validation catches.
// Native code mirrors these shapes exactly.
//
// Registry shape:
//   pages:   [{ id, title }] in navigation order
//   entries: [{ id, label, chord: { key, modifiers: [] },
//               scope: "universal" | <page id>,
//               surfaces: ["web" | "mac" | "ios"],
//               crossApp?: true, typingGuard?: "inert" | "active" }]
// `id` is the stable action id the handler registers under; the
// handler and the entry are added in the same change.

const MODIFIER_ORDER = ["ctrl", "option", "shift", "cmd"];
const MODIFIER_LABEL = { ctrl: "Ctrl", option: "Option", shift: "Shift", cmd: "Cmd" };
const SURFACES = ["web", "mac", "ios"];

// Canonical chord identity, for duplicate detection. Modifier order
// and key case never make two chords different.
export function chordId(chord) {
  const mods = MODIFIER_ORDER.filter((m) => (chord?.modifiers ?? []).includes(m));
  return [...mods, String(chord?.key ?? "").toLowerCase()].join("+");
}

// Display form: "Ctrl-Shift-O", "?", "j". Modifiers first, in the
// fixed order, hyphen-joined; the key as registered.
export function formatChord(chord) {
  const mods = MODIFIER_ORDER.filter((m) => (chord?.modifiers ?? []).includes(m));
  return [...mods.map((m) => MODIFIER_LABEL[m]), chord?.key ?? ""].join("-");
}

// Returns a list of error strings; empty means the registry is
// consistent. Apps run this (or its native mirror) in tests.
export function validateRegistry({ pages = [], entries = [] } = {}) {
  const errors = [];
  const pageIds = new Set();
  for (const page of pages) {
    if (!page.id || !page.title) errors.push(`page missing id/title: ${JSON.stringify(page)}`);
    if (pageIds.has(page.id)) errors.push(`duplicate page id: ${page.id}`);
    pageIds.add(page.id);
  }
  const ids = new Set();
  const bound = new Map(); // `${surface}|${scope}|${chordId}` -> entry id
  // Universal slots first, so page entries cannot shadow them
  // regardless of registry order.
  const universalBound = new Map();
  for (const entry of entries)
    if (entry.scope === "universal")
      for (const surface of entry.surfaces ?? [])
        universalBound.set(`${surface}|${chordId(entry.chord)}`, entry.id);
  for (const entry of entries) {
    if (!entry.id) errors.push(`entry missing id: ${JSON.stringify(entry)}`);
    if (ids.has(entry.id)) errors.push(`duplicate entry id: ${entry.id}`);
    ids.add(entry.id);
    if (!entry.label) errors.push(`${entry.id}: missing label`);
    if (!entry.chord?.key) errors.push(`${entry.id}: missing chord key`);
    for (const mod of entry.chord?.modifiers ?? [])
      if (!MODIFIER_ORDER.includes(mod)) errors.push(`${entry.id}: unknown modifier ${mod}`);
    if (entry.scope !== "universal" && !pageIds.has(entry.scope))
      errors.push(`${entry.id}: scope ${entry.scope} is not "universal" or a page id`);
    if (entry.crossApp && entry.scope !== "universal")
      errors.push(`${entry.id}: cross-app chords are universal by definition`);
    if (!entry.surfaces?.length) errors.push(`${entry.id}: no surfaces`);
    for (const surface of entry.surfaces ?? []) {
      if (!SURFACES.includes(surface)) errors.push(`${entry.id}: unknown surface ${surface}`);
      // Web never binds Cmd (sole exception: Cmd-S in a writing
      // surface, registered as scope of that page, not universal).
      if (surface === "web" && entry.chord?.modifiers?.includes("cmd") &&
          !(entry.chord.key?.toLowerCase() === "s" && entry.scope !== "universal"))
        errors.push(`${entry.id}: Cmd chords are never bound on web`);
      // One chord, one meaning per scope per surface. A page entry
      // may not shadow a universal chord on the same surface.
      const slot = `${surface}|${entry.scope}|${chordId(entry.chord)}`;
      if (bound.has(slot))
        errors.push(`${entry.id}: chord ${formatChord(entry.chord)} already bound by ${bound.get(slot)} in ${entry.scope} on ${surface}`);
      if (entry.scope !== "universal" && universalBound.has(`${surface}|${chordId(entry.chord)}`))
        errors.push(`${entry.id}: chord ${formatChord(entry.chord)} shadows universal ${universalBound.get(`${surface}|${chordId(entry.chord)}`)} on ${surface}`);
      bound.set(`${surface}|${entry.scope}|${chordId(entry.chord)}`, entry.id);
    }
  }
  return errors;
}

// Sections for rendering the list on one surface: Universal first,
// then the current page (marked), then the remaining pages in
// navigation order. Empty sections are omitted. Entries keep
// registry order within a section.
export function groupShortcuts({ pages = [], entries = [] } = {}, { surface, currentPage } = {}) {
  const live = entries.filter((e) => e.surfaces?.includes(surface));
  const section = (id, title, current) => ({
    id, title, current: Boolean(current),
    entries: live.filter((e) => e.scope === id)
      .map((e) => ({ ...e, chordLabel: formatChord(e.chord) })),
  });
  const orderedPages = [
    ...pages.filter((p) => p.id === currentPage),
    ...pages.filter((p) => p.id !== currentPage),
  ];
  return [
    section("universal", "Universal", false),
    ...orderedPages.map((p) => section(p.id, p.title, p.id === currentPage)),
  ].filter((s) => s.entries.length > 0);
}

// The canonical cross-app entries: every web surface in the set
// registers exactly these (same ids, labels, chords) in its
// Universal section, so the shortcut list and the bindings for the
// quick bar and go-to bar cannot drift between apps. Apps spread
// this into their registry entries and register handlers under the
// same ids; where an app has no quick bar of its own, its
// quick-bar handler opens quick app navigation instead and the
// label says so in that app's list. An app outside the cross-app
// set registers neither entry.
export const CROSS_APP_SHORTCUTS = Object.freeze([
  Object.freeze({ id: "quick-bar", label: "Quick bar",
    chord: Object.freeze({ key: "O", modifiers: Object.freeze(["ctrl"]) }),
    scope: "universal", surfaces: Object.freeze(["web"]),
    crossApp: true, typingGuard: "active" }),
  Object.freeze({ id: "go-to-app", label: "Go to app",
    chord: Object.freeze({ key: "O", modifiers: Object.freeze(["ctrl", "shift"]) }),
    scope: "universal", surfaces: Object.freeze(["web"]),
    crossApp: true, typingGuard: "active" }),
]);
