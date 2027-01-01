# Design guidelines

The semantic layer. Tokens say what values exist; this says what
they mean. Extracted from what worked across the apps: list/reading
surfaces from the notes app, stat/chart surfaces from the nutrition
app, status surfaces from the dashboard, capture speed from the
inbox app, keyboard density from the tasks app.

## When is it a card?

- Card: a discrete unit read or acted on as a whole — a note, a
  stat. Surface, hairline, 8px radius, 10–14px padding.
- Never a card for a link. A related note is really a link to
  that note, so it is plain. Anything whose job is to take you
  somewhere else is a row/link, however note-like it looks.
- Row: anything in a list, a sidebar, a related-items list, an
  entity header. Plain on the page background, hairline below,
  square corners. Carding rows was tried and looked worse: every
  item shouted, alignment broke, scanning slowed.
- Panel: Nutrition-style surface for summary/stat blocks only
  (a group of stats, one chart, 14/600 head). No exceptions to
  start; if a surface seems to need one, raise it for review
  instead of quietly paneling a list.
- Weird exceptions get fixed as they come up; the formulation
  above is the default until a ruling changes it.

## Color speaks rarely

- One blue accent: focus, selection, links that matter, chart lines.
- Purple only for the category concept, nowhere else.
- Status is a dot (green/amber/red/gray). No colored edge bars,
  no orange text blocks; failure detail is muted text.
- Amber is status only, used sparingly: `--warning` for a
  caution dot or short text, `--warning-soft` as the ground
  behind it; `--review` on `--review-soft` for the
  your-turn/review state; `--priority-medium` for medium
  priority (high is `--danger`, low is `--accent` — no
  separate tokens). Dots, chips, and short text only: never
  blocks, banners, edge bars, or large fills. If amber
  covers more than a chip, it is wrong.
- Green means confirmed/hit, never merely suggested. Red means
  missed/over/due, in the smallest possible area (a date, a dot,
  a value) — not a banner.
- Bars: blue while undecided, green on hit, red on miss. Limit
  bars show remaining from the other direction; state words
  (AT LIMIT / OVER / DONE) accompany color, never color alone.

## Type

One UI scale (10/11/12/13/14/15/16/20). UI 13, detail 12 muted,
labels 11 uppercase muted, panel heads 14/600, page titles 20/600,
stat values 20/600 tabular. Reading roles sit above the UI
scale, serif only, one set for every reading surface:
reading-body 17, reading-heading 20, reading-title 26 (the
maximum; consolidated smaller than the old 34/30/18–19
article/entity/note sizes — no per-app reading sizes).
Mono only for ids, urls, keys — and it inherits the row size.
No one-off sizes; if it is not on the scale it is wrong.

## Typefaces: sans, serif, mono, small caps

Four roles, no others.

- Sans (`--font-ui`): the default. Navigation, buttons, labels,
  tables, forms, headings, brand, metadata, counts in chrome.
  If in doubt, sans.
- Serif (`--font-reading`): reading text only — note and
  article body, long-form prose the user settles into. Never
  UI chrome, buttons, labels, metadata, or table cells. A
  note's title in a list is UI (sans); the note's body is
  reading (serif).
- Monospaced (`--font-mono`): code, ids/nicks, file paths,
  URLs, and numbers that must align or be compared in a column
  (times, durations, metrics). It inherits the row's font size
  — mono never shrinks — and tabular figures
  (`font-variant-numeric: tabular-nums`) are preferred over
  mono for aligned numbers in sans UI. Never body text,
  headings, or labels. Keyboard shortcuts in help may be mono
  (needs review).
- Small caps: section and field labels only — panel eyebrow
  labels, table column heads, kind labels. The label role is
  one token set: 11px (`--text-xs`), uppercase, 0.04em tracking
  (`--tracking-label`; 0.06em wide variant for sidebar section
  titles), muted, semibold. Never sentences, buttons, titles,
  or emphasis inside prose.
- Small caps means uppercase + tracking, not true small-caps
  glyphs (`font-variant-caps`): the UI sans has no reliable
  true small caps across web/native, and uppercase+tracking is
  what every app already does. Settled: one choice,
  everywhere, reading surfaces included.
- Publication names are italic: newspaper, magazine, journal,
  and other outlet names wherever they appear (bylines,
  also-covered lines, coverage panels, feed lists). The name
  only — author, date, and surrounding labels stay upright,
  at the same size and color. Proper case, never small caps.

## Layout

- Web content column 1180px centered, 16px web padding; native
  one 20pt left edge on every device. Header bar confined to the
  content column — hairline ends at the content edges. The
  1180px cap is a web/reading measure, not a native layout: see
  Native windows below.
