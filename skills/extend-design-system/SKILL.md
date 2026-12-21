---
name: extend-design-system
description: Add or change a token, component, or rule in the design system itself.
---

# Extend the design system

- A new value is justified only when two surfaces need it or an
  existing token demonstrably cannot express the meaning.
- Add it to `tokens.json`, mirror in `tokens.css` and
  `DesignTokens.swift` (light and dark), run `npm run check`,
  show it in `examples/index.html`, and state its semantic rule
  in `docs/guidelines.md`. A token without a rule is a liability.
  If the native mirror cannot land in the same change, name
  the pending tokens in `scripts/check.mjs` (`nativePending`)
  and report the sync debt — never skip it silently.
- Version by the rules in guidelines: patch = value tweak,
  meaning unchanged (apps take blindly); minor = new
  token/component/rule or clarification, additive; major =
  rename/removal, meaning change, or rule reversal (apps audit
  before adopting, one at a time, verified in render).
- This repo is public: no hostnames, addresses, personal data,
  instance values, or app-internal URLs in code, docs, or examples.
