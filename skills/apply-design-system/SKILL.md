---
name: apply-design-system
description: Build or change any app surface (web, iOS, Mac) using the shared tokens and semantic rules. Read before writing UI code.
---

# Apply the design system

1. Read `docs/guidelines.md` and `tokens/tokens.json`. Vendor
   `tokens.css` / `DesignTokens.swift` at the pinned version.
2. Classify each element before styling: card (discrete unit
   read/acted on as a whole; never a link — related items are
   links, plain rows), panel (summary/stat blocks only, no
   exceptions to start), or row (list/sidebar/related/header).
   When unsure, it is a row.
3. Use tokens for every color, size, radius, and spacing value.
   No raw hex, no raw px font sizes, no near-miss values.
4. Header confined to the 1180px column, never a card: lowercase
   brand (15/600) + system details (counts, muted tabular) left;
   app name lowercase in brand, tab title, manifest, and native
   display name; distinct light/dark favicon pair via
   `prefers-color-scheme` media on the icon link tags, no PNG
   icon link beside the SVG;
   global view actions only on the right (whole-site scope, no
   icon cap, no per-list/per-item controls), icons preferred,
   each with tooltip/label and shortcut where one exists.
   Hairline: 1px `--hairline` on the inner row, spanning the
   content width inside the 16px padding, header 44px including
   the line. Cross-app links only in a wide right margin; an app
   built for someone else is never listed in them and shows
   none itself.
   Sidebar is plain rows at the single `--sidebar-width` token
   (250px). Refresh by push or silent polling; no refresh
   button where auto-refresh covers it, otherwise wait until
   staleness is a problem. Selected row: square + straight
   accent bar; selected note card: accent border.
5. Status as dots; color only where guidelines allow; state words
   with color, never color alone. Amber sparingly, status only:
   `warning`/`warning-soft` caution, `review`/`review-soft`
   your-turn, `priority-medium` medium priority — dots, chips,
   short text; never blocks, banners, or edge bars.
6. Vertical alignment exact: rows across cards in a band share
   tracks (shared grid/subgrid), text baseline-aligned, one
   left edge everywhere. No eyeballed offsets — fix the shared
   track, never nudge one element into line.
7. Keyboard: j/k, Enter, Escape, `?` shortcut list. Silent refresh that
   never moves selection/scroll/focus/drafts. No animation.
8. Verify in a real render, light and dark, narrow and wide,
   before calling it done. Screenshot beats assertion.
9. Shortcut list in every app and surface, never by default:
   `?` on web (Help menu Cmd-? Mac; Cmd-? hardware keyboard
   iOS, plus Help/Settings row) opens one big list —
   Universal section first (cross-app chords included), then
   one section per page/view, current page first and marked,
   each row label + chord with modifiers. Generated from the
   one registry the bindings use (format and rules in
   `docs/shortcuts.md`); working-but-unlisted or
   listed-but-not-working is a bug, and a binding without a
   registry entry fails checks. Holding Ctrl on web (Cmd in
   native apps) reveals inline hints until released; no
   permanent footer hints or badges at rest — hints live in
   the list. Plain keys in context, modifier only for global
   actions or typing conflicts; single keys inert while typing
   except Escape.
10. Keyboard per guidelines: j/k, Enter, Escape (one level),
   `/`/Ctrl-K search on web, `?` list (Universal, then per page),
   focus never stolen by refresh, no traps, single-key bindings
   only outside text fields. Same key, same meaning, every app.
   Web app shortcuts are Ctrl chords; Cmd is never bound
   or intercepted for an app action on web (Cmd-L address
   bar, Cmd-K, Cmd-Enter, Cmd-A select-all, Cmd-O,
   Cmd-digit stay with system/browser; native apps may
   use Cmd; native text editing Cmd-A/C/V/X/Z untouched).
   Digits are fine with Control and never with Cmd (ruled
   Dec 24, 2026): Ctrl+digit / Ctrl+Shift+digit may be bound
   and advertised on web; Cmd+digit never (browser tab
   switching). Plain digits inert while typing and
   Option+digit from a text field also stay.
   Cmd+click (Ctrl+click off Mac) and middle-click always
   open a link in a background tab: plain anchors with real
   hrefs, no click/auxclick/mousedown/dragstart/keydown
   handler intercepts or side-effects a modified or middle
   click on a link; Enter on a focused anchor is the link's.
   Ctrl-A only (never Cmd-A) accepts any open dialog, even
   with focus in a text field inside it (Ctrl-A overrides
   select-all there; Cmd-A always stays native select-all).
   Destructive confirmations never take Ctrl-A unless the
   destructive action is
   the dialog's sole primary action.
   Two quick bars, never conflated (never Cmd+O, the
   browser's open-file, or Cmd+Shift+O; both work even
   while typing): Ctrl+O opens the app's own app-specific
   quick bar where it has one; Ctrl+Shift+O always opens
   quick app navigation (go to app) — the twelve in
   cross-app order (home, handoff, commonplace, read later, timer,
   edition, writing,
   intention, daily, nutrition, loose ends, dashboard),
   current listed and marked; an app built for someone else
   is not listed and shows no quick app navigation itself,
   on either chord. Where an app in the twelve has no app
   quick bar, Ctrl+O falls back to quick app navigation.
   Either bar: filter input focused,
   typing filters, Up/Down wrap, Enter same tab,
   Ctrl+Enter background tab (Cmd+click likewise via the
   browser; bar stays open),
   Escape/backdrop closes and restores focus. Fixed overlay,
   zero layout shift, no animation, selected row square +
   accent bar, real anchors with runtime-built URLs (never
   hardcoded hosts/ports), hints hidden by default.
