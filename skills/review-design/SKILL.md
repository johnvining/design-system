---
name: review-design
description: Audit an existing surface against the design system and report violations concretely.
---

# Review a surface

Check, in order, and report each violation with its location:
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
blocks/banners/edge bars; a dialog where Ctrl-A/Cmd-A does
not accept from a text field inside it, or a destructive
confirmation Ctrl-A/Cmd-A can accept when it is not the sole
primary action; reading text off the reading role tokens
(body 17 / heading 20 / title 26 max) or reading sizes in UI
chrome; true small-caps glyphs instead of uppercase+tracking.
Fix by token or classification change,
never by adding a one-off override.

Also check: cards only for discrete units, never links; panels
only for summary/stat blocks; header right side global-scope
only, hairline 1px confined inside the page padding at 44px
total, brand 15/600 lowercase with system details; sidebar at
the shared 250px token; selected row square with straight bar,
selected card accent border; count labels agree in number
(1 issue, not 1 issues); serif only in reading text, mono only
code/ids/aligned numbers at row size, small caps only on
section/field labels, no uppercase buttons or titles.
Also check: keyboard path complete (j/k, Enter, Escape, search,
`?` help accurate); focus visible and never stolen; type sizes
all on scale with correct roles; icon/widget colors from tokens,
not re-specified; app records its pinned design-system version
and its DESIGN.md points here.
