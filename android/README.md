# Android APK (TWA / Bubblewrap) — шууд тараах

Laptop дээр (Node 18+, JDK 17 хэрэгтэй; Bubblewrap Android SDK-г өөрөө татна):
```bash
npm i -g @bubblewrap/cli
cd android
bubblewrap init --manifest=https://asta-13.github.io/Hsk5ji/manifest.json   # асуултад twa-manifest.json-ийн утгыг ашигла
bubblewrap build        # → app-release-signed.apk  (keystore-ийг НУУЦЛАН хадгал, алдвал шинэчлэл гаргах боломжгүй)
bubblewrap fingerprint list   # SHA-256-г хуулж ав
```
## Digital Asset Links (заавал — үгүй бол апп дээр хаягийн мөр гарна)
TWA нь **домэйны root**-д `/.well-known/assetlinks.json` шаарддаг. `asta-13.github.io/Hsk5ji` нь project site тул
root нь `asta-13.github.io` нэртэй тусдаа репо дээр байх ёстой:
1. GitHub дээр `asta-13.github.io` нэртэй репо үүсгэнэ (Pages идэвхжүүл)
2. `.well-known/assetlinks.json`-д `assetlinks.template.json`-г SHA-256-аа тавьж хуулна
3. `https://asta-13.github.io/.well-known/assetlinks.json` нээгдэж байгааг шалгана
Өөрийн домэйн (жишээ нь hsk.mn) авбал энэ асуудал байхгүй.

## Тараах
APK-г GitHub Releases / өөрийн сайт дээр тавина. Утсанд "үл мэдэгдэх эх сурвалжаас суулгах"-ыг зөвшөөрнө.
Дараа нь Play Store-д гаргах бол Google Play Billing-ийг тусад нь хийх шаардлагатай.


## Бэлэн файлууд
`android/site-root/` — `asta-13.github.io` репод шууд хуулах файлууд (`index.html`, `.nojekyll`, `.well-known/assetlinks.json`).
`node android/make_assetlinks.mjs <SHA-256> <зам>` — fingerprint-ээс assetlinks.json үүсгэнэ.

## GitHub Actions-аар бүтээх (VPN/Google-д хандалтгүй үед)
`.github/workflows/build-apk.yml` — Actions → Build Android APK → Run workflow. Secrets: `ANDROID_KEYSTORE_B64`, `KEYSTORE_PASSWORD`. Дэлгэрэнгүйг `docs/premium-apk-setup-mn.md`-ээс үз.