- Brand lowercase. Cross-app links sit in the right margin only
  when the viewport is wide enough to have one (≥1540px).
  Every surface lists all twelve, itself included and marked
  current, in this order: home, handoff, commonplace, read later,
  timer, edition, writing, intention, daily, nutrition, loose ends, dashboard.
  The list is a vertical stack in the right margin, never a
  horizontal row along the top. A new surface
  is added to the one registry (`model/app-nav.mjs`) in the same
  change that ships it; no app keeps a local copy of the list.
  Both renderings come from the shared embed (`embed/app-nav.js`,
  loaded with the surface's `data-current` marker; contract in
  `docs/app-nav.md`).
  The same twelve, in the same order, are the quick app
  navigation's contents on every web surface, at any
  viewport width: Ctrl+Shift+O, and Ctrl+O where the app
  has no quick bar of its own (see Quick bars).
  An app built for someone else is outside the set: it is not
  listed in other apps' cross-app links, and it shows no
  cross-app links itself. (Status surfaces may still report
  on it; that is status, not cross-linking.)
- Vertical alignment is exact. Rows in a band share tracks
  (shared grid/subgrid tracks, as in aligned card bands), so
  titles, values, and detail lines start at the same height
  in every column; text within a row is baseline-aligned;
  icons and controls sit on the row's track, not nudged per
  element. Left edges are identical across cards, columns,
  and sections. No eyeballed offsets: if something does not
  line up, fix the shared track — never add a one-off margin
  or padding to fake it, because the next row will drift.
- Sidebar width is the single `--sidebar-width` token (250px,
  the tasks app's default, adopted as the standard;
  `DS.Layout.sidebarWidth` native), the same in every app. An
  app that wants a different width changes the token here,
  never a local width. The sidebar itself is plain rows, never
  a card.

## Header

The header is one row inside the content column, never a card:

- Left: lowercase brand, then system details — the facts that
  describe the whole system at a glance (number of notes, tasks
  due, unfiled count, last sync). Muted, tabular, 12px; counts
  update silently with the data.
- Right: global view actions only — controls that apply to the
  entire site (note type, lookback period, search, new).
  No cap on the number of icons; the test is scope, not count.
  Nothing local: no per-list or per-item controls in the header;
  those live on the list or item they affect.
- Prefer icons over text buttons in the header. Every icon button
  carries a tooltip and accessible label naming the action, plus
  its keyboard shortcut where one exists ("New note (n)"), and
  appears in the `?` list under the same label. An icon whose
  meaning is not obvious gets a short text label instead.
- View options show their state (selected ground / aria-pressed);
  actions do not look selected after firing.
- Refresh: prefer push, else silent polling. No refresh button
  where auto-refresh already covers the surface. Elsewhere,
  wait until staleness is actually a problem before adding or
  removing refresh controls — do not hunt them down on spec.
- Header hairline, identical in every app: `--header-hairline-
  width` (1px) solid `--hairline`, on the inner header row,
  confined to the content column — it spans the content width
  inside the 16px page padding, ending at the brand's left edge
  and the actions' right edge, never the full 1180px column and
  never the viewport. The header row is `--topbar-height`
  (44px) including the hairline (border-box), so the line sits
  at the same offset under the brand everywhere. Brand is
  15/600 lowercase; system details 11–12px muted tabular.
- The header stays at the top while content scrolls under it:
  `position: sticky; top: 0` with the page background
  (`--background`) and a z-index above content, as `.topbar`
  in components.css does. The background covers the full
  sticky band including the page-padding gutter, so scrolled
  content never shows beside the header; the hairline itself
  stays confined to the content column. A secondary nav row
  under the header (section labels, view tabs) sticks
  directly under it the same way, hairline below. Anchor
  jumps and keyboard-selection scrolling offset by the total
  sticky height (`scroll-margin-top`), so targets land below
  the bar, never hidden under it. Sticky, not fixed: no
  layout shift, and the bar takes its normal place at the
  top of the page before any scrolling.
- Selected state (web): plain row = square corners + straight
  2px accent bar + hover ground; note card = accent border +
  hover ground. Web only — native uses system selection
  (see Native windows). Do not invent per-app variants.
- Rows align across cards in a band (shared subgrid tracks).
  A longer detail line must not pull the next row up in one card.
- Web sidebar is plain text rows, no surface. Selected row:
  hover ground + straight 2px accent bar, square corners.
  Native sidebar is a source list with system selection.

## Native windows

Native apps should feel like good Mac and iOS apps first, and
like siblings of the web apps second. The test in both
directions: a Mac user who has never seen the web version
finds every control where macOS puts it; a web user moving
over finds the same names, the same order, the same content,
and the same actions. Pixel-matching web is not the goal and
usually breaks the first test.

