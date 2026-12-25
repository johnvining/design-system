# Native kit example

The reference Swift implementation of the design-system native
kit pieces that every app vendors:

- `ServerConfig.swift` — `ServerURLConfig`, the one server
  configuration model (base URL + optional port override,
  precedence override > base port > app default > scheme
  default, validation, unconfigured semantics). Mirrors
  `model/server-url.mjs`; see `docs/server-url.md`.
- `ServerSettingsForm.swift` — the standard grouped settings
  form (derived-port line, inline validation, Test Connection,
  Reset to Default) and `DesignSystemGallery`, a token and
  component gallery to render narrow/wide in the OS light and
  dark appearance before shipping an adoption.
- `DesignTokens.swift` — the vendored token mirror (copy of
  `tokens/DesignTokens.swift`, version-pinned).

Build: `swift build --package-path examples/native` (macOS),
or `xcodebuild build -scheme DesignSystemNativeExample
-destination 'generic/platform=iOS'` inside this directory.
