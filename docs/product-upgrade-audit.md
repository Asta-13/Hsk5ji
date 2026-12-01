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
