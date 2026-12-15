# HSK5ji regression checklist

Use this checklist before merging changes that affect startup, navigation, data, PWA, or authentication. Record device/browser, commit SHA, and pass/fail.

## Startup and core learning
- [ ] Open the GitHub Pages URL in a fresh browser session; loading screen disappears.
- [ ] Open again with network disabled after one successful online visit; app shell and core learning screens still open.
- [ ] Change language to Mongolian, English, Russian, and Japanese; verify the selected language persists after reload.
- [ ] Open HSK vocabulary at several levels; verify Hanzi, Pinyin, tone colors, and Mongolian meanings.
- [ ] Open grammar and examples; confirm content renders and no blank/undefined fields appear.
- [ ] Reload while a dataset request is blocked or offline; error and retry behavior is understandable.

## Navigation and shell UX
- [ ] Search the menu by Mongolian, English, Russian, and Japanese tab labels; clear search and verify all permitted tabs return.
- [ ] Use `/` outside a form to focus global search; verify it does not interfere with typing in inputs or textareas.
- [ ] Use Ctrl/Cmd+K to open the menu; Escape and the close control behave as expected.
- [ ] Scroll down and use the back-to-top control; confirm it stays above the bottom quick bar and respects reduced motion.
- [ ] Toggle network offline/online; status message appears, then clears on reconnection without blocking app use.
- [ ] On desktop (960px+), inspect the Today dashboard two-column layout; on narrow screens it returns to one column.
- [ ] Confirm menu search, status message, and back-to-top labels follow the selected app language.

## Visual design and typography
- [ ] Confirm Mongolian Cyrillic text renders without missing glyphs in headings, buttons, cards, and form controls.
- [ ] Confirm Chinese Hanzi, Pinyin, and Mongolian meaning each use readable, distinct font styles.
- [ ] Inspect dark default palette for readable contrast; check light palette if `data-theme=light` is enabled.
- [ ] Check that no text, badges, buttons, or card content is clipped at 320px, 375px, 768px, and desktop widths.
- [ ] Verify new Neo UI stylesheet loads on a fresh install and after service-worker update; test offline after one successful visit.

## Account and persistence
- [ ] Guest mode and sign-in flow work.
- [ ] Refresh after changing a learning preference; preference remains.
- [ ] Verify progress/streak values remain correct after reload and on a second device where sync is expected.
- [ ] Password reset and sign-out still work.

## Mobile and iPhone PWA
- [ ] Test iPhone Safari in portrait and landscape at narrow widths.
- [ ] Add to Home Screen and launch standalone; confirm app title/icon and no browser-only layout assumptions.
- [ ] Check top/bottom safe areas, fixed navigation, keyboard overlays, dialogs, and scroll position.
- [ ] Test audio playback and any media seeking; verify service worker does not break Range requests.
- [ ] Test offline launch, then reconnect and confirm updated content becomes available.

## Android TWA and release safety
- [ ] Existing Android TWA opens the intended /Hsk5ji/index.html path without browser chrome.
- [ ] Verify Digital Asset Links and signing fingerprint remain unchanged.
- [ ] Confirm manifest, package ID, start URL, and icons are not unintentionally altered.

## Performance measurements
- [ ] Record cold-start and warm-start time on the same device/network.
- [ ] Record initial network requests and total transferred bytes.
- [ ] Compare before/after using the same browser, cache state, and connection.
- [ ] Confirm feature-specific datasets are not downloaded earlier than required after any lazy-loading change.

## HSK 3.0 speaking practice
- [ ] HSK4 speaking practice has 2 listen-and-retell tasks, 1 picture-description task, and 2 question-answer tasks.
- [ ] HSK5 speaking practice has the same 3-section / 5-task structure.
- [ ] Preparation and response timers add up to the displayed 20-minute (HSK4) / 23-minute (HSK5) duration.
- [ ] Browser TTS is clearly labeled as synthetic, not official exam audio.
- [ ] Microphone permission denial is handled without blocking practice.
- [ ] Recordings can be replayed locally and are not uploaded; microphone tracks and object URLs are cleaned up on exit.
- [ ] Speaking page, styles, and datasets load after one successful online visit when offline.

## Merge gate
- [ ] GitHub Actions content and PWA shell checks pass on the latest PR head SHA.
- [ ] Static shell QA confirms local assets, manifest icons, standalone metadata, viewport safe-area support, and CSS structure.
- [ ] No console errors or unhandled promise rejections in core flows.
- [ ] No unreviewed content rewrite or deletion.
- [ ] PR diff reviewed; production branch unchanged until explicit merge.

## Miku Laoshi knowledge-base checks
- [ ] Open Miku Laoshi with the local Ollama API online and verify HSK vocabulary and Mongolian dictionary load before asking a question.
- [ ] Search an HSK word, grammar pattern, book word, radical, course lesson, and OCR page; confirm the source label matches the data used.
- [ ] Temporarily block a required dictionary request; verify the UI reports the missing knowledge base rather than silently answering without site data.
- [ ] Confirm browser requests to the AI API remain on localhost and no voice/text is sent to a third-party endpoint.
- [ ] Open Miku Laoshi once online, then verify its page, styles, and engine are available offline.

## HSK4 navigation
- Switch through all six HSK4 sections, then use in-card back actions to return to vocabulary.
- Confirm the visible selected tab always matches the rendered section.

## First ten beginner lessons
- Review lesson titles, Mongolian explanations, Hanzi, pinyin, and meanings.
- Check tone examples, initials/finals, core vocabulary, stroke-order guidance, colour words, and family-side distinctions.
- Confirm no empty or duplicate Hanzi entries appear within a lesson.

## First ten HSK5 grammar patterns
- Check the Mongolian meaning and example translation for 宁可……也不……, 何况, 甚至, 未必, and 难怪.
- Confirm each HSK5 grammar row has five non-empty fields and the first ten entries remain parseable.

## First ten HSK5 vocabulary entries
- Confirm each entry has Hanzi, pinyin, a Mongolian gloss, and a Chinese/Mongolian example pair.
- Check that examples contain the target word and the translation preserves the intended usage.
