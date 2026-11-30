# Premium PDF номын сан + Android APK — таны хийх алхмууд

Энэ заавар нь laptop дээр хийх зүйлсийг дарааллаар нь тайлбарласан. Код талыг (Worker, reader, скрипт, TWA тохиргоо) аль хэдийн repo-д оруулсан. Танд дутуу байгаа нь **өөрийн акаунт, PDF файл, түлхүүр** — үүнийг л та хийнэ.

Нийт хугацаа: ойролцоогоор 1.5–2 цаг (PDF татах/шахах/оруулах хугацаа интернетийн хурднаас хамаарна).

---

## 0. Урьдчилсан бэлтгэл (нэг удаа)

| Юу | Яагаад | Шалгах команд |
|---|---|---|
| **Git** | repo-г татах | `git --version` |
| **Node.js 18+ (LTS)** | wrangler, bubblewrap | `node -v` |
| **Ghostscript** | PDF шахах | `gs --version` |
| **JDK 17** | APK бүтээх | `java -version` |
| **Python 3** | HF-ээс татах (заавал биш) | `python --version` |

Суулгах:
- Windows: `winget install ArtifexSoftware.GhostScript` ба `winget install EclipseAdoptium.Temurin.17.JDK` (тус тусад нь; Git, Node нь суусан бол алгас). Суулгасны дараа терминалаа хаагаад **дахин нээ** (PATH шинэчлэгдэнэ)
- macOS: `brew install git node ghostscript openjdk@17`
- Linux: `sudo apt install git nodejs npm ghostscript openjdk-17-jdk`

Repo-г laptop дээрээ татна:
```bash
git clone https://github.com/Asta-13/hsk5ji
cd hsk5ji
```

> Windows дээр `.sh` скриптүүд ажиллуулахад **Git Bash** (Git-тэй хамт суудаг) ашигла.

---

## 1. Cloudflare акаунт + R2 + Worker

### 1.1 Акаунт
1. https://dash.cloudflare.com руу орж үнэгүй акаунт нээнэ.
2. Зүүн цэсээс **R2 Object Storage** → **Enable R2** дарна.
   - R2 нь үнэгүй хэмжээтэй (10 GB хадгалалт, сард 1 сая уншилт, **татах хөлс 0**) боловч идэвхжүүлэхэд **карт хүсэж магадгүй**. Хэмжээнээс хэтрэхгүй бол төлбөр гарахгүй. 1.5 GB таны хувьд хэмжээний дотор.

### 1.2 Wrangler (Cloudflare-ийн CLI)
```bash
npm i -g wrangler
wrangler login          # хөтөч нээгдэнэ, зөвшөөрнө
wrangler whoami         # нэвтэрсэн эсэхээ шалгана
```

### 1.3 Bucket үүсгэх
```bash
wrangler r2 bucket create hsk-library
```

### 1.4 Worker-ийг гаргах
```bash
cd worker
wrangler deploy
```
Төгсгөлд ийм хаяг хэвлэнэ:
`https://hsk-library.<таны-subdomain>.workers.dev`
→ **Үүнийг хуулж ав** (4-р алхамд хэрэгтэй).

Анх удаа гаргахад Cloudflare `workers.dev` subdomain сонгуулна — дурын нэр өгч болно.

### 1.5 `wrangler.toml` шалгах
`worker/wrangler.toml` доторх:
- `ALLOWED_ORIGIN = "https://asta-13.github.io"` — сайтын домэйн. Өөр домэйн (жишээ нь өөрийн домэйн) нэмбэл таслалаар тусгаарлан нэмнэ: `"https://asta-13.github.io,https://hsk.mn"`. Өөрчилсний дараа дахин `wrangler deploy`.
- `FREE_KEYS` — нэвтрэлтгүй, үнэгүй нээгдэх файл. Одоо `1. 初级综合 1_part1_21-132.pdf`. Нэр нь R2 дээрх нэртэй **үсэг үсгээрээ ижил** байх ёстой. Хэд хэдэн файл бол `|`-ээр тусгаарла.

---

## 2. PDF-ээ татах → шахах → R2 руу оруулах

