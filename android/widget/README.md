# HSK5ji Native Android Home Widget

This is a native Android App Widget integrated into the Bubblewrap-generated TWA APK. It is intentionally kept outside the generated `android/app` directory so `bubblewrap update` does not overwrite the source.

## Included

- Responsive compact and wide layouts; Android users can resize the widget from 2×2 up to larger home-screen sizes.
- Daily Chinese word, pinyin, Mongolian meaning and an example sentence.
- **Мэдлээ** immediately advances the widget to the next word, then opens the PWA to grade the previous word as known in the canonical SRS profile.
- **Давтах** keeps the current word visible, grades it as missed, and opens the Flashcards / review area.
- Widget grading is passed through a one-shot deep-link payload and consumed by the same SRS logic used by website Flashcards.
- The feed and current index are cached locally, so next-word navigation also works when the feed has already been downloaded.
- Refresh action fetches the latest JSON feed; last successful word remains available offline.
- Inexact periodic refresh is scheduled every 12 hours. Android controls the exact execution time to preserve battery.

## Data feed

The feed is served from:

`https://asta-13.github.io/Hsk5ji/data/widget/daily.json`

It is intentionally small and public so the widget can refresh without authentication. Keep the `schema: 1` structure and provide `word`, `pinyin`, and `mn` for every entry. Example fields are optional.

## Build integration

From the `android/` directory, after Bubblewrap generates or updates its Android project:

```sh
node ./integrate-widget.mjs
bubblewrap build --skipPwaValidation --manifest=./twa-manifest.json
```

The script copies Java and Android resources into the generated app and registers the AppWidgetProvider in AndroidManifest.xml. It is idempotent and refuses to overwrite a resource with different content.

The GitHub Actions APK workflow performs this integration automatically after `bubblewrap update`.

## Progress scope (important)

The widget does not read Android SharedPreferences as if they were browser storage. Instead, each grading action opens the verified TWA with a short-lived URL payload (`widget=grade`, word, grade). The web app validates the word against its HSK dictionary, applies the grade through the existing SRS functions, flushes the profile, and removes the payload from browser history. If the app is offline, the grade cannot be committed until the site can load; the widget keeps its daily word cached and remains usable for opening the app.

## Install and pin

1. Install the signed HSK5ji APK that contains the widget provider.
2. Long-press an empty area on the Android home screen.
3. Open **Widgets**, find **HSK5ji · Өдрийн үг**, then drag it onto the home screen.
4. Resize it to show the example sentence and the wider action row.

If the widget does not appear after installing an update, remove the old widget and add it again.
