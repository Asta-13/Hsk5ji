# Learning tools release notes

## Added in this release
- Word of the day: deterministically selects a translated word from the learner's current HSK level; displays Hanzi, pinyin, and Mongolian meaning.
- Pronunciation button: uses the browser's Chinese speech synthesis when available and degrades gracefully when unavailable.
- HSK vocabulary shortcut: opens the existing HSK vocabulary tab.
- Optional 25-minute focus timer: start, pause, resume, reset, and visible progress; completion is shown in the page without push notifications.

## Compatibility and data safety
- Uses existing CORE datasets already loaded by the app.
- Adds a one-time `hsk:data-ready` browser event after the loader has populated `window.DATA`.
- Does not read or write learner progress, auth state, Supabase records, or existing local-storage keys.
- The word selection changes daily and is deterministic for a given date and HSK level.
- Service worker cache version is incremented and the new script is included in the offline app shell.

## Existing functionality audit
The application already includes a substantial study plan, weekly progress chart, streak counter, flashcard modes, and an SRS scheduler (1, 3, 7, 14, 30, 60 day intervals). This release builds on those rather than creating competing progress stores or duplicating review logic.

## Validation boundary
Static asset/manifest/CSS checks and JavaScript syntax checks run in CI. Browser/device visual and speech-engine behavior still require manual verification on desktop Chrome, Android Chrome/TWA, and iOS Safari.

## Free offline sentence practice
- Uses the bundled Mongolian/Chinese examples data; no API key, external AI service, or paid endpoint is needed.
- Learners can reveal the stored example, write their own Chinese sentence, and run a transparent local check that the target word appears.
- This is a basic word-presence check, not an AI grammar assessment. No sentence is uploaded or stored.
- The daily vocabulary card waits for the app to render the learner's selected HSK level before choosing a word.

## Adaptive daily focus
- The Today view now prioritizes the learner's existing due mistake queue, then known-word SRS reviews, then personally added vocabulary reviews.
- It shows up to three words from the highest-priority queue and offers a one-tap shortcut into the existing practice flow.
- When no review is overdue, it recommends continuing in the learner's current HSK vocabulary level.
- It reuses the existing profile fields and review functions; it creates no second SRS, no duplicate mistake store, and no new learner-data schema.
- The recommendation is a transparent rules-based prioritizer, not an AI tutor or a claim of semantic/grammar evaluation.
- PWA cache version is incremented so returning users receive the updated app shell.

## HSK practice answer review
- Test results now include an expandable, question-by-question answer review for both word tests and mock exams.
- Each item shows the prompt, the learner's selected answer (or unanswered state), the correct answer, and the target Hanzi, pinyin, and Mongolian meaning.
- Mock-exam items retain their listening, reading, or vocabulary section labels.
- This is a transparent answer key and vocabulary explanation; it does not claim to provide full grammar explanations or reproduce an official HSK exam.
- No learner response history format or backend schema is changed.


## Guided daily active-recall and listening session
- Adds an optional guided 8-question session to Today: type five Hanzi from Mongolian meanings, then answer three listening-choice questions.
- Uses the learner's currently displayed HSK level and bundled vocabulary/translation data; no paid API or additional backend is required.
- Chinese audio uses browser SpeechSynthesis when available. If the device has no Chinese voice, the choices remain usable and the limitation is shown.
- Displays temporary recall/listening scores and elapsed time. Results are not saved to the learner profile, and no new SRS or progress store is created.
- Interface labels support Mongolian, English, Russian, and Japanese.
- Manual browser/TWA checks are still required for device speech support, keyboard behavior, and responsive layout.

## Measure-word (量词) trainer
- New Today card: 10-question multiple choice ("一 ＿ 书" → 本), covering 26 measure words and 105 common nouns.
- After every answer it shows the full phrase with pinyin (including the 一 tone change: yì běn, yí gè), a short Mongolian/English rule for the measure word, and an audio button (browser SpeechSynthesis).
- Where several measure words are natural (e.g. 一杯水 / 一瓶水), the alternatives are accepted and shown instead of being marked wrong. 个 is never offered as a distractor.
- A cheat sheet lists every measure word with its rule and example nouns.
- Mistakes are counted in one small local key (`hsk-measure-weak`); weak measure words appear more often in the next session. No profile, SRS, auth or Supabase data is touched.
- Data lives in `data/measure-words.json` (rows: `[hanzi, pinyin, mongolian, english, measure, [accepted alternatives]]`). Content should get a native-speaker review of the Mongolian wording.
- Files: `js/measure-words.js`, `data/measure-words.json`, card `#measureCard` in `index.html`, precache entries in `sw.js` (VER bumped).

## Confusable-words trainer (的/得/地, 在/再, 不/没 …)
- New Today card: 10 fill-in-the-blank sentences drawn from 19 groups of look-alike words (52 sentences in `data/confusables.json`).
- After each answer: the full sentence, a Mongolian/English translation, an audio button and the short rule for that group. Where two answers are natural (e.g. 会/能 for ability) the second is accepted and shown.
- A rule sheet lists all groups. Missed groups reappear more often via one small local key (`hsk-confusable-weak`).
- Item format: `[group, sentence-with-＿, options, answer, mongolian, english, [accepted alternatives]?]`.