### 2.1 Hugging Face-ээс татах
Таны dataset: `Byambaa13/Library`.
```bash
pip install -U huggingface_hub
huggingface-cli download Byambaa13/Library --repo-type dataset --local-dir ./pdfs
```
(Хэрэв файлууд өөр дээрээ бий бол энэ алхмыг алгас.)

`tools/source-pdfs/` доторх PDF-үүд OCR-д ашигласан эх хувь. Номын сангийнх нь тэднээс өөр — `data/books/library.json`-ийн `parts[].f` талбарт бичигдсэн нэрүүдээр нь татна.

### 2.2 Шахах
```bash
cd ..                                   # repo-ийн root руу
bash tools/compress_pdfs.sh ./pdfs ./pdfs-small
```
Скрипт файл бүрийн өмнөх/дараах хэмжээг хэвлэнэ.
- Үр дүн хэт бүдэг байвал: `bash tools/compress_pdfs.sh ./pdfs ./pdfs-small 170` (DPI-г нэмнэ, 130 → 170).
- Нэг файлыг нээж хуудсуудыг нүдээр шалга: текст, иероглиф тод уншигдаж байна уу?
- Нийт хэмжээг шалга: `du -sh pdfs-small` — 1.5 GB-аас хамаагүй багасах ёстой.

### 2.3 R2 руу оруулах
```bash
bash tools/upload_library.sh ./pdfs-small
```
- Файлын нэр **өөрчлөгдөхгүй**, `library.json`-ийн `f` талбартай яг таарна. Нэр өөрчлөгдсөн бол сайт 404 өгнө.
- Шалгах: `wrangler r2 object list hsk-library`

---

## 3. Worker-ийг туршиж үзэх

Worker URL-аа `W` гэж тэмдэглэе.

```bash
# 1) Үнэгүй файл — нэвтрэлтгүй нээгдэх ёстой (200 эсвэл 206):
curl -I "W/1.%20%E5%88%9D%E7%BA%A7%E7%BB%BC%E5%90%88%201_part1_21-132.pdf"

# 2) Premium файл — токенгүй бол 403 байх ёстой:
curl -I "W/2.%20%E5%88%9D%E7%BA%A7%E7%BB%BC%E5%90%88%202_part1_6-129.pdf"
```
Хоёр дахь нь `403 Premium required` буцаавал хамгаалалт ажиллаж байна. (Premium хаалт `site.prem.on=false` буюу унтраалттай үед Worker бүгдэд нээнэ — энэ нь сайтын одоогийн `isPrem()` логиктой ижил.)

Алдаа гарвал: `wrangler tail` ажиллуулаад хөтөч дээрээс дахин оролд — бодит цагийн лог харагдана.

---

## 4. Сайтыг шинэ эх сурвалжид холбох

`data/books/library.json`-ийн **эхний хэсгийг** өөрчилнө:

```json
{
 "base": "https://hsk-library.<таны-subdomain>.workers.dev/",
 "auth": true,
 "books": [ ... ]
}
```
- `base` төгсгөлдөө `/`-тэй.
- `"auth": true` нь reader-ийг Supabase токен илгээдэг болгоно. Үүнгүйгээр Premium файл 403 өгнө.
- `parts[].mb` талбар шахсаны дараа хуучирна. Тоон хэмжээг шинэчлэх шаардлагагүй (зөвхөн харагдах мэдээлэл), хүсвэл гараар засна.

Дараа нь `sw.js`-ийн `VER`-ийг нэмнэ (`hsk-v101` → `hsk-v102`) → commit → push:
```bash
git add -A && git commit -m "Library → R2 Worker" && git push
```
GitHub Pages ~1–2 минутад шинэчлэгдэнэ.

### Туршилт (заавал хийх)
| Хэрэглэгч | Хүлээгдэх үр дүн |
|---|---|
| Нэвтрээгүй / үнэгүй | 1-р ном 1-р хэсэг нээгдэнэ, бусад 🔒 |
| Premium (эсвэл 3 хоногийн trial) | Бүх хэсэг нээгдэнэ, хуудас хуудсаар хурдан ачаална |
| Админ | Бүх хэсэг нээгдэнэ |
| Premium дууссан хэрэглэгч | 🔒 |

