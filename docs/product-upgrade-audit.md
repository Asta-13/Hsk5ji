# HSK5ji product audit and upgrade roadmap

Audit date: 2026-12-01
Scope: repository structure, startup loading, cache, mobile/PWA and content reliability. This is an initial static audit, not a runtime benchmark.

## Findings

- The application is a GitHub Pages PWA with a vanilla JS frontend and Supabase.
- `js/app.js` is about 440 KB and `css/style.css` about 111 KB. Both merit modularization/minification later, with regression tests.
- `js/loader.js` loads core JSON files in parallel at startup. Some large resources are loaded even when the user may not immediately need those features.
- Core JSON payloads include examples, vocabulary, book vocabulary, translations, grammar and character data; the translation files alone can be sizable.
- `sw.js` uses a cache-first/stale-while-revalidate-like strategy and maintains a cache version. Cache invalidation and offline behavior must be tested carefully.
- The existing Android TWA workflow and Digital Asset Links were recently fixed. Avoid changes that break them.
- iPhone Safari needs a targeted PWA review: Apple touch icon, standalone experience, safe-area layout, persistence, audio and service-worker compatibility.

## Upgrade principles

1. Protect the working production site and Android build.
2. Make small changes, validate each, and keep rollback paths.
3. Do not delete files based only on size or apparent unused status.
4. Prioritize factual correctness and Mongolian content quality.
5. Treat generated learning content as reviewable: check duplicates, schema, Pinyin, translations, example sentence plausibility and HSK level.
6. Keep costs low: prefer curated/cached content and deterministic tools before expensive AI calls.

## Roadmap

### A. Performance and stability
- Measure and profile startup requests and loading time.
- Load feature-specific datasets only when needed; investigate safely without breaking global app assumptions.
- Improve cache versioning and failure/retry UX.
- Review PDF, font and media loading.
- Add lightweight diagnostics and regression checklist.

### B. iPhone PWA
- Review Apple touch icon and metadata.
- Check standalone mode, safe-area insets, responsive screens, audio and offline support.
- Test install instructions for Safari Add to Home Screen.

### C. Content QA
- Define consistent schemas for vocabulary, grammar, example sentences and translations.
- Add scripts for duplicate detection and structural validation.
- Create a review workflow and correct errors in batches.

### D. Premium product
- Build clear free/premium value: smart review, full mock exams, progress analytics and tailored practice.
- Avoid making core learning content misleadingly paywalled.
- Ensure premium state and billing/security flows are checked before UI changes.

## Initial high-priority risks
- Startup payload and network dependency may slow mobile users.
- Large monolithic frontend files make regressions harder to diagnose.
- Existing cache may serve old versions until updates propagate.
- Content quality needs systematic validation rather than manual spot checks alone.

## Follow-up inspection (2026-12-01)