### Native controls, shared tokens

- Use the platform control when one exists: source-list
  sidebar, unified toolbar, search field, segmented control,
  menus, sheets, popovers, grouped forms, toggles, pickers,
  navigation stack, tab bar. Tint and type them with tokens;
  do not rebuild them to look like web. Rebuilding a button,
  list row, or sidebar in web styling is drift, even when the
  pixels match web exactly.
- Shared with web: color tokens (ink, accent, surface,
  hairline, status), type roles and scale, spacing scale,
  names, screen contents and their order, keyboard meanings,
  and what each action is called. That sameness is what a
  person feels moving between versions.
- Custom-draw only what is the app: editor decorations,
  nick pills, START HERE marking, timer display, related
  ranking rows, charts. Everything around those is native.
  A custom element still takes its colors and type from
  tokens and its behavior from the platform (focus, selection,
  context menu, drag).
- Density comes from tokens, not from shrinking native
  controls below platform metrics: compact rows and the
  space scale, but native hit areas, native sidebar row
  height, and native toolbar height stay native. If a gap
  is not on the space scale, it is wrong; if a control is
  smaller than the platform's, that is also wrong.

### Selection is the system's, never an accent bar

- Native selection is the system selection: source-list fill
  with light text, gray when the window is inactive, keyboard
  focus ring where the platform puts it. The web selected-row
  treatment (square corners, straight 2px accent bar, hover
  ground) is a web invention for a surface with no system
  selection to borrow. It never appears on Mac or iOS, in
  sidebars, outlines, lists, or quick bars. Where a web rule
  below says "accent bar", read it as web-only.
- "Where you are" inside content (current outline section,
  current heading) uses that same system selection in its
  list, not a second invented marker. A different fact gets
  a different, quieter mark: START HERE in an outline is a
  flag glyph on its section, never a dot-plus-bar pair
  meaning two things at once.
- Checked/completed state keeps the shared selection circle
  (see Selection circles); that is a state glyph, not row
  selection, and it is the one custom circle everywhere.

### Structure: sidebar, panes, stacks

- Mac: source-list sidebar (vibrant material, section caps,
  counts trailing), content, and where the app has material
  beside the work, a coequal pane — not an inspector demoting
  it. Writing is the reference: draft and scrap/material sit
  side by side at equal width, both fully editable, neither
  a preview or a toggle away. A segmented Draft/Scrap switch
  on Mac is wrong; both are present. The pane collapses
  first as the window narrows, and only then becomes a
  toggle.
- A pane that opens things is a navigation stack: a root
  that is always there (writing: the scrap page), pushed
  items on top (an opened note, related results, a pile),
  back pops one level and lands exactly as left, cursor and
  scroll intact. Opening never replaces the root or the
  draft. The stack header shows back, the current item, and
  where it sits; pushed notes are the normal note view with
  copy-nick, not a pane-specific lookalike.
- iPhone: grouped lists, large title, tab bar where the app
  is one of several surfaces, sheets for selection actions.
  Coequal panes become coequal segments (Draft | Scrap) with
  the same text and actions; material pushes as a stack.
  iPad uses the Mac split view.
- The app name appears once, as the window title. Never
  repeat it as a large in-page title, and never show both a
  window title and a content title saying the same thing.
  A heading inside content names the current view or item.
  System details (counts, unfiled, sync state) are quiet
  muted tabular text in the toolbar or sidebar footer,
  never a pill button. No refresh control where sync covers
  the surface.
- Content fills the window in both dimensions. A maximum
  column width applies only to reading prose, never to a
  capture/list surface. Widening that only adds empty margin
  is wrong, reading surfaces excepted.
- Empty states are compact and adjacent to their controls,
  never centered in a vast empty area. A capture field
  starts at the height its content needs and grows. An app
  that opens nearly empty opens small; every window stays
  usable narrow and short.
- One primary action per surface, filled/accent; everything
  else quiet. Archive and history are views, placed like
  views, never an orphaned corner button.

### Native behavior

- Menus are real menus: every toolbar action also in a menu
  with its shortcut, Cmd-comma Preferences with API URLs,
  standard Edit/View/Window menus untouched. Keyboard:
  native chords (Cmd) for the same actions web binds to
  Ctrl; text editing chords never intercepted.
- Follow the system appearance. No theme toggle on native
  either; light/dark is the OS setting, same rule as web.
- Standard gestures and affordances: swipe actions labeled,
  context menus on rows, drag where the platform expects
  it, sheets dismiss by swipe and Escape. No animation
  beyond the platform's own transitions; no layout shift
  when data refreshes, selection and scroll survive sync.

### Server URL and login