Хуудсыг ачаалж байхад DevTools → Network дээр PDF-ийн хүсэлт `206` байх ёстой (хэсэг хэсгээр татаж байна гэсэн үг). Эхний ачаалал удаан бол DPI-г багасгаж дахин шахна.

---

## 5. Hugging Face dataset-ийг хаах (маш чухал)

Одоо PDF-үүд HF дээр **нийтэд нээлттэй** байгаа. Хэрэв үлдээвэл хэн ч шууд линкээр татаж, Premium-г тойрно. R2 дээр бүгд зөв ажиллаж байгааг баталсны **дараа**:

1. https://huggingface.co/datasets/Byambaa13/Library → **Settings** → **Change visibility** → **Make private**.
2. Шалга: хуучин HF линкийг нууц цонхонд нээгээд 404/401 өгч байна уу.

Энэ алхмыг алгасвал Worker хамгаалалт утгагүй болно.

> Нэмэлт: `data/*.json` (хичээл, үг, дүрэм)-үүд мөн GitHub Pages дээр нийтэд нээлттэй. Тэдгээрийг Premium-аар хаах нь одоо зөвхөн интерфэйсийн түвшинд. Үнэхээр хамгаалах бол тэдгээрийг мөн Worker/Supabase-ээр дамжуулах хэрэгтэй (дараагийн ээлжинд хийж болно).

---

## 6. Android APK (TWA)

### 6.1 `asta-13.github.io` репо (assetlinks-д хэрэгтэй)
TWA аппыг "жинхэнэ апп шиг" (хаягийн мөргүй) харуулахын тулд Google нь `https://asta-13.github.io/.well-known/assetlinks.json` файлыг шалгана. Энэ нь домэйны **root** — `asta-13.github.io/hsk5ji`-ийн дотор биш.

1. GitHub дээр **`asta-13.github.io`** нэртэй public репо үүсгэнэ → Settings → Pages → Branch: `main` / root.
2. Дотор нь `.well-known/assetlinks.json` файл тавина (агуулгыг 6.3-т).
3. Нэг `index.html` (дурын, жишээ нь "HSK" гэсэн нэг мөр) нэмнэ — Pages идэвхжүүлэхэд хэрэгтэй.
4. GitHub Pages нь `.well-known` хавтсыг Jekyll-ээр алгасдаг тул репо root-д **хоосон `.nojekyll`** файл нэмнэ.

Өөрийн домэйн (жишээ нь `hsk.mn`) авбал энэ репо хэрэггүй, шууд `hsk5ji` сайтаа тэр домэйнд холбоно.

### 6.2 APK бүтээх
```bash
npm i -g @bubblewrap/cli
cd android
bubblewrap init --manifest=https://asta-13.github.io/hsk5ji/manifest.json
```
- Bubblewrap анх удаа JDK болон Android SDK-н замыг асууна. JDK: суулгасан 17-ын зам. Android SDK: "Yes, install" гэвэл өөрөө татна.
- `twa-manifest.json`-ийн утгуудыг (`packageId: mn.hsk5ji.app`, нэр, өнгө) асуултад давтан оруулна.
- **Keystore үүсгэхэд нууц үг тавина.** Түүнийг, мөн `hsk5ji.keystore` файлыг **заавал нөөцөл** (өөр газар, нууц үгийн менежертэй хамт). Алдвал дараа нь ижил апп-ыг шинэчилж чадахгүй.

```bash
bubblewrap build
```
Үр дүн: `app-release-signed.apk` (суулгах файл), `app-release-bundle.aab` (Play Store-д).

### 6.3 SHA-256 → assetlinks.json
```bash
bubblewrap fingerprint list
```
`SHA-256` мөрийг (`AA:BB:CC:...`) хуулна. `android/assetlinks.template.json`-ийг `asta-13.github.io` репо дахь `.well-known/assetlinks.json` болгон хуулж, `ЭНД:BUBBLEWRAP:FINGERPRINT:SHA256` хэсгийг солино. Push хийнэ.

Шалгах: хөтөч дээр `https://asta-13.github.io/.well-known/assetlinks.json` нээгдэж, JSON харагдах ёстой.

