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
- Brand lowercase, meta counts muted tabular beside it, actions
  right. Cross-app links sit in the right margin only when the
  viewport is wide enough to have one (≥1540px).
- Rows align across cards in a band (shared subgrid tracks).
  A longer detail line must not pull the next row up in one card.
- Sidebar is plain text rows, no surface. Selected row: hover
  ground + straight 2px accent bar, square corners.

## Interaction

- Keyboard first: j/k move, Enter opens, Escape backs out, `?`
  shows shortcuts as "Label (shortcut)". Focus always visible.
- Background refresh is silent: merge by stable id, publish only
  on change, never move selection, scroll, focus, or drafts,
  no spinner, no layout shift.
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
