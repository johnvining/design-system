# Cross-app navigation — one list, one embed

Every web surface in the set shows the same cross-app list twice:
the right-margin app-links stack (wide viewports only) and the
Ctrl+Shift+O go-to bar (any width). The list lives in exactly one
place — `model/app-nav.mjs` — and reaches apps as one shared embed
script, `embed/app-nav.js`, generated from the registry by
`scripts/build-app-nav-embed.mjs`. No app keeps a local copy of the
list, in either rendering. When a surface moves or a new one ships,
the registry changes here and every app follows on its next load
(or next vendored sync, below).

The twelve, in order: home, handoff, commonplace, read later,
timer, edition, writing, intention, daily, nutrition, loose ends,
dashboard. The current surface is listed and marked current, never
omitted. An app built for someone else is outside the set: it is
not in the list, it does not load the embed, and it shows no
cross-app list or go-to bar of its own.

## The embed contract

One app serves the embed; every web app loads it with its
current-app marker:

```html
<script src="https://<host>/app-nav.js" data-current="dashboard" defer></script>
```

- `data-current` (required): this surface's registry id
  (`home`, `handoff`, `commonplace`, `read-later`, `timer`,
  `edition`, `writing`, `intention`, `daily`, `nutrition`,
  `loose-ends`, `dashboard`). It is marked `aria-current="page"`
  in both renderings.
- `data-ctrl-o="app-nav"` (only where the app has no quick bar of
  its own): Ctrl+O falls back to the go-to bar. Where the app has
  its own quick bar, omit it — Ctrl+O stays the app's, and
  Ctrl+Shift+O always opens the go-to bar. Both chords work while
  typing; neither is ever Cmd+O.
- The embed renders the `.app-links` stack itself (right margin,
  ≥1540px only, plain anchors) and injects its styles using the
  design tokens with fallbacks, so an app needs no local markup or
  CSS for either rendering. Apps that already style `.app-links`
  from `components/components.css` get the same result.
- The go-to bar is a fixed overlay: filter input focused on open,
  typing filters, Up/Down wrap, Enter opens in the same tab,
  Ctrl+Enter opens a background tab and leaves the bar open,
  Cmd+click on an entry does the same via the browser, Escape or
  backdrop click closes and restores focus. Entries are plain
  anchors with real hrefs; modified clicks are never intercepted.
- `window.AppNav` exposes `{ entries, current }` (id, label,
  resolved href) for apps that need the list programmatically —
  read it from there, never re-type it.

## URLs are hostname-relative

Each registry entry carries a hostname-relative suffix: `""`
(same-origin root), a path on the same origin (`/articles`), or a
default port with optional path (`:8443`, `:8443/?view=handoff`).
The embed builds each href at runtime from the page's own protocol
and hostname plus the suffix. No hostname appears in the registry,
the embed, or any app; the default ports in the registry are the
one place other apps' port literals may live (the documented
default port per app, `docs/server-url.md`).

## Serving or vendoring

Preferred: one app serves `embed/app-nav.js` at a stable path and
every surface loads it from there, so a registry change is live
everywhere at once. Where an app cannot depend on that host at
page load, it vendors the file verbatim under the vendoring
contract (`docs/vendoring.md`): pinned version, synced by script,
drift check fails on a hand edit. Either way the list itself is
never edited in an app.

## Changing the list

Edit `model/app-nav.mjs`, run
`node scripts/build-app-nav-embed.mjs`, run `npm test`, and bump
the version (minor: a surface added or moved is additive for
apps; removing one is major). The generated embed, the docs, and
the test's canonical order list change in the same commit.