## HSK exam countdown
- New Today card (`js/exam-goal.js`): enter the exam date → days/weeks left and a rough "new words per day" figure from the size of the level shown on Today. The figure assumes learning the level from scratch and says so on the card.
- One local key: `hsk-exam-date`.

## Note for future cards
`js/app.js` listens at `document` level for clicks on `[data-opt]` and `[data-clear]` (practice games and search-clear buttons). New standalone cards must use their own prefixed attributes (`data-mw-*`, `data-cf-*`, `data-eg-*`); a unit test enforces this.

## Game UI polish (mascot toast, question transitions)
- While a practice game or a story is open, Teacher Hanzi's speech bubble (`.hzbox`, the app's toast) appears under the score header instead of above the bottom dock, so it no longer covers answer buttons, the input field or the "Гарах" button. Needs `:has()` (iOS 15.4+/modern Android); older browsers keep the previous bottom position.
- Each new game question fades/slides in (`plQIn`) via CSS only: question nodes are re-created with `innerHTML`, so the animation restarts by itself. `:where()` keeps specificity at zero so the correct/wrong feedback animations (`.gpop`, `.gshake`) still win. All of this is disabled under `prefers-reduced-motion`.

## Номын OCR давхарга (хуудсаар үзэх горим)
- `tools/ocr_book.py` нь хуудсын зураг/PDF-ийг Tesseract (chi_sim)-ээр уншиж `ocr.json` үүсгэнэ; `library.json` дахь номын `"ocr"` талбарт зам/URL өгнө.
- Үзэгч дээр иероглифыг дарахад тодорч, доороос пиньинь, утга, 🔊, "Мөрийн пиньинь" (үг бүрийн дээр ruby) гарна. 🔍 хайлт нь толь + номын текст (хуудас руу үсрэх)-ийг хамт хайна.
- Одоогоор 中级综合 2 (227 хуудас) OCR хийгдсэн. Бусад ном алсын сангаас ирдэг тул өөрийн компьютер дээр скриптийг ажиллуулна.

## Hanzi card collection
Menu → "Хэнзний цуглуулга" (Ханз | Үг toggle): every character or word of the word bank as a rarity-coloured card (by HSK level). Tap a card: fly-in, 3D flip, sparkles, then details (meaning, parts, words containing it). Standalone: `js/hanzi-collection.js`, `css/hanzi-collection.css`. No profile/SRS/Supabase writes.
Search: the footbar search and "recent search" chips now open the collection with the query (exact match auto-opens its card; pinyin matches ignore tone marks). The old HSK vocabulary tab is temporarily hidden from the menu (`HIDE_OLD_BANK` in `js/hanzi-collection.js`; set to `false` to restore). Motion: staggered card entrance, view slide in/out, swipe or arrows slide between cards, detail rows rise in.
Reader: pressing Enter in the book reader's 🔍 box (or tapping a result row) opens the collection above the reader (z-index 400); Esc/× closes only the collection and the book stays open at the same page.
Navigation: inside a card, tap a character/part/word to open its card as a new stacked page (page-turn animation, stacked-card shadow, ‹ n back button; Esc also goes back one page). ☰ in the collection header closes it and opens the app menu; ↑ jumps to the top. Reader search panel restyled (top-docked, rounded, dark).

## Бусад PDF ном-ыг OCR хийх (амар арга)
1. Сайтын `tools/ocr.html` хуудсыг компьютер дээрээ нээнэ (жишээ нь `https://<сайт>/tools/ocr.html`). Python, Tesseract суулгах шаардлагагүй, бүгд браузер дотор ажиллана.
2. Номын дугаар (`library.json` дахь `n`)-ийг бичиж, тухайн номын бүх PDF хэсгийг чирж оруулна. Файлын нэр `_21-132.pdf` гэсэн төгсгөлтэй бол эхний хуудасны дугаарыг өөрөө таана, үгүй бол талбарт бичнэ.
3. Эхлүүл → дуустал хүлээж → «ocr.json татах». Дундаас зогсвол ахиц хадгалагдана.
4. Татсан файлыг `data/books/ocr/<n>.json` нэрээр хийж, `git add data/books/ocr && git commit && git push`.
5. Сайт PDF ном нээхдээ `data/books/ocr/<n>.json` байгаа эсэхийг өөрөө шалгаж, байвал иероглиф дарахад пиньинь, номын доторх хайлтыг идэвхжүүлнэ (`library.json`-д өөрчлөлт хэрэггүй; өөр газар байлгавал номд `"ocr"` талбар тавина).
Performance: the collection grid is windowed (only visible rows + buffer are in the DOM, ~50 cards instead of thousands; scrolling a 7400-word grid at 4× CPU throttle went from 617 ms worst frame / 20.7k nodes to 150 ms / 8.9k). Draw-search: after picking a hanzi in the "draw" dialog, a card strip (the char, the exact word, related words) appears; tapping a card or "See all" opens the collection above the dialog.
Draw-search candidates now show pinyin and a short meaning under each hanzi (HanziCollection.meta).

## Learning Lab localization polish
- The Today → Extra practice → Learning Lab menu now uses Mongolian-first names and descriptions for grammar practice, timed tests, learning analytics, and Teacher Hanzi.
- English, Russian, and Japanese labels/descriptions are localized consistently.
- This is copy-only: grammar questions, scoring, local result storage, learner progress, SRS, and backend records are unchanged.
- Regression tests verify all four locale dictionaries and the menu's use of localized strings.
