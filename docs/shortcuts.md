# Shortcut registry

One registry for every app. Same key, same meaning; new
bindings are added here first. Modifier column: plain =
no modifier; ctrl = Control. Web rule: app shortcuts use
Control; Cmd is left to the system and browser and is
never bound or intercepted for an app action on web —
not Cmd-L (address bar), Cmd-K, Cmd-Enter, Cmd-A
(select-all), Cmd-O, or Cmd-digit. Two exceptions only:
Cmd+click on a plain anchor is not an app binding at all
and stays the browser's background-tab behavior (below),
and Cmd-S in a writing surface saves the piece (below).
Native apps may use Cmd for app actions.
Typing guard: single keys are inert in text fields except
Escape. Exceptions: Ctrl+O and Ctrl+Shift+O open the
quick bars even while typing, and Ctrl-A accepts any open
dialog, even with
focus in a text field inside it — there Ctrl-A overrides
select-all. Cmd-A is never dialog accept: it always keeps
its native select-all meaning, inside dialogs too.
Destructive confirmations are never accepted by Ctrl-A unless
the destructive action is the dialog's sole primary action.

| Key | Action | Context | Modifier | Typing guard |
|---|---|---|---|---|
| j / k | Next / previous item | Lists, readers, lightbox | plain | inert typing |
| Enter | Open / confirm selected | Lists, dialogs | plain | newline in text |
| Escape | Back out one level | Everywhere | plain | always active |
| / | Search | App-wide | plain | inert typing |
| Ctrl-K | Search / command bar | App-wide (web) | ctrl, never Cmd-K | active |
| Ctrl-O | App quick bar (the app's own, where it has one); falls back to quick app navigation where it has none | Every web surface in the twelve | ctrl, never Cmd-O | active, incl. typing |
| Ctrl-Shift-O | Quick app navigation (go to app: navigate to other properties) | Every web surface in the twelve | ctrl+shift, never Cmd-Shift-O | active, incl. typing |
| ? | Keyboard shortcuts list (Universal, then per page) | App-wide | plain | inert typing |
| Ctrl-A | Accept dialog (any) | Modal/dialog/overlay | ctrl only, never Cmd-A | accepts even in text fields, overriding select-all; Cmd-A stays native select-all; destructive only if sole primary action |
| n / c | New item | Where creation is the point | plain | inert typing |
| Ctrl-Space | Capture (Loose Ends web) | Global capture | ctrl | active |
| Ctrl-Enter | Save / submit | Text fields (web) | ctrl, never Cmd-Enter | active |
| Cmd-S / Ctrl-S | Save piece | Writing surface only (web) | cmd exception, see below | active, incl. typing |
| Space | Complete / toggle selected | Task lists | plain | inert typing |
| e | Edit selected | Lists | plain | inert typing |
| s / d | Schedule / deadline | Task lists | plain | inert typing |
| x | Select (multi) | Task lists | plain | inert typing |
| i | Inspector | Task lists | plain | inert typing |
| h | Home | Task lists | plain | inert typing |
| c | New task | Task lists | plain | inert typing |
| 1-4 | Lookback range | Nutrition | plain | inert typing |
| 1-8 | Jump to section | Edition | plain | inert typing; never Cmd+digit (browser tabs); Ctrl+digit allowed |
| Option+1..9 | Route directly | Loose Ends web | option | active, incl. text field; never Cmd+digit; Ctrl+digit allowed |
| Ctrl+Shift+1-4 | View modes | Commonplace web | ctrl+shift, never Cmd | active |
| Ctrl+0 | PDF zoom reset | Commonplace web | ctrl, never Cmd | active |

Cmd+click always works on web (Ctrl+click off Mac): links
are plain anchors with real hrefs, modified click and
middle-click open a background tab, and no handler (click,
auxclick, mousedown, dragstart, keydown) intercepts,
preventDefaults, reroutes, or side-effects a modified or
middle click on a link. Enter on a focused anchor is the
link's, never a container toggle's.

Two quick bars, never conflated. Ctrl+O opens the app's
own app-specific quick bar, where the app has one.
Ctrl+Shift+O always opens quick app navigation (go to
app), same on every web surface in the set: the twelve
properties in the cross-app order (home, handoff, commonplace, read later,
timer, edition, writing, intention, daily, nutrition, loose ends,
dashboard), current listed and marked; an app built for
someone else is not listed and shows no quick app
navigation itself, on either chord. Where an app in the
twelve has no app quick bar of its own, Ctrl+O falls back to
quick app navigation, so Ctrl+O always opens something
there. Both bars: filter input focused on open, typing
filters, Up/Down wrap, Enter same tab, Ctrl+Enter
background tab (Cmd+click on an entry does the same via
the browser; bar stays open), Escape or backdrop click
closes and restores focus. Fixed overlay, zero layout
shift, no animation, selected row square + accent bar,
entries are real anchors with runtime-built URLs (never
hardcoded hosts/ports), hints hidden by default ("Quick
bar (Ctrl-O)" and "Go to app (Ctrl-Shift-O)" in the `?` list;
where Ctrl+O falls back, help lists go to app on both
chords).

Cmd chords are never bound on web, full stop: Cmd-L
(address bar), Cmd-K, Cmd-Enter, Cmd-A (select-all),
Cmd-O (open file — the quick bars are Ctrl+O and
Ctrl+Shift+O), Cmd-T/W/N/R,
Cmd-D and Cmd-digit all stay with the system and
browser, as do the browser's own Ctrl chords where the
browser owns them (Ctrl+T/W/N/R, Ctrl+P print).
Explicit exception: Cmd-S (and Ctrl-S) in a writing
surface saves the piece and never opens the browser's
save-page dialog. Writing is the one context where the
user's muscle memory is document-save; every other web
surface leaves Cmd-S/Ctrl-S to the browser.
App actions that need a modifier take the Ctrl chord
instead (Ctrl-K search, Ctrl-Enter save, Ctrl-A accept,
Ctrl-O app quick bar, Ctrl+Shift+O go to app).
Digits are fine with Control and never with Cmd
(ruled Dec 24, 2026): Ctrl+digit and Ctrl+Shift+digit may be
bound on web, e.g. Commonplace Ctrl+Shift+1-4 view modes and
Ctrl+0 PDF zoom reset, and may appear in help, hints,
tooltips, and key badges. Cmd+digit is never bound: Cmd+1..9
switches browser tabs before the page sees it. Plain digits
inert while typing and Option+digit where they must fire
from a text field also stay. A native app may use Cmd+digit
in menus, and Cmd-N /
Cmd-L where the platform owns no such chord; the web surface
uses the plain key or a Ctrl chord instead. Priority/flag chords do
not exist: priority is not a concept in these apps.

## The shortcut list

Every app, every surface, has one big list of its keyboard
shortcuts — the same list, opened the same way, generated from
the same registry the bindings use. Hints stay hidden by
default everywhere else (no permanent footer hints, no inline
badges at rest); the list is where shortcuts live. Holding the
modifier (Ctrl on web, Cmd native) still reveals inline hints
until released, and tooltips/menus still name their chord, but
neither replaces the list.

### Structure

- Title: "Keyboard shortcuts". One scrollable list, never
  paginated, never split across dialogs.
- Sections, in this order: **Universal** first — every chord
  that works everywhere in the app, including the cross-app
  chords (Ctrl-O / Ctrl-Shift-O on web) — then one section
  per page/view, headed with that page's name. The current
  page's section comes first among the page sections and is
  marked current; the rest follow navigation order. A page
  with no shortcuts of its own gets no section.
- Every entry is one row: what it does (the same label its
  tooltip or menu item carries) on the left, the chord with
  its modifiers on the right, mono, inheriting the row size —
  "Go to app — Ctrl-Shift-O", "Next item — j". Modifier order
  in display is fixed: Ctrl, Option, Shift, Cmd, hyphen-joined
  to the key. Alternatives for one action share a row
  ("j / k", "Cmd-S / Ctrl-S").
- Rows are plain rows on the list ground, hairline-separated,
  never cards. Section heads are the label role (11px
  uppercase muted). No counts, no stats, no search box — the
  list is scanned, and it is short enough to scan. Reference
  markup/styles: `.shortcut-list` in
  `components/components.css`; rendered sample in
  `examples/index.html`.

### Opening and closing

- **Web:** `?` opens it from anywhere in the app (inert while
  typing, like every single key). A quiet `?` icon-button in
  the header, labeled "Keyboard shortcuts (?)", opens the
  same list for pointer users. It is a fixed overlay, zero
  layout shift, no animation; the list scrolls inside it.
  Close: Escape, backdrop click, the close control, or `?`
  again. Focus moves into the list on open and returns to
  the invoking element on close; Tab stays inside while open.
- **Mac:** Help menu → "Keyboard Shortcuts" (Cmd-?), plus
  plain `?` when not typing in a text field. Presented as a
  sheet or utility window with the same sections and rows;
  menu chords are listed like any other entry. Close:
  Escape, Cmd-W, or the close control.
- **iOS (hardware keyboard):** Cmd-? opens the same list as
  a sheet; every binding is also registered for the system
  shortcut HUD (hold Cmd) with the same label, so the HUD
  and the list never disagree. Without a hardware keyboard
  the list is still reachable: a "Keyboard Shortcuts" row in
  Help/Settings opens it. Close: Escape, swipe down, or
  Done.

### Registry format

Each app maintains exactly one registry; bindings and the
list are both generated from it. There is no hand-maintained
copy of the list anywhere — a shortcut that works but is not
listed, or is listed but does not work, is a bug, and adding
a binding without a registry entry fails the app's checks.

```js
{
  pages: [ { id: "list", title: "List" },        // navigation order
           { id: "reader", title: "Reader" } ],
  entries: [
    { id: "help",                 // stable action id; the handler
                                  // registers under the same id
      label: "Keyboard shortcuts",// same words as tooltip/menu
      chord: { key: "?", modifiers: [] },
      scope: "universal",         // or a page id
      surfaces: ["web", "mac", "ios"],
      typingGuard: "inert" },     // "inert" (default) | "active"
    { id: "go-to-app", label: "Go to app",
      chord: { key: "O", modifiers: ["ctrl", "shift"] },
      scope: "universal", surfaces: ["web"],
      crossApp: true, typingGuard: "active" },
    { id: "next", label: "Next item",
      chord: { key: "j", modifiers: [] },
      scope: "list", surfaces: ["web", "mac", "ios"] },
  ],
}
```

The cross-app entries are not re-typed per app: every web
surface in the set registers `CROSS_APP_SHORTCUTS` from
`model/shortcut-registry.mjs` verbatim — `quick-bar` (Ctrl-O) and
`go-to-app` (Ctrl-Shift-O), Universal, cross-app — and registers
its handlers under those ids, so list and bindings for both bars
are the same everywhere. An app outside the set registers
neither. Drift between an app's vendored registries and the
canonical ones is caught by `scripts/check-drift.mjs` (see
`docs/vendoring.md`).

Rules the registry enforces (reference logic and contract
tests: `model/shortcut-registry.mjs`,
`scripts/shortcut-registry.test.mjs`; native mirrors the
shapes):

- One chord, one meaning per scope per surface: no two
  entries in the same scope share a chord, and a page entry
  may not shadow a universal chord. Modifier order and key
  case never make two chords different.
- Cross-app chords are `scope: "universal"` with
  `crossApp: true`; they appear in every app's Universal
  section with the same label. An app outside the cross-app
  set registers neither chord and lists neither.
- Web entries never carry Cmd (sole exception: Cmd-S scoped
  to a writing page, per the registry above). Native entries
  use Cmd for the same actions web binds to Ctrl; the entry
  is one, the chord is per-surface where they differ.
- Entries keep registry order within a section; order the
  registry the way the list should read (navigation and
  search first, destructive last).
- The handler and its entry land in the same change. A
  check/test validates the registry (shape, duplicates,
  shadowing, surface rules) and that every registered
  handler has an entry and every entry a handler.

Per-app audit notes live in each app's DESIGN.md / issues;
this table is the standard they are diffed against.
