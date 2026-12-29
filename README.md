# design-system

One visual language for a family of small apps — web, iOS, and Mac.
Two layers:

1. **Tokens** (`tokens/`) — the named values. Colors, type, spacing,
   radii, layout. Change a value here, every app follows.
2. **Skills** (`skills/`) — how the tokens are used semantically:
   when something is a card, when it is a row, when color may speak,
   how headers, sidebars, lists, stats, and charts behave.
   Agents and humans read the skill before building a surface.

Components (`components/components.css`) are the reference web
implementation of the skills using only tokens. `examples/index.html`
is the living style guide. Native: `docs/native-kit.md` (component
spec and adoption checklist) and `docs/server-url.md` (the one
server URL and login model, with reference logic in
`model/server-url.mjs`). Keyboard: `docs/shortcuts.md` (the shared
shortcut registry and the one shortcut list every app/surface
shows — Universal first, then per page — generated from the same
registry as the bindings, reference logic in
`model/shortcut-registry.mjs`). Cross-app navigation: one
canonical list (`model/app-nav.mjs`) served to every web app as
the shared embed `embed/app-nav.js` — right-margin app-links
stack plus Ctrl+Shift+O go-to bar, loaded with a `data-current`
marker, no local copies (contract: `docs/app-nav.md`).
Vendored copies are pinned and drift-checked
(`docs/vendoring.md`; across apps: `scripts/check-drift.mjs`).

## Principles

- Quiet by default. Hairlines instead of boxes; one blue accent;
  controls small and unadorned until hover, focus, or selection.
- Cards are for discrete content units (a note, a stat). Lists,
  sidebars, headers, and related-item lists are plain rows — carding
  them makes every surface shout at the same volume.
- Status is a dot. Amber sparingly, status only. No colored
  edge bars, no blocks of orange text.
- One type scale, one left edge, rows that align across columns.
  Vertical alignment is exact: shared row tracks and baselines,
  never eyeballed offsets.
- Dense and keyboard-first; background refresh never moves the UI.
- Lowercase app names in the brand position, tab title,
  manifest, and native display name; every web surface has a
  distinct light/dark favicon pair selected by
  `prefers-color-scheme` media on the icon link tags (see
  Dark mode in `docs/guidelines.md`); header carries
  system details (counts) left and a few global icon actions /
  view options right. No refresh button where auto-refresh
  exists. One sidebar width token for every app.

## Use in an app

Vendor `tokens/tokens.css` (web) / `tokens/DesignTokens.swift`
(native, whole file, never edited locally) under the one vendoring
contract: a `design-system.json` pin (version + file map) in the
app, the vendored `scripts/design-system-sync.mjs` to sync it, and
`--check` in the app's checks so drift fails loudly
(`docs/vendoring.md`). Read `skills/apply-design-system/SKILL.md`
before adding a surface.
Do not invent near-miss values: if a value is not a token, either it
is wrong or the token set needs a deliberate addition (see
`skills/extend-design-system/SKILL.md`).

## Versioning

Semver in `package.json` (full rules in `docs/guidelines.md`):
patch = token value tweak, meaning unchanged, apps take it
blindly; minor = new token/component/rule, additive; major =
rename/removal, meaning change, or rule reversal — apps audit
before adopting. Apps record the version they pin.
