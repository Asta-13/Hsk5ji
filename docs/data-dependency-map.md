# Runtime data dependency map

Audit date: 2026-12-01
Branch: `upgrade/audit-performance-iphone`

This map traces the current `js/loader.js` CORE datasets into `js/app.js`. It is a static source audit, not a runtime test. Line numbers refer to the current branch and will move as the app changes.

## Dataset inventory and dependency

| Dataset | Current file size (characters) | Main consumers | Startup decision |
|---|---:|---|---|
| `HSKRAW` | not measured in this pass | HSK lookup, segmentation, daily word, games, chat, test mode, many screens | Keep in CORE. Widely shared. |
| `HSKMN_RAW` | not measured in this pass | Mongolian word lookup and book-word fallback | Keep in CORE. Required by most vocabulary screens. |
| `GRAM_RAW` | not measured in this pass | Grammar list and example sentence fallback (`exSent`) | Keep in CORE for now. |
| `LESSONS` | 24,348 | Beginner course rendering/progress; also contributes sentences to `exSent` | Keep in CORE for now. |
| `BKW_RAW` | 148,448 | HSK lookup fallback, Mongolian/English vocabulary maps | Keep in CORE. It is not isolated to the book screen. |
| `EXD` | 145,434 | AI teacher examples, sentence lookup, build/cloze games, mock exams, dictation exercise | Best future deferral candidate by size, but has multiple entry points. Requires an async feature-data gate before removal from CORE. |
| `SCN` | 21,133 | AI role-play/dialogue and dictation exercise scenario mode | Feature-specific, but smaller than EXD. Can be deferred with guarded role-play/dictation entry points. |
| `RAD` | 1,074 | Character decomposition/radical lookup | Too small to justify complexity. |
| `DCP` | 36,261 | Character decomposition fallback | Feature-specific, but not the first target; paired with RAD. |

Character counts above are UTF-8 decoded source string lengths returned by the repository file API, not compressed transfer sizes.

## Important call-site findings

- `EXD` is read dynamically from `DATA.EXD` in `exIdx`, `exFor`, `sbPool`, `clPool`, and `mockBuild`. The dictionary exercise also captures it in a local `EXD` variable around the dictionary feature. AI teacher flows call `exFor` from teach, examples, and translation-practice paths.
- `SCN` is used by AI role-play start/response flows and by the dictation exercise's scenario mode. The dictation code also captures it in a local variable.
- `RAD` and `DCP` are read by character decomposition rendering and its radical map. Their combined size is modest compared with examples and book vocabulary.
- `LESSONS` is not only used by the beginner-course tab: `exSent` also scans lesson sentences as a fallback.
- `BKW_RAW` participates in the general HSK lookup fallback and language-map construction, so it is not safe to load only when opening the book vocabulary screen.
- The HSK word list is used throughout chat, games, segmentation, lookup, daily word, and tests. It must remain available at startup.

## Recommended next implementation

1. Add a small, reusable feature-data loader that deduplicates concurrent requests, validates HTTP responses, stores resolved JSON in `window.DATA`, and exposes a promise per dataset.
2. Move only `EXD` out of the blocking startup set first. Keep its service-worker precache entry so a previously installed app can still access it offline.
3. Gate every feature entry that can read examples: AI teacher teach/examples/translation practice, build/cloze games, mock exam start, and dictionary exercise word mode. Show a brief loading state and retry on failure; do not silently run an incomplete quiz.
4. Do not move `SCN`, `RAD`, `DCP`, `LESSONS`, or `BKW_RAW` in the same change. Ship one dataset at a time and measure cold/warm startup before and after.
5. Add regression coverage for online first load, offline first load after SW install, AI teacher, build/cloze, mock exam, and dictionary exercise before removing EXD from CORE.


## Implementation status — EXD deferred

The first deferral is now implemented on the `perf/defer-examples-dataset` branch:

- `EXD` was removed from the blocking `CORE` map in `js/loader.js`.
- `window.ensureData('EXD')` deduplicates concurrent fetches, stores the resolved dataset in `window.DATA`, and clears failed promises to allow retries.
- HSK vocabulary, AI teacher examples/translation practice, build/cloze games, mock exams and word-based dictation request the dataset before using it.
- `EXD` was removed from the Service Worker install precache. A successful on-demand fetch is cached by the existing runtime cache strategy.
- `SCN`, `RAD`, `DCP`, `LESSONS` and `BKW_RAW` remain unchanged.

This reduces blocking application startup work; it does not yet claim a measured cold-start improvement. Verify first-load network bytes and timing on the same device/network, plus online and offline feature behavior, before merging.

## Explicit non-goals

- No Supabase request-flow, schema, authentication, or progress-storage changes.
- No changes to vocabulary or Mongolian learning content.
- No removal of service-worker precache resources until offline behavior is proven.
- No production deployment; changes remain on the draft PR branch until review and merge.
