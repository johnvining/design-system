# Server URL and login — one model, every app

Every native app talks to one server the user runs. Configuration and
login are identical in every app, Mac and iOS, so nobody re-learns or
re-types them per app. This doc is the model; `model/server-url.mjs`
is the reference logic and `scripts/server-url.test.mjs` its contract.
Native code mirrors both: `examples/native` holds the reference
Swift model (`ServerURLConfig`), the standard settings form, and a
token/component gallery; apps vendor those files like the tokens. Placeholder examples only — no real
hostname, address, port, token, or credential in code, tests,
screenshots, or issues.

## Configuration

Three values, nothing else:

1. **Base URL** — host, optional scheme, optional path prefix,
   optional explicit port. A pasted bare host assumes `https`.
   Example: `https://server.example.com`
2. **Port override** — optional, empty by default.
3. **Default port** — one documented constant per app, in code, the
   only port literal allowed anywhere in the target. The user never
   has to look it up: leave the override empty and the default applies.

**Precedence, one rule: the override field wins, then an explicit
port in the base URL, then the app default.** Overrides mean
overrides. The settings screen shows the resolved URL and which of
the three supplied the port, so the effective address is never a
guess.

### Standard ports

The one registry for default ports is `model/app-nav.mjs`
(`APP_NAV` suffixes) — the only place another app's port literal
may live. The native-relevant entries:

| App | Default port |
|---|---|
| intention / handoff | 8443 |
| daily | 8444 |
| nutrition | 8445 |
| loose ends | 8447 |
| dashboard / home | 8449 |

An app not in the registry documents its own default port in its
repo and passes it at the call site; it never edits a vendored
file to carry it.

Fresh install has no base URL. That state is *unconfigured*, shown
plainly with the settings form — never a silent attempt against a
placeholder host, and never a blank screen that looks like a server
failure. The unconfigured prompt wins over any prefilled default: a
documented default port is not a configuration, and a fresh install
or a cleared setting prompts for setup rather than silently using a
prefilled value. Reset to Default is the explicit way back to the
documented default. An app that worked before an update keeps
working: stored configuration migrates, it is never dropped by a
release. One exception: on upgrade, an app deletes any token value
an older version stored — native storage, localStorage, or
query-parameter handling — rather than leaving it behind or
continuing to send it. Deleting it is part of the upgrade, not a
settings action the user has to find. The native kit ships the
helper for this: `LegacyCredentialCleanup.deleteStored(keys:from:)`,
called once on upgrade with the app's legacy username/token keys.

## Settings UI

Platform-standard place: Cmd-comma Preferences on Mac, in-app
Settings on iOS. One grouped form, same order everywhere:

- Base URL field
- Port override field, placeholder showing the default port
- Resolved URL, muted mono, updating as fields change
- Password only (login, below) — no username field
- **Test Connection** and **Reset to Default** buttons
- Inline error text under the field that is wrong

No token field, in any app, ever. No third-party service token
either: tokens for outside services live on the server, which the
app already trusts; an app asking the user for one is a bug.

The v0.47.0 reference form is compile-verified on Mac (#16) and
on iOS (#17) — one cross-platform form, with only keyboard and
autocapitalization traits conditional on iOS.

## Validation

Trim whitespace and trailing slashes. A bare host assumes `https`;
an explicit scheme must be `http` or `https` and a host is required.
An optional path prefix is kept. Reject credentials, query, or
fragment in the base URL, and a non-numeric or out-of-range
(1–65535) override, with an inline error.
Invalid input never overwrites the last working configuration: save
only a config that resolves, keep the old one until then. Typing in
the form never retargets the live client before Save/Apply.

## Test Connection and Reset

Test Connection checks the *entered* values, not the saved ones, and
verifies this service's identity (its health answer): it never says
"Connected" on any HTTP answer, including a 401 or 404 from another
service. It reports the verified outcome (with signed-in state when
login applies) or the specific failure — wrong service, rejected
password, DNS, TLS, refused, timeout, or HTTP status. Failure text
is not muted. A spinner with no result is not a test. The reference
outcome is `ConnectionTestOutcome` in the native kit
(`verified` / `wrongService` / `passwordRejected` / `httpStatus` /
`network`), with `problem(for:)` mapping transport errors.
Reset to Default clears base URL and override back to unconfigured
plus the app default port, and signs out. It asks first; it is the
only destructive action on the screen.

## Login

One standardized login, same form and words in every app, web,
Mac, and iOS. Where a server requires login, it is password-only:
no username field in any app.

- Password field under the server fields, one **Sign In** button,
  **Sign Out** when signed in, signed-in state shown muted.
  Password field is a secure field with the platform
  password-manager affordance. In the reference form this is
  `ServerSettingsForm.Login`: an app passes it only when its
  server has login, and passes nothing (section hidden) when
  it does not.
- If the server API needs a username value, the client supplies
  the server's one fixed account username internally. It is never
  user input, never shown as an editable field, and any stored
  username preference from an older version is deleted on upgrade,
  like a stored token.
- The only exception: a server with multiple accounts the user
  must choose between. Then username plus password, identical on
  web, Mac, and iOS.
- App Review demo-account information, if ever needed, goes in
  App Store Connect review information and notes, noting the login
  is password-only. It is not a reason to add a username field to
  the app.
- The session credential the server returns (cookie or session token)
  is stored in the Keychain, never in user defaults, never logged,
  never shown. The password itself is not stored.
- Apps on the same server share the sign-in where the platform
  allows (app group / shared Keychain access group), so signing in
  once signs in the family. Where sharing is impossible, the form is
  still identical and pre-filled with the same base URL.
- A server that needs no login (trusted-network only) hides the
  login section entirely; it does not show a disabled form or invent
  a token to paste.
- Expired or rejected session: show the login form with the reason,
  keep local data visible read-only where safe, never silently retry
  forever or present stale data as current.

## Every network path, no bypass

API calls, image and media loads, uploads, downloads, background
refresh, widgets, and extensions all resolve through this one
configuration. Search the target for hardcoded hosts, ports, and URL
literals before shipping; the only literal allowed is the single
documented default port. A second app's port forced in code, a
report URL on a fixed port, a nick link built from a literal — all
bypasses, all bugs. Links the app opens are built from the resolved
base. Absolute URLs inside server payloads are data, not config, and
are used as sent.

Changing the server takes effect without reinstalling. Cached data
from the previous server is invalidated or clearly marked; it is
never shown as current data from the new server. Widgets and
extensions read the same stored config (app group), so they follow a
change without their own settings.

## Transport notes

`https` is the norm. Plain `http` to a local-network host needs the
platform's local-networking / ATS exception scoped as narrowly as
the platform allows, documented in the app, not a blanket
allow-arbitrary-loads. A TLS failure is reported as a TLS failure in
Test Connection, not retried over `http`.

## Acceptance

Fresh install prompts instead of failing silently; custom base URL
with default port works; explicit base-URL port works; override
beats both; invalid input is rejected without breaking the saved
config; Reset restores unconfigured-plus-default; Test Connection
reports success and each failure correctly; sign-in persists in
Keychain across relaunch; the login form is password-only, with no
username field outside the multi-account exception; a codebase
search shows no hardcoded bypass.
