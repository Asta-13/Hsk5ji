# HSK 5жи — HSK шалгалтын бэлтгэлийн сайт

GitHub Pages + Supabase дээр ажилладаг PWA (vanilla JS).

## Android апп (TWA)

[![Latest Android APK](https://img.shields.io/github/v/release/Asta-13/Hsk5ji?label=Android%20APK&display_name=tag)](https://github.com/Asta-13/Hsk5ji/releases/latest)

- **[Хамгийн сүүлийн APK татах](https://github.com/Asta-13/Hsk5ji/releases/latest/download/app-release-signed.apk)** — энэ холбоос шинэ хувилбар бүрээр автоматаар хамгийн сүүлийн APK-г татна.
- [Бүх хувилбар / Release history](https://github.com/Asta-13/Hsk5ji/releases)

<!-- APK-LATEST-RELEASE:START -->
**Сүүлд нийтэлсэн build:** Одоогоор бүртгэгдээгүй. Build Android APK workflow-г publish=true тохиргоотой ажиллуулахад энд автоматаар шинэчлэгдэнэ.
<!-- APK-LATEST-RELEASE:END -->

APK-г Android утсандаа суулгасны дараа Home Screen дээр удаан дарах → **Widgets** → **HSK5ji** хэсгээс widget-ээ сонгоно.

## Бүтэц
| Зам | Юу вэ |
|---|---|
| `index.html`, `css/`, `js/` | Сайтын код (`js/app.js` үндсэн, `js/loader.js` өгөгдөл ачаалдаг) |
| `src/app/` | **`js/app.js`-ийн эх код** (11 хэсэг). Үүнийг засаад `node scripts/build-app.mjs` ажиллуулна, `js/app.js`-ийг шууд бүү засаарай |
| `sw.js` | Service worker. Код өөрчилсний дараа `node scripts/sw-version.mjs` ажиллуул (VER хэшээс автоматаар) |
| `data/hsk-words.json` | HSK 1-6 үгс; `hsk-mongolian.json`, `hsk-translations.json` орчуулга |
| `data/book-words.json` | Сурах бичгийн нэмэлт 1836 үг (初/中/高) — **гараар засахгүй**, доорх скриптээр үүснэ |
| `data/books/library.json` | PDF номын сан (Hugging Face `Byambaa13/Library`) |
| `tools/` | Туслах скриптүүд (сайтад ачаалагдахгүй) |
| `Reel/`, `media/`, `video/`, `.github/workflows/` | Instagram bot, медиа, автомат ажлууд |

## Сурах аргууд
- **听写 (Audio dictation):** үгийг зөвхөн аудиогоор сонсоод ханзыг өөрөө бичнэ. Дахин сонсох, Enter-ээр шалгах, зөв хариултаар SRS ахиулах, алдаатай үгийг давталтад оруулах боломжтой.

## Сурах аргууд
- **Story-based learning:** HSK 1–3 түвшний 3 богино түүх уншиж, пиньинь/орчуулгыг нээж харах, өгүүлбэрийг сонсох, шинэ үгээ SRS-д бүртгэх, ойлголтын асуултад хариулах боломжтой. Ахиц төхөөрөмж дээр хадгалагдана.

## tools/
- `tests/basic.test.mjs` — `node --test tests/basic.test.mjs` (CI: Tests workflow)
- `import_book_words.py` — ном (PDF)-оос OCR-ээр шинэ үг гаргана (laptop дээр; Tesseract хэрэгтэй).
- `book-data/` — гаргасан үгсийн эх сурвалж (ном/хэсэг бүрээр JSON). Орчуулга засах бол энд.
- `build_book_words.py` — `book-data/` → `data/book-words.json` (HSK-д байгааг давхарлахгүй).
  `python tools/build_book_words.py`
- `source-pdfs/` — OCR-д ашигласан эх PDF-үүд.
- `make_library.py`, `merge_examples.py` (+ `ex_batch*.txt`) — номын сан, жишээ өгүүлбэр нэгтгэх.

## Үг засах/нэмэх урсгал
0. Код засвал: `src/app/*.js` засаад `node scripts/build-app.mjs` ажиллуул
1. `tools/book-data/<ном>/lesson-XX.json` засна
2. `python tools/build_book_words.py`
3. `node scripts/sw-version.mjs` ажиллуулж `sw.js`-ийн `VER`-ийг шинэчлээд commit/push (CI шалгана)

## Хувилбар · Холбоо барих
Today доод талын «Холбоо барих · Хувилбар» карт. Админ нэвтэрсэн үед тэнд шууд имэйл, хувилбар, тайлбарыг засна (Supabase `site` хүснэгт, id=`about`).
Код дахь анхны утга: `APP_VER`, `CONTACT_MAIL` (app.js). Шинэчлэлт гаргахад `sw.js`-ийн `VER`-ийг нэмнэ.
> Баталгаажуулах захидлыг илгээгч (Supabase Auth) нь Supabase → Authentication → SMTP Settings дээр тохирно (код биш).

## Хэмжих үг (量词)
Today дээрх «Хэмжих үгийн дасгал» карт. Өгөгдөл: `data/measure-words.json` (`[иероглиф, пиньинь, монгол, англи, хэмжих үг, [зөвшөөрөгдөх бусад]]`), код: `js/measure-words.js`. Үг нэмэхдээ мөр нэмээд `node --test tests/basic.test.mjs`, `node scripts/sw-version.mjs` ажиллуул.

## Номын сан
PDF-үүд Hugging Face дээр. Сайт дотор `js/vendor/pdf.min.js` (PDF.js)-ээр хуудас хуудсаар нь унших; алдаа гарвал iframe руу буцна.

## Дүрэм (语法) нэмэх
`data/grammar.json` — мөр бүр `түвшин|хэв маяг|монгол утга|жишээ|жишээний орчуулга`.
Сурах бичгийн 综合注释 / 语言点-аас түүх: `python tools/import_book_grammar.py --level 中级` → `tools/book_grammar/ALL_grammar.txt`-г Claude-д өгч цэвэрлүүлж нэмүүлнэ.