- One model in every app, Mac and iOS: base URL plus optional
  port override over the app's documented default port.
  Precedence: override field wins, then an explicit port in
  the base URL, then the default. The user never looks up a
  port. Unconfigured is a plain prompt, never a silent failure
  against a placeholder host.
- One standardized login: password only, no username field
  (multi-account servers excepted, same form on web, Mac, and
  iOS), Sign In, session in the Keychain, shared across the
  family where the platform allows. No token field in any app,
  and no third-party service token asked of the user — those
  live on the server.
- Settings form, validation, Test Connection, Reset to
  Default, no-hardcoded-bypass, and cache rules:
  `docs/server-url.md`. Component table and adoption
  checklist: `docs/native-kit.md`.

## Responsive

Drafted from existing practice; flagged items need review.

- Breakpoints are tokens, same in every app, no app-specific
  values: phone <768px, tablet 768–1023px, desktop ≥1024px,
  wide ≥1540px (`--breakpoint-*`). (Existing 1100px sidebar
  and assorted local breakpoints are drift to converge —
  needs review whether sidebar collapse belongs at desktop
  or wide.)
- Content column max 1180px centered; header confined to the
  column at all widths; page padding is the token, shrinking
  on phone (needs review: exact phone padding).
- Sidebar: full `--sidebar-width` on desktop; on phone it
  collapses to a drawer/overlay with a hairline edge, never a
  card, and never squeezes main content below readable width.
- Cross-app links top-right only when the right margin is
  ≥180px (≥1540px viewport), hidden otherwise, never wrapping
  into the header. Apps built for someone else neither appear
  in the list nor show the list.
- Card/panel grids: multi-column on desktop, single column on
  phone; card rows/bands align where a grid exists; no fixed
  heights that clip content.
- Tables scroll horizontally inside their panel on phone, or
  stack label/value; never page-level horizontal scroll; mono
  and tabular numbers stay aligned.
- Header: brand + system details truncate gracefully; global
  icon actions stay visible; overflow goes to help/menu, never
  wrapping to a second line.
- Touch: targets ≥44px at touch widths; hover-only actions
  get a visible/tap equivalent; swipe actions are labeled.
- Type scale does not shrink on phone (13px UI floor);
  reading-text line length is capped by the content column.
- No animation on resize or collapse; layout changes instantly.
- Small windows are a first-class size, not an edge case:
  every app stays fully usable narrow AND short (half-screen,
  sidebar-sized, menu-bar popover). Dense layout, no wasted
  padding, header collapses to essentials, sidebar drawer or
  hidden, panels stack, primary action and keyboard navigation
  still work, nothing clipped, no horizontal scroll.
  Minimized/collapsed sections start minimized where set.
  Compact is the default density, not a special mode.

## Interaction

- Keyboard first: j/k move, Enter opens, Escape backs out, `?`
  opens the shortcut list (Universal, then per page). Focus always visible.
- Background refresh is silent: merge by stable id, publish only
  on change, never move selection, scroll, focus, or drafts,
  no spinner, no layout shift. Where auto-refresh exists there
  is no refresh button. A stale/fresh indicator, if shown, is
  muted text.
- Capture is instant: focused blank field, autosave, Enter is a
  newline where text is the point. Suggestions are shown, never
  auto-applied; the user is in charge.
- No animations, ever. Speed is maximally important: no CSS
  transitions or keyframe animations, no animated layout,
  selection, or scroll (`scroll-behavior: auto`, instant), no
  fade/slide, no skeleton shimmer, no animated spinner if
  avoidable. State changes render instantly; loading is instant
  content or plain text. `prefers-reduced-motion` is moot
  because nothing animates.
- Zero layout shift: the display must not jump around. Reserve
  exact space before load — images/media get an
  aspect-ratio/width/height box blocked out at final size
  (object-fit defined; a slow or broken image keeps its box);
  lists/panels/tables reserve height or render the final
  layout with placeholder content of the same dimensions;
  fonts must not swap-shift (font-display strategy plus
  metric-compatible fallback); reserve scrollbars
  (`scrollbar-gutter: stable`) so content does not shift when
  they appear.
- Loading occupies the exact final space: a simple static
  indicator (plain text, or a static block in the final box).
  No shimmer, no animated skeleton, no spinner that changes
  layout. Shimmer would only be acceptable at exactly the
  replacement size, and it is ugly and distracting anyway.
- Speed rules: silent refresh never blocks input; keyboard
  response is immediate; no debounce that delays visible
  feedback; keep payloads and renders small.
- Disabled at 0.45 opacity.
- Every app shows its identity and source (name, and repo where
  relevant) — including derivative apps that share a repo.

## Selection circles

One checkbox treatment in every app, web and native, for row
selection, completion, and multi-select. No square checkboxes,
no visible native checkbox, no per-app size or opacity variant.

