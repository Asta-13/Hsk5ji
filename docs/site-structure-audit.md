# HSK5ji site structure and cleanup notes

Last audited: 2026-12-17

## Runtime ownership

- `index.html`: primary PWA shell, static page structure, and page-level asset loading.
- `js/loader.js`: core dataset loading, optional translation loading, Supabase bootstrap, then loads `js/app.js`.
- `src/app/01-*.js` through `src/app/11-*.js`: source modules for the main application. They intentionally share one closure/scope.
- `js/app.js`: generated output only. Never hand-edit it; run `node scripts/build-app.mjs`.
- `sw.js`: offline cache manifest and cache version. Run `node scripts/sw-version.mjs` after runtime asset changes.
- `hsk4.html`, `hsk5.html`, `miku-laoshi.html`, `sentences.html`, `kanji.html`: separate feature entry points with their own scripts/styles.
- `css/style.css`: foundational app styling. `css/neo-ui.css` and the smaller feature/navigation stylesheets are ordered visual layers.

## Audit findings

- No unreferenced first-party JS or CSS assets were found in the runtime pages, loader, or service-worker manifest.
- No duplicate static HTML IDs were found on the primary runtime pages.
- No duplicate script or stylesheet includes were found within a runtime page.
- The two repeated local function names found by a simple scan (`step` and `add`) are nested/local helpers, not duplicate top-level implementations.
- Several CSS selectors occur in more than one stylesheet. These are cascade layers/feature overrides (for example the navigation and media-menu layers), so they must not be deleted solely because the selector repeats.
- Identical Git blob pairs are limited to the Android asset-links template/deployed copy and empty keep-files; these are intentional.

## Keep / remove policy

1. Keep features that have a distinct learning purpose or data contract; a similar-looking card is not proof of duplicated behavior.
2. Before removing a feature, trace its entry point, event handlers, profile/SRS writes, XP rewards, offline cache, and tests.
3. Remove a runtime asset only after confirming it is not referenced by HTML, dynamic loaders, feature code, or `sw.js`.
4. Keep generated assets synchronized from their source files.
5. Add regression tests for structural invariants instead of relying on manual visual inspection.

## Automated guard

`tests/site-structure-audit.test.mjs` checks unique page IDs, duplicate asset includes, generated bundle consistency, and first-party runtime assets that have no references.
