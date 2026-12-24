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
| Ctrl-O | App quick bar (the app's own, where it has one); falls back to quick app navigation where it has none | Every web surface in the eleven | ctrl, never Cmd-O | active, incl. typing |
| Ctrl-Shift-O | Quick app navigation (go to app: navigate to other properties) | Every web surface in the eleven | ctrl+shift, never Cmd-Shift-O | active, incl. typing |
| ? | Shortcut help overlay | App-wide | plain | inert typing |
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
are plain anchors with real hrefs, modified click opens a
background tab, and no click handler intercepts,
preventDefaults, or reroutes a Cmd/Ctrl-click on a link.

Two quick bars, never conflated. Ctrl+O opens the app's
own app-specific quick bar, where the app has one.
Ctrl+Shift+O always opens quick app navigation (go to
app), same on every web surface in the set: the eleven
properties in the cross-app order (home, commonplace, read later,
timer, edition, writing, not busy, daily, nutrition, loose ends,
dashboard), current listed and marked; an app built for
someone else is not listed and shows no quick app
navigation itself, on either chord. Where an app in the
eleven has no app quick bar of its own, Ctrl+O falls back to
quick app navigation, so Ctrl+O always opens something
there. Both bars: filter input focused on open, typing
filters, Up/Down wrap, Enter same tab, Ctrl+Enter
background tab (Cmd+click on an entry does the same via
the browser; bar stays open), Escape or backdrop click
closes and restores focus. Fixed overlay, zero layout
shift, no animation, selected row square + accent bar,
entries are real anchors with runtime-built URLs (never
hardcoded hosts/ports), hints hidden by default ("Quick
bar (Ctrl-O)" and "Go to app (Ctrl-Shift-O)" in `?` help;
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

Per-app audit notes live in each app's DESIGN.md / issues;
this table is the standard they are diffed against.
