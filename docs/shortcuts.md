# Shortcut registry

One registry for every app. Same key, same meaning; new
bindings are added here first. Modifier column: plain =
no modifier; ctrl = Control. Web rule: app shortcuts use
Control; Cmd is left to the system and browser and is
never bound or intercepted for an app action on web —
not Cmd-L (address bar), Cmd-K, Cmd-Enter, Cmd-A
(select-all), Cmd-O, or Cmd-digit. The one exception is
not an app binding at all: Cmd+click on a plain anchor
stays the browser's background-tab behavior (below).
Native apps may use Cmd for app actions.
Typing guard: single keys are inert in text fields except
Escape. Exceptions: Ctrl+O opens the quick bar even while
typing, and Ctrl-A accepts any open dialog, even with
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
| Ctrl-O | Quick bar (navigate to other properties) | Every web surface | ctrl, never Cmd-O | active, incl. typing |
| ? | Shortcut help overlay | App-wide | plain | inert typing |
| Ctrl-A | Accept dialog (any) | Modal/dialog/overlay | ctrl only, never Cmd-A | accepts even in text fields, overriding select-all; Cmd-A stays native select-all; destructive only if sole primary action |
| n / c | New item | Where creation is the point | plain | inert typing |
| Ctrl-Space | Capture (Loose Ends web) | Global capture | ctrl | active |
| Ctrl-Enter | Save / submit | Text fields (web) | ctrl, never Cmd-Enter | active |
| Space | Complete / toggle selected | Task lists | plain | inert typing |
| e | Edit selected | Lists | plain | inert typing |
| s / d | Schedule / deadline | Task lists | plain | inert typing |
| x | Select (multi) | Task lists | plain | inert typing |
| i | Inspector | Task lists | plain | inert typing |
| h | Home | Task lists | plain | inert typing |
| c | New task | Task lists | plain | inert typing |
| 1-4 | Lookback range | Nutrition | plain | inert typing |
| 1-8 | Jump to section | Edition | plain | inert typing; never Cmd/Ctrl+digit (browser tabs) |
| Option+1..9 | Route directly | Loose Ends web | option | active, incl. text field; never Cmd/Ctrl+digit |

Cmd+click always works on web (Ctrl+click off Mac): links
are plain anchors with real hrefs, modified click opens a
background tab, and no click handler intercepts,
preventDefaults, or reroutes a Cmd/Ctrl-click on a link.

Ctrl-O quick bar, same on every web surface: the nine
properties in the cross-app order (commonplace, read later,
timer, edition, not busy, daily, nutrition, loose ends,
dashboard), current listed and marked; an app built for
someone else is not listed and has no quick bar. Filter
input focused on open, typing filters, Up/Down wrap, Enter
same tab, Ctrl+Enter background tab (Cmd+click on an
entry does the same via the browser; bar stays
open), Escape or backdrop click closes and restores focus.
Fixed overlay, zero layout shift, no animation, selected
row square + accent bar, entries are real anchors with
runtime-built URLs (never hardcoded hosts/ports), hints
hidden by default ("Quick bar (Ctrl-O)" in `?` help).

Cmd chords are never bound on web, full stop: Cmd-L
(address bar), Cmd-K, Cmd-Enter, Cmd-A (select-all),
Cmd-O (open file — the quick bar is Ctrl+O), Cmd-T/W/N/R,
Cmd-D, Cmd-S, and Cmd-digit all stay with the system and
browser, as do the browser's own Ctrl chords where the
browser owns them (Ctrl+T/W/N/R, Ctrl+P print, Ctrl+S).
App actions that need a modifier take the Ctrl chord
instead (Ctrl-K search, Ctrl-Enter save, Ctrl-A accept,
Ctrl-O quick bar). Ctrl+digit is never bound on web:
Cmd+1..9 (Ctrl+1..9 off Mac) switches browser tabs before the
page sees it. It must never appear in help, hints, tooltips,
or key badges. Numbered actions use plain digits inert while
typing, or Option+digit where they must fire from a text
field. A native app may use Cmd+digit in menus, and Cmd-N /
Cmd-L where the platform owns no such chord; the web surface
uses the plain key or a Ctrl chord instead. Priority/flag chords do
not exist: priority is not a concept in these apps.

Per-app audit notes live in each app's DESIGN.md / issues;
this table is the standard they are diffed against.
