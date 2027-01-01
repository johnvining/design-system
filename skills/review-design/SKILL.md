---
name: review-design
description: Audit an existing surface against the design system and report violations concretely.
---

# Review a surface

First, the "why does this look bad" pass. Look at the render
(screenshot, at default size and wide) before the checklist
and name, in plain words, everything that looks off, then map
each to the rule it breaks. The usual causes: the app title
duplicated as a huge in-page heading under the window title;
a toolbar floating as a pill or detached cluster instead of
sitting in the header row; a refresh button beside a synced
indicator; a narrow centered column with vast empty margins;
a huge empty input or an empty state stranded in dead space;
buttons competing for emphasis, or the primary looking quiet;
an orphaned button (archive/history alone in a corner) away
from what it acts on; no system details beside the brand;
spacing that is on no scale. If it looks bad and the checklist
below passes, the checklist is missing something — say so and
propose the rule; do not report a bad-looking surface as fine.

Measure, do not eyeball: dump computed font-size, family,
and color for brand, labels, titles, body/detail, and buttons
from the rendered DOM and check each against the type table
and component treatment; a grep for literals is not a design
review. A preview/mock must inline the same base styles as
the real surface or say where it diverges.

Then check, in order, and report each violation with its location:
raw hex/px values; off-scale font sizes; carded lists/sidebars/
headers; colored edge bars or text blocks where a dot belongs;
purple outside categories; green for unconfirmed states; header
spanning past the content column; misaligned rows across cards;
double padding / staggered left edges; mono shrinking inside rows;
any transition/animation/keyframes/smooth scroll; refresh that moves UI or a refresh button beside auto-refresh;
header without system details, text buttons where icons belong,
icon buttons without tooltip/label/shortcut, item actions in the
header, sidebar width off the shared token; missing keyboard path or focus ring;
dark-mode values missing; vertical misalignment — rows in a
band not on shared tracks, text off baseline, left edges
differing across cards/columns, eyeballed per-element offsets
faking alignment; amber beyond a dot/chip/short text, or amber
blocks/banners/edge bars; a dialog where Ctrl-A does not
accept from a text field inside it, where Cmd-A accepts
instead of staying native select-all, any web app action
bound to a Cmd chord (Cmd-L/K/Enter/A/O/digit — web app
shortcuts are Ctrl chords; Cmd stays system/browser,
Cmd+click/middle-click on plain anchors excepted as browser
behavior — flag any handler that intercepts or side-effects
a modified/middle click on a link, any href="#" link, and
any container key handler eating Enter on a focused anchor;
native apps may use Cmd), or a destructive
confirmation Ctrl-A can accept when it is not the sole
primary action; reading text off the reading role tokens
(body 17 / heading 20 / title 26 max) or reading sizes in UI
chrome; true small-caps glyphs instead of uppercase+tracking.
Fix by token or classification change,
never by adding a one-off override.

Also check: cross-app links only in a wide right margin, and
an app built for someone else neither listed in them nor
showing them; quick bars not conflated — Ctrl+O (never
Cmd+O) opens the app's own app-specific quick bar where it
has one and falls back to quick app navigation where it
has none, Ctrl+Shift+O (never Cmd+Shift+O) always opens
quick app navigation (go to app) on every web surface in
the twelve — twelve properties in cross-app order, current
listed and marked, app built for someone else unlisted and
showing no quick app navigation on either chord,
filter/arrows-wrap/Enter/Ctrl+Enter/Escape-restores-focus/
backdrop behavior, fixed overlay with zero layout shift and
no animation, runtime-built URLs, hints hidden by default; cards only for discrete units, never links; panels
only for summary/stat blocks; header right side global-scope
only, hairline 1px confined inside the page padding at 44px
total, brand 15/600 lowercase with system details, app name
lowercase in tab title/manifest/native display name, distinct
light/dark favicon pair selected by `prefers-color-scheme`
media on the icon link tags (no PNG icon link); sidebar at
the shared 250px token; selected row square with straight bar,
selected card accent border; count labels agree in number
(1 issue, not 1 issues); serif only in reading text, mono only
code/ids/aligned numbers at row size, small caps only on
section/field labels, no uppercase buttons or titles,
publication/outlet names italic (name only, proper case).
Also check native windows: app name once (header brand
15/600 lowercase + system details, no duplicated in-page
title); toolbar integrated into the header row, never a
floating pill/cluster; no refresh where sync/auto-refresh
covers the surface; content fills the window (max column
only for reading prose; capture/list full width, sidebar at
the shared token); empty states compact and adjacent to
their controls, capture field sized to content, default
window size fits what it opens with, usable small; one
primary action, the rest quiet, emphasis consistent for the
same role; archive/history as a header global view action or
adjacent list footer, never orphaned; density/spacing/type
tokens at web numbers on native, no platform-default padding
or arbitrary gaps.
Also check selection circles: 28px hit area, 18px glyph,
hollow muted unchecked, filled accent with check checked,
resting opacity 0.55 rising to full on row hover / selected
row / circle hover / checked / focus, disabled 0.45,
focus-visible 2px accent outline at 1px offset, real
checkbox hidden but focusable with an accessible name; flag
any square or visible native checkbox and any per-app size
or opacity variant.
Also check: keyboard path complete (j/k, Enter, Escape, search,
`?` list present and generated from the binding registry: Universal first, then per page, no working-but-unlisted or listed-but-not-working chords); focus visible and never stolen; type sizes
all on scale with correct roles; icon/widget colors from tokens,
not re-specified; app records its pinned design-system version
and its DESIGN.md points here.
