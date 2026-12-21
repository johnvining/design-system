---
name: apply-design-system
description: Build or change any app surface (web, iOS, Mac) using the shared tokens and semantic rules. Read before writing UI code.
---

# Apply the design system

1. Read `docs/guidelines.md` and `tokens/tokens.json`. Vendor
   `tokens.css` / `DesignTokens.swift` at the pinned version.
2. Classify each element before styling: card (discrete unit),
   panel (stats/chart group), or row (list/sidebar/related/header).
   When unsure, it is a row.
3. Use tokens for every color, size, radius, and spacing value.
   No raw hex, no raw px font sizes, no near-miss values.
4. Header confined to the 1180px column, never a card: lowercase
   brand + system details (counts, muted tabular) left; a few
   global actions and/or global view options right, icons
   preferred, each with tooltip/label and shortcut where one
   exists. Cross-app links only in a wide right margin. Sidebar
   is plain rows at the single `--sidebar-width` token. No
   refresh button where auto-refresh exists.
5. Status as dots; color only where guidelines allow; state words
   with color, never color alone.
6. Align rows across cards in a band; one left edge everywhere.
7. Keyboard: j/k, Enter, Escape, `?` help. Silent refresh that
   never moves selection/scroll/focus/drafts. No animation.
8. Verify in a real render, light and dark, narrow and wide,
   before calling it done. Screenshot beats assertion.
9. Keyboard per guidelines: j/k, Enter, Escape (one level),
   `/`/Cmd-K search, `?` help listing "Label (shortcut)",
   focus never stolen by refresh, no traps, single-key bindings
   only outside text fields. Same key, same meaning, every app.
10. Type only from the scale table in guidelines (micro 10 to
    xxl 20); detail is 12 muted, labels 11 uppercase, mono
    inherits row size. No literal sizes anywhere.
11. Single-source values (icon colors, widget background,
    accent, radii, layout widths) come from tokens only. To
    change one, change it in the design system and re-pin;
    never patch one app.