- Hit area 28px (`--selection-circle-hit` /
  `DS.Layout.selectionCircleHit`), glyph 18px
  (`--selection-circle-size` / `DS.Layout.selectionCircleSize`),
  centered in the hit area. On touch surfaces the hit area may
  grow toward 44px with negative margin so the row layout and
  the 18px glyph do not move.
- Unchecked: hollow circle, 1.5px muted stroke, transparent
  fill. Checked: filled accent circle with a surface check.
  Icon implementations use the same glyphs at 18px: `circle`
  unchecked, `check_circle` checked (native: `circle` /
  `checkmark.circle.fill` at 18pt).
- Resting opacity 0.55 (`--opacity-selection-circle` /
  `DS.Opacity.selectionCircle`). Full opacity when the row is
  hovered, the row is selected, the circle itself is hovered,
  the circle is checked, or it has keyboard focus. Disabled:
  0.45 opacity (`--opacity-disabled`), default cursor, checked
  fill kept if already checked.
- Focus: `focus-visible` shows a 2px accent outline at 1px
  offset around the glyph. The real checkbox stays focusable
  and in the accessibility tree, visually hidden
  (`opacity: 0`, never `display: none`), with an accessible
  name for the item and action (for example "Select <item>" or
  "Complete <item>").
- Activating the circle toggles selection or completion only;
  it never opens the row, and row click behavior is unchanged.
  State changes render instantly, no animation.

Reference markup and styles: `.selection-circle` in
`components/components.css`:

```html
<label class="selection-circle">
  <input type="checkbox" aria-label="Select item">
  <span class="selection-circle-mark" aria-hidden="true"></span>
</label>
```

An 18px circle/check icon may replace the span as
`.selection-circle-mark`; hit area, opacity, checked color,
and focus ring are identical.

## Icons

App icons: same in every app — cream `#fdf4e0` ground and deep
blue `#1d4e79` glyph in light; black ground, `#5b9bd5` glyph in
dark. Glyph differs, palette never does.

UI icons: thin line glyphs, same in every app. 16px box
(`viewBox 0 0 16 16`), `fill: none`, `stroke: currentColor`,
stroke width 1.4, round line caps and joins. No filled glyphs,
no emoji, no per-app stroke or size variants. The button carries
the label (`title` + `aria-label`, and the `?` list under the
same label); the glyph itself is `aria-hidden`.

The icon button is part of the spec, not app chrome (reference:
`.icon-button` in `components/components.css`): a quiet 28px
square (`--button-height` both ways), transparent background,
1px **transparent** border, `--radius-button`, muted glyph.
Hover: `--hover` ground, ink glyph. Pressed/selected view
toggle (`aria-pressed="true"`): `--hover` ground, ink glyph,
hairline border — the border appears only in that state, never
as a resting bordered box around every toolbar icon. A toolbar
row of icon buttons gaps at `--space-xxs` and centers on the
header track. Bigger squares, visible resting borders, wider
gaps, and per-surface button classes that restyle any of this
are drift, even when the glyph itself matches. Legacy icon
files drawn on another grid (for example 21px) are drift to
converge when touched; new glyphs are always drawn on the
16px grid above.

Running timer, wherever it appears (top bar, writing header,
home): the standard `.timer` component — kind label, subject,
elapsed, spaced with `--space-md`, elapsed tabular and muted,
subject truncates with ellipsis. Never a bespoke crammed
`KindSubject0:03` string, never per-surface timer styling.

## Copy

- Identifiers that exist on GitHub link there: a commit hash
  links to that commit in its repo, `#N` to that issue, a repo
  name to the repo. Derivative apps link to the repo they
  actually live in. A hash or issue number rendered as bare
  text when its target is known is a bug.
- Counts agree in number: "1 issue", "0 issues", "2 issues";
  "1 note", "1 task due", "1 day". Every count label goes
  through one pluralizing helper per app, never a bare
  `${n} issues` template. Same for units and verbs that
  follow a count.

## Dark mode

Web follows the OS dark/light setting only
(`prefers-color-scheme`). No theme button or toggle, in the
header or anywhere else, and no stored theme override: a page
that finds a stored theme (for example a `theme` value in
local storage, or a `data-theme` attribute set from one)
clears it on load so a stale choice cannot stick an app in
the wrong scheme. Every web page declares
`<meta name="color-scheme" content="light dark">` plus
`theme-color` metas for the light and dark
`prefers-color-scheme` media, using the background token
values. Every color token has a dark value; surfaces stay
distinct from the page ground.

