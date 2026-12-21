# Design guidelines

The semantic layer. Tokens say what values exist; this says what
they mean. Extracted from what worked across the apps: list/reading
surfaces from the notes app, stat/chart surfaces from the nutrition
app, status surfaces from the dashboard, capture speed from the
inbox app, keyboard density from the tasks app.

## When is it a card?

- Card: a discrete content unit you could pick up — a note, a stat,
  a chart panel. Surface, hairline, 8px radius, 10–14px padding.
- Row: anything in a list, a sidebar, a related-items list, an
  entity header. Plain on the page background, hairline below,
  square corners. Carding rows was tried and looked worse: every
  item shouted, alignment broke, scanning slowed.
- Panel: a group of stats or one chart with a 14/600 head.

## Color speaks rarely

- One blue accent: focus, selection, links that matter, chart lines.
- Purple only for the category concept, nowhere else.
- Status is a dot (green/amber/red/gray). No colored edge bars,
  no orange text blocks; failure detail is muted text.
- Green means confirmed/hit, never merely suggested. Red means
  missed/over/due, in the smallest possible area (a date, a dot,
  a value) — not a banner.
- Bars: blue while undecided, green on hit, red on miss. Limit
  bars show remaining from the other direction; state words
  (AT LIMIT / OVER / DONE) accompany color, never color alone.

## Type

One scale (10/11/12/13/14/15/16/20). UI 13, detail 12 muted,
labels 11 uppercase muted, panel heads 14/600, page titles 20/600,
stat values 20/600 tabular. Reading serif only for long-form text.
Mono only for ids, urls, keys — and it inherits the row size.
No one-off sizes; if it is not on the scale it is wrong.

## Layout

- Content column 1180px centered, 16px web padding; native one
  20pt left edge on every device. Header bar confined to the
  content column — hairline ends at the content edges.
- Brand lowercase. Cross-app links sit in the right margin only
  when the viewport is wide enough to have one (≥1540px).
- Sidebar width is the single `--sidebar-width` token (190px;
  `DS.Layout.sidebarWidth` native), the same in every app. An app
  that wants a different width changes the token here, never a
  local width. The sidebar itself is plain rows, never a card.

## Header

The header is one row inside the content column, never a card:

- Left: lowercase brand, then system details — the facts that
  describe the whole system at a glance (number of notes, tasks
  due, unfiled count, last sync). Muted, tabular, 12px; counts
  update silently with the data.
- Right: a few global actions and/or a few global view options,
  nothing else. Global means it applies to the whole app (new,
  search, theme, view mode), not to the selected item — item
  actions live on the item.
- Prefer icons over text buttons in the header. Every icon button
  carries a tooltip and accessible label naming the action, plus
  its keyboard shortcut where one exists ("New note (n)"), and
  appears in the `?` help under the same label. An icon whose
  meaning is not obvious gets a short text label instead.
- View options show their state (selected ground / aria-pressed);
  actions do not look selected after firing.
- No refresh button where auto-refresh exists. Data refreshes
  silently on its own; a manual refresh control is only for
  surfaces that genuinely cannot poll or subscribe, and then it
  is an icon like the rest.
- Rows align across cards in a band (shared subgrid tracks).
  A longer detail line must not pull the next row up in one card.
- Sidebar is plain text rows, no surface. Selected row: hover
  ground + straight 2px accent bar, square corners.

## Interaction

- Keyboard first: j/k move, Enter opens, Escape backs out, `?`
  shows shortcuts as "Label (shortcut)". Focus always visible.
- Background refresh is silent: merge by stable id, publish only
  on change, never move selection, scroll, focus, or drafts,
  no spinner, no layout shift. Where auto-refresh exists there
  is no refresh button — the dashboard removed its own for this
  reason. A stale/fresh indicator, if shown, is muted text.
- Capture is instant: focused blank field, autosave, Enter is a
  newline where text is the point. Suggestions are shown, never
  auto-applied; the user is in charge.
- No animation on state changes. Disabled at 0.45 opacity.
- Every app shows its identity and source (name, and repo where
  relevant) — including derivative apps that share a repo.

## Icons

Same in every app: cream `#fdf4e0` ground and deep blue `#1d4e79`
glyph in light; black ground, `#5b9bd5` glyph in dark. Glyph
differs, palette never does.

## Dark mode

Follows the system unless a toggle forces it. Every color token
has a dark value; surfaces stay distinct from the page ground.

## Keyboard principles

Keyboard is a primary input, not an accessibility extra. Every
list/detail surface must be fully usable without a pointer, and
the same keys mean the same thing in every app:

- `j` / `k` (and Down/Up where natural): move selection. Selection
  is always visible (hover ground + straight accent bar, square
  corners) and survives background refresh, filtering, and
  returning from a detail view.
- `Enter`: open/confirm the selected item. `Escape`: back out one
  level — close overlay, clear search, leave edit, return to list —
  in that order, never destroying work.
- `/` or Cmd-K: search. `n` / Cmd-N: new item where creation is
  the point. Cmd-Enter: save/submit from a text field; plain Enter
  is a newline where text is the point.
- `?`: shortcut help, listing every binding as "Label (shortcut)".
  A shortcut that is not in the help does not exist.
- Focus is always visible and never stolen: refresh, toasts, and
  background sync must not move focus, selection, scroll, or a
  draft. Opening a surface focuses its primary field only when
  capture/search is that surface's purpose.
- No keyboard traps: Tab order follows visual order; overlays
  return focus to the invoking element on close.
- Single-key shortcuts fire only when not typing in a field.
  Modifier shortcuts are consistent across web, Mac, and iPad.
- Shortcut registries are shared in spirit: if two apps both have
  "next item", it is the same key in both. New bindings are added
  here first, then implemented per app.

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

- Weights: 400 body, 500 medium (names, table heads), 600
  semibold (heads, titles, stats). Nothing bolder.
- Labels: xs, uppercase, muted, tracking 0.04em (0.06em wide).
  Titles: tracking -0.01em. Numbers that align: tabular.
- Detail text is sm muted; it never renders at body size/ink.
- Mono inherits the size of its row — it must not shrink.
- Reading serif only for long-form text, at md/lg, leading 1.5.
- If a size is not in this table, it is wrong; extend the system
  deliberately instead of adding a one-off.

## Single-source values

Some values exist exactly once, here, and apps reference them —
never re-specify per app:

- Icon background/accent/surface (light and dark): `icon-*`.
- Widget background (light and dark): `widget-background`.
  Widgets use this token, never the system background.
- Accent, surface, hairline, status colors, type scale, radii,
  content width, header height, sidebar width.

Changing one of these is a design-system change: edit the token,
bump the version, then update each app's pinned copy. Fixing a
value inside one app only is a bug, because the next app will
need the same fix again.
