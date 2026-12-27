# Tokens

`tokens.json` is the source. `tokens.css` and `DesignTokens.swift`
mirror it for web and native. A token is a named value
(`--accent`, `DS.Color.accent`) so a change lands everywhere at once
instead of being fixed app by app.

Apps vendor `tokens.css` verbatim under a pinned version and
sync it with `scripts/design-system-sync.mjs`; a hand edit in an
app is drift and its `--check` fails (docs/vendoring.md).

Rules: no raw hex/px in app stylesheets; no near-miss values;
semantic names (muted, hairline, surface), never appearance names
(gray-3, light-blue). Dark values ship with every color token.
The amber family is `warning`/`warning-soft` plus the semantic
`review`/`review-soft` and `priority-medium` aliases. Reading
sizes are role tokens (`reading-body` 17, `reading-heading` 20,
`reading-title` 26), not UI scale steps.