- The loader currently requests the full CORE map before app.js starts: HSK words, Mongolian translations, grammar, lessons, examples, book vocabulary, scenarios, radicals, and decomposition data.
- The loader explicitly exposes HSKRAW and DATA globals because the monolithic app.js reads global datasets. Moving any one dataset behind a lazy loader without tracing every read site risks runtime regressions; do not split CORE until dependencies are mapped and tested.
- English/Russian/Japanese translation JSON files are already deferred unless the saved language preference requires them. Preserve this behavior.
- The service worker precaches CORE during install and optionally caches the three large translation files. Audio/video extensions bypass the service worker to preserve iOS Range requests. Do not change media handling casually.
- The service-worker cache version is hsk-v102. Any future change to its precache list or caching semantics should increment VER and be tested online/offline on iOS Safari and Android TWA.
- The QA workflow completed successfully for the strengthened checker commit (run #2). This verifies structural checks only; it is not a linguistic review or device test.
- A manual release regression checklist is now available at docs/regression-checklist.md.

## Safe next optimization sequence

1. Instrument startup in a development-only branch to measure request count, transferred bytes, and time-to-ready on cold/warm cache.
2. Map each CORE dataset's read sites in app.js before considering lazy loading.
3. Start with a low-risk, isolated resource (for example a feature-only dataset) only if all accesses can be guarded and a fallback is provided.
4. Test guest/auth, each feature, offline launch, language switching, iOS media, and Android TWA against the checklist.
5. Merge only after CI and manual regression checks pass.


## Performance profiling helper (2026-12-01)

- Added `tools/performance-audit.js`, a read-only DevTools helper that summarizes Navigation Timing, Paint Timing, visible resource count, reported transfer/body sizes, service-worker control, and the largest resources.
- Added `docs/performance-profiling.md` with repeatable cold/warm test steps, interpretation notes, and a test-record table.
- The helper is intentionally not loaded by `index.html` and does not change production behavior, local storage, service-worker caches, or user progress.
- Transfer sizes reported by the Performance API may omit cross-origin bytes or show zero for cache hits; cross-check with the DevTools Network panel.
- No runtime optimization has been applied yet. First collect comparable measurements, then target the actual largest startup costs.

## Visual and mobile polish (2026-12-01)

- Added a restrained responsive design layer: more consistent card rhythm, subtle elevation, a highlighted daily-study hero, clearer focus states, and touch-friendly interaction feedback.
- Adjusted sticky header positioning and bottom quick-bar positioning to respect iPhone safe-area insets.
- Preserved the existing dark-mode variables, app navigation, content markup, and Android TWA metadata.
- Reduced the Google Fonts stylesheet from five families to three by removing Noto Serif SC and Noto Sans JP web-font downloads. Added system CJK font fallbacks so Chinese/Japanese text still renders using available platform fonts.
- This is a source-branch change only. The live GitHub Pages site and Android package remain unchanged until the PR is reviewed and merged.
- Visual checks still required on iPhone Safari (browser and standalone), Android Chrome/TWA, desktop Chrome, and dark mode. Compare the Google Fonts CSS transfer size in DevTools before/after; actual savings depend on browser/font subset negotiation and cache state.



## Runtime dataset dependency map (2026-12-01)

- Added `docs/data-dependency-map.md` with the current CORE dataset inventory, source call sites, decoded source character counts, and a safe deferral order.
- The strongest candidate is `EXD` (`data/examples.json`, 145,434 decoded characters): it supports AI teacher examples, build/cloze games, mock exams, and dictation. Its multiple entry points mean it cannot simply be removed from CORE without async gates.
- `SCN` is also feature-specific (21,133 characters), but smaller. `RAD` is only 1,074 characters; moving it alone would not justify extra complexity. `DCP` is 36,261 characters and paired with decomposition.
- `LESSONS` also feeds the sentence fallback used by `exSent`; `BKW_RAW` is used by general HSK lookup and translation maps. Keep both in CORE.
- No runtime loading behavior changed in this pass. The next implementation should defer only EXD, keep its service-worker precache entry, and add loading gates at every feature entry point before changing the startup set.
- This dependency map is static source analysis; it does not replace online/offline feature testing or cold/warm measurements.


## Advanced shell UX and responsive layout (2026-12-01)

- Added `js/shell-enhancements.js` as a separate, self-contained shell layer; it does not modify authentication, Supabase, learning progress, or core app state.
- Added searchable menu navigation. Filtering uses a dedicated CSS class rather than toggling the app's `hidden` attributes, so owner-only and other app-controlled hidden tabs cannot be exposed by search.
- Added localized menu-search, network status, and back-to-top labels for Mongolian, English, Russian, and Japanese. The helper follows language changes from the existing selector.
- Added an informational online/offline status banner; it does not block app use or claim that uncached resources work offline.
- Added `/` to focus global search and Ctrl/Cmd+K to open the existing menu. Inputs and textareas are excluded from the slash shortcut.
- Added a floating back-to-top control that respects `prefers-reduced-motion` and iPhone safe-area insets.
- Added a two-column desktop layout for the Today dashboard at 960px and above; mobile and tablet retain the existing single-column flow.
- Extended the regression checklist for keyboard shortcuts, menu filtering, network transitions, desktop layout, and language changes.
- CI now checks the new script's expected features and runs `node --check` for JavaScript syntax.
- No changes to the service-worker cache version, Supabase request flow, account state, progress persistence, manifest, Android package ID, or production branch.
- Latest PR CI run #31 completed successfully, including content QA, PWA shell QA, and JavaScript syntax check. Manual visual/device regression remains outstanding.


## Neo futuristic redesign (2026-12-01)

- Added `css/neo-ui.css` as a separate visual-system layer after the existing application stylesheet. Existing learning markup and app event handlers remain intact.
- Reworked the shell into a dark, high-contrast navy interface with cyan/violet accents, subtle grid lighting, glass navigation, consistent card surfaces, responsive spacing, and clearer control states.
- Replaced the fragile Hanzi font fallback chain with a broader platform-aware CJK stack including Microsoft YaHei, PingFang SC, and Noto Sans CJK SC, while keeping separate body, display, and Hanzi font roles.
- Added an explicit `:root[data-theme="light"]` palette for a light theme if the app or user sets it; the default new visual direction is dark.
- Improved desktop width and dashboard/word-panel composition while preserving the existing mobile navigation, iPhone safe-area offsets, and Android TWA markup.
- Added the new stylesheet to the service-worker precache and incremented its cache version to `hsk-v103` so returning PWA users can receive the updated design.
- CI now checks the new stylesheet, font fallback stack, balanced CSS braces, and service-worker precache/version.
- This redesign is isolated on `upgrade/neo-futuristic-redesign`; production is not changed until review and merge. Real-device rendering checks are still required.


## Follow-up audit (2026-12-15)

### Repository and automation
- Main branch contained 667 tracked files at the time of review.
- The latest main commit's reported GitHub Actions checks were green: deploy/build, content validation, dataset QA, service-worker sync, and scheduled words workflow.
- Two older pull requests were not safe to merge as-is: the HSK4 UI branch had diverged from main and was not mergeable; the Miku knowledge-base branch was 30 commits behind and failed the service-worker hash regression test. Their relevant changes were ported onto a fresh branch and are being revalidated.
- Miku's expanded local knowledge index uses HSK vocabulary, Mongolian translations, book vocabulary, grammar, grammar translations, course lessons, radicals, OCR pages, and library metadata. Required HSK/Mongolian files now fail visibly instead of silently allowing an empty knowledge index.
- Miku's page, CSS, and engine are added to the service-worker core asset list. Large OCR/library JSON is fetched on demand and cached by the existing same-origin runtime strategy rather than increasing initial install payload.

### Supabase read-only audit
- Project status: ACTIVE_HEALTHY; PostgreSQL 17.11.
- All 15 public tables reported RLS enabled.
- The current Security Advisor reported three callable SECURITY DEFINER RPCs (claim_premium_trial, is_admin, join_class) and leaked-password protection disabled. The inspected function bodies check auth.uid() and set an empty search_path; these RPCs are part of the app's intended authenticated flows, so they were not revoked blindly.
- The current Performance Advisor reported two unused indexes (push_subs_uid_idx, tasks_class_id_idx). They are informational candidates only; no index was dropped.
- No production schema, policies, grants, account settings, or user records were modified.

### Limits of this audit
- Static repository tests and Supabase advisors do not replace browser/device testing. iOS Safari, Android TWA, microphone permissions, and actual local Ollama connectivity still require manual verification using the checklist.
- Automated Mongolian QA checks coverage, encoding, and known regressions; it does not certify every translation as linguistically perfect.

- Final PWA cache hash after the HSK4/Miku asset updates: hsk-1aaa3f5d; the generated-asset sync workflow completed successfully.


## PWA install polish follow-up (2026-12-15)

- Static inspection found the Web App Manifest still used the legacy blue `#1F3F8F` for install splash and browser theme, while the current app shell declares `#081321`.
- Updated manifest `background_color` and `theme_color` to match the current HTML theme-color.
- Added regression coverage that checks manifest/app theme consistency, standalone mode, Mongolian locale, app scope, and existence of every manifest and shortcut icon.
- Corrected literal escaped newline sequences in the visual-design section of `docs/regression-checklist.md`, restoring the checklist as separate readable items.
- These changes affect install metadata and QA documentation only; no learning data, user progress, authentication, Supabase schema, Android package identity, or media behavior was changed.
- Real iOS/Android install splash appearance still requires device testing.