App names are lowercase everywhere they name the app: header
brand, browser tab title (dynamic prefixes keep their form, as
in a running timer's `9:10 · commonplace`), web manifest
`name`/`short_name`, and native display name and in-app brand.
Prose about the product is not a title and keeps its case.

Every web surface has its own favicon glyph on the icon tokens
(`--icon-background` / `--icon-surface` / `--icon-accent`:
light `#fdf4e0` / `#fffcf5` / `#1d4e79`, dark `#000000` /
`#141414` / `#5b9bd5`), shipped as a light/dark pair of SVG
files selected by `media="(prefers-color-scheme: light)"` and
`media="(prefers-color-scheme: dark)"` on the two
`<link rel="icon">` tags. Media attributes on the link tags are
the mechanism, not a media query inside one SVG and not a PNG
icon link beside the SVG: a PNG link can win over the SVG in
Chrome and freeze the light icon in a dark browser. A surface
that shares a host with another surface (read later, timer,
edition, writing on the commonplace host; home on the
dashboard host; handoff in intention) still gets its own
glyph, swapped in with the surface. Native app icons carry
light and dark variants on both Mac and iOS.

## Keyboard principles

Keyboard is a primary input, not an accessibility extra. Every
list/detail surface must be fully usable without a pointer, and
the same keys mean the same thing in every app:

- `j` / `k` (and Down/Up where natural): move selection. Selection
  is always visible (web: hover ground + straight accent bar,
  square corners; native: system selection) and survives background refresh, filtering, and
  returning from a detail view.
- `Enter`: open/confirm the selected item. `Escape`: back out one
  level — close overlay, clear search, leave edit, return to list —
  in that order, never destroying work.
- `/` or Ctrl-K: search (web). `n` / `c`: new item (Cmd-N native only) where creation is
  the point. Ctrl-Enter: save/submit from a text field on web;
  plain Enter is a newline where text is the point.
- `?`: the keyboard shortcuts list — one big list per app and
  surface, Universal section first (including the cross-app
  chords), then one section per page/view, each row the label
  and its chord with modifiers. Generated from the same
  registry the bindings use; a shortcut that works but is not
  listed, or is listed but does not work, is a bug. Full spec
  (structure, open/close per platform, registry format):
  `docs/shortcuts.md`.
- Focus is always visible and never stolen: refresh, toasts, and
  background sync must not move focus, selection, scroll, or a
  draft. Opening a surface focuses its primary field only when
  capture/search is that surface's purpose.
- No keyboard traps: Tab order follows visual order; overlays
  return focus to the invoking element on close.
- Single-key shortcuts fire only when not typing in a field.
  On web, modifier shortcuts are Ctrl chords; native apps
  may use Cmd for the same actions.
- Every app has the shortcut list, never shown by default:
  `?` on web (Help menu Cmd-? on Mac, Cmd-? with a hardware
  keyboard on iOS, plus a Help/Settings row there) opens one
  list — Universal first, then per page/view, current page
  marked — same layout and order in every app; Escape closes
  it one level. No permanent footer hints and no inline
  shortcut badges at rest; hints live in the list.
- Holding the modifier key (Ctrl on web, Cmd in native
  apps) temporarily reveals inline shortcut hints on
  controls; releasing hides them. The `?` list is the
  persistent-until-dismissed version of the same display.
- Modifier rule: plain keys (j/k, Enter, Escape, `/`) for
  in-list/in-context navigation and actions when not typing;
  a modifier is required only for global actions (Ctrl-K
  search/command on web, Ctrl-Space capture where
  applicable) and anything that would conflict with typing.
  Web modifier = Control, always: Cmd is left to the
  system and browser and is never bound or intercepted
  for an app action on web — not Cmd-L (address bar),
  Cmd-K, Cmd-Enter, Cmd-A (select-all), Cmd-O, or
  Cmd-digit. Sole app-binding exception: Cmd-S in a
  writing surface saves the piece (never the browser's
  save-page dialog); see the shortcut registry. Native
  apps may use Cmd. Cmd+click on a
  plain anchor is not an app binding; it stays the
  browser's background-tab behavior (next rule). Native
  text editing (Cmd-A/C/V/X/Z) is never intercepted.
- Cmd+click always works on web (Ctrl+click off Mac): every
  link is a plain anchor with a real href, and a modified
  click opens it in a background tab, always. Middle-click
  does the same; Shift+click (new window) and Alt+click
  (download, where the browser offers it) are likewise the
  browser's. No JavaScript handler — click, auxclick,
  mousedown, pointerdown, dragstart, or keydown — may
  intercept, preventDefault, reroute, or cause a side effect
  (selection, sort, re-render, drag-arming) on a modified or
  middle click on a link. Row-click, selection, drag, and
  in-app-navigation handlers must pass such clicks on anchors
  through untouched: check `e.button !== 0 || e.metaKey ||
  e.ctrlKey || e.shiftKey || e.altKey` (and `closest("a")`
  where the handler is not itself the link) first and return.
  Enter on a focused anchor activates the link; a container
  key handler must never preventDefault it into a toggle.
  Quick bars: Enter same tab, Ctrl+Enter background tab with
  the bar left open. A title or label that goes somewhere is
  an anchor, never a click handler on a div, and never
  `href="#"` or `href="javascript:..."`.
- Browser- and system-reserved chords are never bound on
  web: every Cmd chord (Cmd-L address bar, Cmd-K,
  Cmd-Enter, Cmd-A, Cmd-O open-file, Cmd-T/W/N/R/D/S,
  Cmd-digit) belongs to the system/browser, as do the
  browser's own Ctrl chords (Ctrl+T/W/N/R, Ctrl+P,
  Ctrl+S). The quick bars are Ctrl+O (the app's own) and
  Ctrl+Shift+O (go to app) on every platform (see Quick
  bars).
  Digits are fine with Control and never with Cmd
  (ruled Dec 24, 2026): Ctrl+digit and Ctrl+Shift+digit may
  be bound on web (Commonplace Ctrl+Shift+1-4 view modes and
  Ctrl+0 PDF zoom reset stay), and may appear in help, hints,
  tooltips, and key badges. Cmd+digit is never bound: it
  switches browser tabs and belongs to the browser. Plain
  digits inert while typing (Edition sections) and
  Option+digit where they must fire from a text field
  (Loose Ends routes) also stay. Native apps may use
  Cmd+digit in menus.
  Native may use Cmd-N/Cmd-L; web uses the plain key or a
  Ctrl chord. Priority/flag is not a concept in these apps:
  no badge, menu, chord, or sort role.
- Ctrl-A accepts any dialog: in a modal/dialog/overlay with a
  primary accept action, Ctrl-A only (never Cmd-A) accepts/
  confirms it, identical in every app — including when focus
  is in a text field inside the dialog, where Ctrl-A overrides
  select-all. Cmd-A always keeps its native select-all
  meaning, inside dialogs too; no handler may intercept it
  to accept a prompt. Escape cancels/closes one level.
  Destructive confirmations are never accepted by Ctrl-A unless
  the destructive action is the dialog's sole primary
  action; otherwise they keep their explicit control.
  Shortcut displays list "Accept dialog (Ctrl-A)" wherever
  dialogs exist.
- Typing guard: single-key shortcuts are inactive in inputs,
  textareas, and contenteditable, except Escape — and except
  Ctrl-A (never Cmd-A) accepting an open dialog, above, and
  Ctrl+O / Ctrl+Shift+O opening the quick bars, below.
- Shortcut registries are shared in spirit: if two apps both have
  "next item", it is the same key in both. New bindings are added
  here first, then implemented per app.

## Quick bars (Ctrl+O / Ctrl+Shift+O, web)

Two bars, never conflated: an app-specific quick bar, and
quick app navigation (go to app) for moving between
properties, so that never depends on the wide-viewport
margin list being visible:

- Ctrl+O opens the app's own app-specific quick bar, where
  the app has one. Ctrl+Shift+O always opens quick app
  navigation. Where an app in the twelve has no app quick
  bar of its own, Ctrl+O falls back to quick app
  navigation, so Ctrl+O always opens something there.
  Both chords work on every platform, including while
  typing in a field (a typing-guard exception, like Ctrl-A
  accepting a dialog). Never Cmd+O or Cmd+Shift+O: Cmd+O
  is the browser's open-file chord and stays the browser's.
- Quick app navigation contents: navigate to the other
  properties. The list is the same twelve, in the same exact
  order as the cross-app links — home, handoff, commonplace, read later,
  timer, edition, writing, intention, daily, nutrition, loose ends,
  dashboard — with the current property listed and marked
  current, never omitted. Same list, order, and behavior on
  every surface; a new surface is added to every app's
  quick app navigation in the same change that ships it.
  An app built for someone else is outside the set: it is
  not listed in quick app navigation, and it shows no
  quick app navigation itself, on either chord (the Ctrl+O
  fallback does not apply there).
- Entry URLs are runtime-built from the current host, never
  hardcoded: no hostname in code anywhere, and other apps'
  default ports only as hostname-relative suffixes in the one
  registry (`model/app-nav.mjs`), so the same build works
  wherever it is served. Entries are plain anchors with
  real hrefs, so Cmd+click (Ctrl+click off Mac) opens a
  background tab untouched, per the link rule above.
- Either bar opens as a fixed overlay with a filter input
  focused; typing filters the list. Up/Down move the
  selection, wrapping at both ends. Enter opens the
  selected entry in the same tab; Ctrl+Enter opens it in
  a background
  tab and leaves the bar open (Cmd+click on an entry
  does the same via the browser). Escape closes it
  and restores focus to the element that had it before;
  clicking the backdrop closes it the same way.
- Rows are plain, never cards. The selected row is square
  corners + straight 2px accent bar + hover ground, as
  everywhere on web (quick bars are web); in quick app navigation, the current
  property's mark is the same marking the margin list
  uses.
- No animation on open, close, or filtering. The overlay is
  fixed and causes zero layout shift: content, scroll
  position, and drafts underneath do not move.
- Hints hidden by default: no permanent Ctrl+O or
  Ctrl+Shift+O hint or badge at rest. They appear in the
  `?` list as "Quick bar (Ctrl-O)" (where the app has its
  own) and "Go to app (Ctrl-Shift-O)" — where Ctrl+O falls
  back, help lists go to app on both chords — and in the
  modifier-hold hint reveal, like every other shortcut.

## Type scale in detail

Sizes are tokens (`--text-*` / `DS.Text.*`), never literals.
Web px and native pt are the same numbers.

| Token | Size | Use |
|---|---|---|
| micro | 10 | axis ticks, badges, dense table meta |
| xs | 11 | uppercase labels, table heads, card row labels |
| sm | 12 | detail/sub text, buttons, quiet controls, tables |
| md | 13 | default UI, list rows, body text |
| lg | 14 | panel heads (600), brand, emphasized rows |
| title | 15 | app-card names, group titles (600) |
| xl | 16 | section titles, large inputs |
| xxl | 20 | page titles, stat values (600, tabular) |
| reading-body | 17 | long-form serif body, leading 1.5 |
| reading-heading | 20 | headings inside reading text |
| reading-title | 26 | article/entity/note title on a reading surface (maximum) |

- Weights: 400 body, 500 medium (names, table heads), 600
  semibold (heads, titles, stats). Nothing bolder.
- Labels: xs, uppercase, muted, tracking 0.04em (0.06em wide).
  Titles: tracking -0.01em. Numbers that align: tabular.
- Detail text is sm muted; it never renders at body size/ink.
- Mono inherits the size of its row — it must not shrink.
- Reading serif only for long-form text, at the reading
  roles: body 17 (leading 1.5), heading 20, title 26 max.
  17 keeps long-form clearly above 13px UI without the old
  18–19px note body; 26 gives a title ~1.5x the body while
  staying well under the old 30/34px entity/article titles.
  Reading sizes never appear in UI chrome, and UI sizes
  never substitute on a reading surface.
- If a size is not in this table, it is wrong; extend the system
  deliberately instead of adding a one-off.

## Single-source values

Some values exist exactly once, here, and apps reference them —
never re-specify per app:

- Icon background/accent/surface (light and dark): `icon-*`.
- Widget background (light and dark): `widget-background`.
  Widgets use this token, never the system background.
- Accent, surface, hairline, status colors (amber family
  included), type scale and reading roles, radii, content
  width, header height, sidebar width.

Changing one of these is a design-system change: edit the token,
bump the version, then update each app's pinned copy. Fixing a
value inside one app only is a bug, because the next app will
need the same fix again.

## Versioning

Design system (semver, in `package.json`):

- Patch: a token value tweak whose meaning is unchanged. Apps
  take it blindly by re-pinning.
- Minor: a new token, component, semantic rule, or
  clarification. Additive only; existing surfaces stay valid.
- Major: a token renamed or removed, a value that changes
  meaning, or a semantic rule reversed. Apps are audited
  against the change before adopting; never re-pin blindly.

Apps (marketing version; TestFlight build number is separate):

The bump lands in the same commit as the change it versions —
never a later cleanup commit, and never skipped because the
build number moved. A version that sits still through feature
releases is a bug.

- Major: server/client incompatibility — API shape, auth, or a
  data migration old clients cannot read. The old app must
  update. The server must accept the previous major client, or
  the deploy waits until the new client is in TestFlight.
- Minor: a new feature or surface, backward compatible.
- Patch: a user-visible fix. Styling-only and internal changes
  that no user can see do not move the version.

Web: minor on a feature or new surface, patch on a
user-visible fix, in the same commit as the change, updating
`package.json` and the app's DESIGN.md together so the two
never disagree.

Native: bump `MARKETING_VERSION` by a minor in the same native
commit that adds a feature. Never ship multiple feature
TestFlight builds on the same marketing version. The build
number is Xcode Cloud's; do not hand-edit it to cover a
missing marketing-version bump.

Each app's DESIGN.md records its current app version, its
design-system pin, and this rule. Native marketing-version
bumps are native work, filed per platform, never folded into a
web commit.
