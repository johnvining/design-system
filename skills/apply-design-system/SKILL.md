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
4. Header confined to the 1180px column, lowercase brand, actions
   right, cross-app links only in a wide right margin.
5. Status as dots; color only where guidelines allow; state words
   with color, never color alone.
6. Align rows across cards in a band; one left edge everywhere.
7. Keyboard: j/k, Enter, Escape, `?` help. Silent refresh that
   never moves selection/scroll/focus/drafts. No animation.
8. Verify in a real render, light and dark, narrow and wide,
   before calling it done. Screenshot beats assertion.