11. Typefaces by role: sans for all UI chrome; serif only for
    reading text (note/article body); mono only for code, ids,
    paths, aligned numbers, inheriting row size; small caps
    (11px uppercase, 0.04em, muted) only for section/field
    labels, never buttons/titles/sentences. Uppercase+tracking,
    not true small-caps glyphs — settled, reading surfaces
    included. Publication/outlet names italic, name only,
    same size/color, proper case.
12. Type only from the scale table in guidelines (UI micro 10
    to xxl 20; reading roles body 17 / heading 20 / title 26
    max, serif, reading surfaces only); detail is 12 muted,
    labels 11 uppercase, mono inherits row size. No literal
    sizes anywhere, no per-app reading sizes.
13. Single-source values (icon colors, widget background,
    accent, radii, layout widths) come from tokens only. To
    change one, change it in the design system and re-pin;
    never patch one app.
14. Versioning: bump in the same commit as the change it
    versions — never a later cleanup commit, never skipped
    because a build number moved. Record app version + design
    pin in DESIGN.md. App major = server/client
    incompatibility (server accepts previous major, or deploy
    waits for TestFlight); minor = new feature or surface,
    compatible; patch = user-visible fix. Web: minor on a
    feature/surface, patch on a user-visible fix, same commit,
    updating `package.json` and DESIGN.md together. Native:
    `MARKETING_VERSION` minor bump in the same native commit
    that adds a feature; never ship multiple feature
    TestFlight builds on one marketing version; the build
    number is Xcode Cloud's. Native version bumps are filed
    per platform, never in a web commit.
15. Responsive: breakpoint tokens only (768/1024/1540), column
    1180 confined header at all widths, sidebar drawer on
    phone, app-links only ≥1540, grids single-column on phone,
    tables scroll in-panel, header truncates without wrapping,
    touch targets ≥44px, type never shrinks on phone, instant
    layout change.
16. Zero layout shift: reserve exact boxes for images/media
    (aspect-ratio, object-fit), panels, and scrollbars
    (scrollbar-gutter); loading is static text/block at final
    size, never shimmer/skeleton; refresh never moves UI.
17. Native windows: the app name appears once — header brand
    lowercase 15/600 with system details beside it, never a
    duplicated large in-page title under the window title.
    The toolbar is the header row (same baseline, same
    hairline), never a floating pill or detached cluster;
    sync state is quiet muted text, not a pill button. No
    refresh control where sync/auto-refresh covers the
    surface. Content fills the window: capture/list/table at
    full available width (sidebar at the shared token where
    one exists); a max column width is for reading prose
    only, never a narrow centered capture/list column in a
    wide window. Empty states compact, adjacent to their
    controls; capture field starts a few lines tall and grows
    with content; default window size fits what the app opens
    with and stays usable small. One primary action per
    surface (filled/accent), the rest quiet, same emphasis
    for the same role everywhere. Archive/history is a header
    global view action or a footer adjacent to its list,
    never an orphaned corner button. Density/spacing/type
    tokens mandatory on native at web numbers (pt = px); no
    platform-default padding, no arbitrary gaps. Verify at
    default, small, and wide sizes: widening must add content
    room, not empty margin (reading excepted).
18. Selection circles: the one checkbox treatment in every
    app (selection, completion, multi-select) — 28px hit
    area, 18px glyph, hollow muted circle unchecked, filled
    accent with surface check checked (`circle` /
    `check_circle`, native `checkmark.circle.fill`), resting
    opacity 0.55, full opacity on row hover / selected row /
    circle hover / checked / keyboard focus, disabled 0.45,
    focus-visible 2px accent outline at 1px offset, real
    checkbox visually hidden but focusable with an accessible
    name, never a square or visible native checkbox. Use
    `.selection-circle` from `components/components.css` and
    the selection-circle tokens; activating it toggles only,
    never opens the row.