### 6.4 Утсанд суулгаж туршиж үзэх
1. APK-г утсандаа явуулна (USB, Telegram гэх мэт) → нээж суулгана ("Үл мэдэгдэх эх сурвалж"-ыг зөвшөөрнө).
2. Апп-ыг нээнэ. **Дээд талд хаягийн мөр харагдахгүй** бол assetlinks зөв. Харагдаж байвал:
   - assetlinks URL нээгдэж байна уу?
   - SHA-256 таарч байна уу? (debug-ээр биш, release keystore-оор бүтээсэн эсэх)
   - Апп-ыг устгаад дахин суулга (Android баталгаажуулалтыг кэшлэдэг).
3. Нэвтрэх, Premium, PDF унших, офлайн ажиллагааг шалга.

### 6.5 Тараах
- APK-г GitHub репогийн **Releases** хэсэгт (`v1.0.0`) хавсаргаж, линкийг хуваалцана. Эсвэл өөрийн сайтын "Апп татах" товчноос холбоно.
- Сайтын агуулга шинэчлэгдэхэд APK дахин хийх **шаардлагагүй** (апп вэбийг ачаалдаг). Зөвхөн `twa-manifest.json` (нэр, дүрс, packageId) өөрчлөхөд `appVersionCode`-ийг нэмж дахин `bubblewrap build` хийнэ.

### 6.6 Дараа нь Play Store-д гаргах бол
Таны сонголт одоо "шууд тараах" тул хамаагүй. Харин Play-д оруулах үед:
- Google-ийн хөгжүүлэгчийн бүртгэл (нэг удаа $25).
- Апп доторх Premium-г Google Play Billing-ээр заавал борлуулах (QPay/гараар баталгаажуулах бол Play-ийн бодлогод нийцэхгүй).
- `.aab` файлыг ашиглана.

---

## 7. Асуудал гарвал

| Шинж тэмдэг | Шалтгаан / шийдэл |
|---|---|
| PDF нээхэд "Ачаалж чадсангүй" | Worker URL буруу эсвэл `ALLOWED_ORIGIN` таарахгүй. DevTools → Console-д CORS алдаа байна уу? |
| Premium хэрэглэгчид 403 | Хэрэглэгч нэвтэрсэн эсэх; `premium.until >= өнөөдөр`; `site.prem.on=true`. `wrangler tail`-аар лог харна. |
| 404 | R2 дээрх файлын нэр `library.json`-ийнхтэй таарахгүй (зай, том/жижиг үсэг). |
| Үнэгүй файл 403 | `FREE_KEYS` яг R2-ийн нэртэй таарах ёстой. |
| Premium олгосноос хойш хоцорч нээгдэнэ | Worker эрхийн шалгалтыг 5 минут кэшлэдэг (`OK_TTL`). Хүлээх эсвэл бага болгоно. |
| Эхний ачаалал удаан | DPI багасгаж дахин шахах; хуудсыг зургийн (WebP) хэлбэрт шилжүүлэх нь дараагийн сайжруулалт. |
| APK дээр хаягийн мөр гарна | 6.3-ыг шалга (assetlinks URL, SHA-256). |

## 8. Зардлын тойм
- Cloudflare R2 + Worker: ердийн ачаалалд **0**. (Worker үнэгүй: өдөрт 100 мянган хүсэлт; PDF.js нэг ном нээхэд хэдэн арван Range хүсэлт явуулдаг тул олон хэрэглэгч болсон үед шалга.)
- Android шууд тараалт: **0**.
- Play Store (дараа нь): $25 нэг удаа + борлуулалтын шимтгэл.

## 9. Дараагийн ээлжинд хийж болох (хүсвэл хэл)
1. **AI багш**: Supabase Edge Function + Anthropic API key (Premium хэрэглэгчид өдөрт хязгаартай).
2. **Хурд, харагдах байдал**: том JSON-уудыг lazy-load, SW кэш, UI засвар.
3. **QPay автомат төлбөр**: одоо админ гараар зөвшөөрдөг.
4. **PDF → WebP хуудас**: утсан дээр хамгийн хурдан.
