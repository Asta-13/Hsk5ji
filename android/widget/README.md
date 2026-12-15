# HSK5ji Native Android Home Widget

This is a native Android App Widget integrated into the Bubblewrap-generated TWA APK. It is intentionally kept outside the generated `android/app` directory so `bubblewrap update` does not overwrite the source.

## Included

- Responsive compact and wide layouts; Android users can resize the widget from 2×2 up to larger home-screen sizes.
- Daily Chinese word, pinyin, Mongolian meaning and an example sentence.
- **Мэдлээ** action increments a widget-local daily counter.
- **Давтах** opens the PWA flashcards route.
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

The “Өнөөдөр N үг тэмдэглэсэн” counter is **widget-local** and counts taps on “Мэдлээ”. It is not yet the learner's complete HSK5ji website/SRS progress because TWA web storage is sandboxed from native Android SharedPreferences. The widget does not claim to sync the website's full study history.

## Install and pin

1. Install the signed HSK5ji APK that contains the widget provider.
2. Long-press an empty area on the Android home screen.
3. Open **Widgets**, find **HSK5ji · Өдрийн үг**, then drag it onto the home screen.
4. Resize it to show the example sentence and the wider action row.

If the widget does not appear after installing an update, remove the old widget and add it again.
