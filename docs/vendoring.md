# Vendoring — pinned copies, synced, drift-checked

Apps do not import the design system at build time and never edit
its files locally. A web app vendors verbatim copies of the files
it uses — `tokens/tokens.css`, `embed/app-nav.js` where it cannot
load the shared embed from its serving host, the sync script
itself — under one contract, the same in every app:

1. **Tokens and shared files are edited only here.** A value that
   needs changing changes in the design system, gets a version
   bump, and reaches apps by sync. A hand edit to a vendored copy
   is drift, and the check below fails on it.
2. **Each app pins a version** in `design-system.json` at its
   root, mapping each vendored path in the app to its source path
   here:

   ```json
   {
     "version": "0.44.0",
     "files": {
       "public/tokens.css": "tokens/tokens.css",
       "public/app-nav.js": "embed/app-nav.js",
       "scripts/design-system-sync.mjs": "scripts/design-system-sync.mjs"
     }
   }
   ```

3. **One sync script, vendored too.** `scripts/design-system-sync.mjs`
   is copied into the app once and listed in the pin file, so it
   keeps itself current. From the app root:

   ```sh
   node scripts/design-system-sync.mjs            # copy + re-pin
   node scripts/design-system-sync.mjs --check    # fail on drift
   ```

   The design-system checkout is `--from <path>`, else
   `$DESIGN_SYSTEM_DIR`, else `../design-system` beside the app.
   Sync copies every listed file verbatim (creating directories)
   and updates the pin to the checkout's `package.json` version.
   `--check` copies nothing and exits 1, naming every missing or
   differing file and any pin drift — wire it into the app's test
   or CI command so drift cannot merge silently.

Adopting in an app that vendors tokens today: write
`design-system.json` with the paths it already uses, copy the
sync script in, run it once (this replaces the local tokens.css
with the canonical file at the pinned version — expect a real
diff where the copy had drifted; that diff is the point, review
it), add `--check` to the app's checks, and delete any older
per-app sync script or hand-maintained copy. Native apps vendor
`tokens/DesignTokens.swift` whole under the same pin; the file
carries its version (`DS.version`) and is never edited locally.

Version rules are in `docs/guidelines.md`: patch = token value
tweak, apps take it blindly; minor = additive, sync and skim;
major = rename/removal or rule reversal, audit before adopting.
The pin records which of those an app has taken.
