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
refresh that moves UI or a refresh button beside auto-refresh;
header without system details, text buttons where icons belong,
icon buttons without tooltip/label/shortcut, item actions in the
header, sidebar width off the shared token; missing keyboard path or focus ring;
dark-mode values missing. Fix by token or classification change,
never by adding a one-off override.

Also check: keyboard path complete (j/k, Enter, Escape, search,
`?` help accurate); focus visible and never stolen; type sizes
all on scale with correct roles; icon/widget colors from tokens,
not re-specified; app records its pinned design-system version
and its DESIGN.md points here.
