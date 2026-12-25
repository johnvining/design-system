# Native kit — Mac and iOS

The kit is how a native app adopts the design system without
inventing its own chrome. It has three parts: tokens (vendored,
version-pinned), a component spec (platform controls, token-tinted),
and this adoption checklist. The semantic rules live in
`docs/guidelines.md` (Native windows); server configuration and
login live in `docs/server-url.md`. This doc does not repeat them —
it says what to build and how to prove it. The compile-checked
Swift reference for the form, model, and gallery lives in
`examples/native`.

Native apps feel like good Mac and iOS apps first, siblings of web
second. Selection is the system's, never an accent bar: the bar is
web-only, for a surface with no system selection to borrow. Any
older issue or note asking for a native accent-bar row is superseded
by that ruling.

## Tokens

- Vendor `tokens/DesignTokens.swift` whole, record the pin
  (`DS.version`, matching `package.json`) in the app, and never edit
  a vendored value locally. A wrong value is fixed here and re-vendored.
- The mirror is complete: colors (light and dark), type sizes
  including reading roles, weights, leading, tracking, spacing
  including `xxl`, radii, layout including `mainPad` and `tagHeight`,
  opacities. `npm run check` verifies every category against
  `tokens.json` and `tokens.css`; a token that exists in one mirror
  and not another fails the check.
- Appearance is the OS setting only. No theme toggle, no stored
  override, on native or web. `tokens.css` carries no `data-theme`
  rules; a page or app that finds a stored theme clears it.
- Status colors come from tokens (`danger`, `success`, `warning`,
  `review`). A copied subset with near-miss status colors is drift.
- No priority feature anywhere: no priority chips, rings, rows, or
  inspector fields. The `priority-medium` token is a legacy alias,
  not a component; do not build on it.

## Components

Use the platform control when one exists; tint and type it with
tokens. Custom-draw only what is the app. The standard set:

| Need | Mac | iOS | Tokens |
|---|---|---|---|
| Sidebar | Source list, vibrant material, section caps, trailing counts | Grouped list / tab bar | `sidebarWidth`, type roles |
| Selection | System source-list fill, light text, gray inactive | System list selection | never accent bar |
| Toolbar | Unified toolbar, search field | Navigation bar, search | icon style below |
| Icon button | Toolbar button, thin-line SF Symbol | Bar button, same symbols | 28pt hit area, muted, hover/pressed ground |
| Segmented | Segmented control | Segmented control | coequal panes on phone only |
| Menus | Real menus, every toolbar action with shortcut | Context menus, swipe actions labeled | Cmd-comma Preferences |
| Forms | Grouped form in Preferences | Grouped form in Settings | server/login form per server-url.md |
| Sheets | Sheet, Escape dismisses | Sheet, swipe dismisses | overlay radius |
| Dense row | List row, one line, truncate | List row, one line, truncate | space scale, muted detail |
| Card | Discrete unit only (a note) | Same | card radius, hairline |
| Panel/stat | Grouped stats, slim bars | Same | panel radius |
| Selection circle | Shared circle glyph, 28/18 | Same | `selectionCircleHit/Size`, opacity token |
| Empty/loading/error | Compact, adjacent to controls | Same | muted text, no centered vast empty |
| Timer | Menu-bar extra + window, server truth | Widget + app, server truth | tabular numerals, kind caps |
| Nick pill | Custom: light ground, mono, copy on click | Same | accent-soft ground |
| START HERE | Flag glyph on its outline section | Same | never a second selection style |

Rules that apply to every row: no animations beyond the platform's
own transitions; zero layout shift on refresh, selection and scroll
survive sync; silent refresh, no refresh button where sync covers
the surface; counts and dates stripped unless they are the point;
content fills the window, maximum width only for reading prose.

Structure: coequal panes over inspector or toggle (draft and scrap
side by side on Mac, coequal segments on iPhone); a pane that opens
things is a navigation stack with an always-present root; app name
once, as the window title. Preferences is a real Settings scene on
Mac (Cmd-comma) and in-app Settings on iOS, holding the server and
login form. Widgets use `widgetBackground`, never system background,
and read the shared server config.

## Examples and proof

Each platform keeps a runnable gallery showing every token and
component above in light and dark system appearance, narrow and
wide, so drift is visible before it ships in an app. The gallery is
part of the kit deliverable, not an app feature. Web reference:
`examples/index.html` (OS appearance only, no toggle, no priority
row, color-scheme and theme-color metas present).

## Adoption checklist

An app moving to this kit version:

1. Re-vendor `DesignTokens.swift`, update the recorded pin, delete
   every local token copy and near-miss literal.
2. Replace custom selection (accent bar, accent-soft fill, hover
   ground rows) with system selection in sidebars, lists, outlines,
   and quick bars.
3. Replace rebuilt leaf controls (custom button styles, bordered
   text fields, instant tooltips, hand cursors) with platform
   controls tinted by tokens.
4. Real menus and Preferences/Settings; server URL and login exactly
   per `docs/server-url.md`, hardcoded bypasses removed.
5. Strip counts, dates, footers, and refresh buttons the rules ban;
   content fills the window.
6. Render the gallery and the app in light and dark, narrow and
   wide, and compare against the table above before reporting done.

Intentionally not provided: a theme toggle, a priority component, a
native accent-bar row, per-app token variants, and any credential or
token field. If an app seems to need one, the kit or the app design
is wrong; raise it here instead of improvising locally.
