# Premium PDF номын сан + Android APK — таны хийх алхмууд

_(Таны Windows laptop-ын бодит замуудаар шинэчилсэн хувилбар.)_

Энэ заавар нь laptop дээр хийх зүйлсийг дарааллаар нь тайлбарласан. Код талыг (Worker, reader, скрипт, TWA тохиргоо) аль хэдийн repo-д оруулсан. Танд дутуу байгаа нь **өөрийн акаунт, PDF файл, түлхүүр** — үүнийг л та хийнэ.

Нийт хугацаа: ойролцоогоор 1.5–2 цаг (PDF татах/шахах/оруулах хугацаа интернетийн хурднаас хамаарна).

---

## Таны одоогийн байдал (Windows laptop, Administrator)

| Зүйл | Төлөв |
|---|---|
| Git, Node.js | ✅ суусан |
| Ghostscript 10.08.0 (`gswin64c`), JDK 17 | ✅ суусан, шалгасан |
| Repo | ✅ `C:\Users\Administrator\Hsk5ji` |
| PDF-үүд | ✅ `C:\Users\Administrator\Desktop\nom` (49 PDF, library.json-тай нэр бүр таарсан) |
| R2 bucket `hsk-library` | ✅ үүссэн |
| Worker deploy | ⏳ `workers.dev` subdomain сонгох дээр байна (1.4) |
| PDF шахалт, R2 руу оруулах | ⏳ |
| `library.json` холбох, HF-г private болгох | ⏳ |
| APK | ⏳ |

> Бүх команд **cmd**-д (`C:\Users\Administrator\Hsk5ji>`) ажиллана. `.sh` скриптийг **заавал** доорх хэлбэрээр ажиллуул (cmd-д `bash` гэж шууд таниагдахгүй):
> `"C:\Program Files\Git\bin\bash.exe" tools/<скрипт>.sh ...`
> Скриптэд өгөх замд **`/`** (forward slash) хэрэглэ: `"C:/Users/Administrator/Desktop/nom"`.

Шинэ өөрчлөлт татах: `cd C:\Users\Administrator\Hsk5ji` → `git pull`.
(`git clone` дахин хийх хэрэггүй: "already exists" гэж гарна.)

---

## 0. Урьдчилсан бэлтгэл — ✅ дууссан

Суусан: Git, Node, Ghostscript, JDK 17. Шалгах:
```
git --version
node -v
gswin64c --version        (10.08.0)
java -version             (17)
```
Анхаар: Windows дээр Ghostscript-ийн команд `gs` биш **`gswin64c`**. Ghostscript-ийг https://github.com/ArtifexSoftware/ghostpdl-downloads/releases-ээс `gs10080w64.exe` (**GhostPCL биш**) гэж татаж суулгасан.

---

## 1. Cloudflare акаунт + R2 + Worker

### 1.1 Акаунт ✅
R2 идэвхжсэн. (R2 нь 10 GB хадгалалт, сард 1 сая уншилт үнэгүй, **татах хөлс 0**; 1.5 GB таны хувьд хэмжээний дотор.)

### 1.2 Wrangler нэвтрэх
```
npm i -g wrangler
wrangler login
wrangler whoami
```
`wrangler login` дууссан ч хөтөч `localhost:8976 refused to connect` гэж гарвал: терминал `wrangler login`-оо хүлээж байх ёстой (хаахгүй, Ctrl+C дарахгүй), хөтөч нээгдмэгц **хурдан** "Allow" дар. Заримдаа login амжилттай болсон байдаг — `wrangler whoami` ажиллуулж шалга.

Хэрэв дахин амжилтгүй бол **API token** ашигла:
1. Cloudflare dashboard → профайл → **My Profile → API Tokens → Create Token**
2. **Edit Cloudflare Workers** template → Account policy-д **Workers R2 Storage → Write** байгааг шалга (дутуу бол нэм). Account Resources: **Include → таны account**.
3. **Create Token** → token-ыг **нэг л удаа** харуулна, хуулж ав. (Нууц! Чатад бүү илгээ.)
4. Dashboard-ийн **Account ID**-г хуул.
5. cmd-д (тухайн цонхонд л хүчинтэй):
```
set CLOUDFLARE_API_TOKEN=<token>
set CLOUDFLARE_ACCOUNT_ID=<account id>
wrangler whoami
```
Дараагийн бүх wrangler команд, upload-ыг **яг энэ цонхонд** ажиллуул.

### 1.3 Bucket ✅
`wrangler r2 bucket create hsk-library` — үүссэн ("Created bucket 'hsk-library'").

### 1.4 Worker-ийг гаргах
```
cd C:\Users\Administrator\Hsk5ji\worker
wrangler deploy
```
Анх удаа **workers.dev subdomain** асууна:
- Зөвхөн **жижиг латин үсэг (a-z), тоо, `-`**. Кирилл, зай, `_` болохгүй. 3-63 тэмдэгт, `-`-ээр эхлэх/дуусахгүй.
- Нэг үсэг (`y`) гэх мэт богино нэр "unavailable" эсвэл "invalid" гэж гарна. Урт, өвөрмөц нэр сонго. Жишээ: `hsk5ji-mn`, `asta13-hsk`, `byambaa-hsk-lib`.
- Нэг л удаа сонгоно, дараа нь сольж болохгүй.

Амжилттай бол ийм хаяг хэвлэнэ: `https://hsk-library.<таны-subdomain>.workers.dev` → **хуулж ав** (4-р алхамд хэрэгтэй).

### 1.5 `wrangler.toml` — ALLOWED_ORIGIN, FREE_KEYS
`worker/wrangler.toml`:
- `ALLOWED_ORIGIN = "https://asta-13.github.io"` — **Worker-ийн хаяг биш**, харин "ямар **сайт** энэ Worker-ийн PDF-ийг уншиж болох вэ" гэсэн жагсаалт (CORS). Одоогийн сайт `asta-13.github.io/hsk5ji` тул яг одоогийнхоороо үлдээ. Хэрэв дараа нь өөрийн домэйн (жишээ нь `hsk.mn`) авч сайтаа тэнд холбовол таслалаар нэм: `"https://asta-13.github.io,https://hsk.mn"`, дараа нь `wrangler deploy` дахин. Worker-ийн `workers.dev` хаяг ингэхэд өөрчлөгдөхгүй.
- `FREE_KEYS` — нэвтрэлтгүй, үнэгүй нээгдэх файл. Одоо `1. 初级综合 1_part1_21-132.pdf`. R2 дээрх нэртэй үсэг үсгээрээ ижил байх ёстой; олон файл бол `|`-ээр тусгаарла.

---

## 2. PDF шахах → R2 руу оруулах

### 2.1 PDF татах — ✅ алгас
PDF-үүд аль хэдийн `C:\Users\Administrator\Desktop\nom` дотор байгаа. Нэрс library.json-тай таарч байгааг шалгасан:
```
node tools/check_library_files.mjs "C:\Users\Administrator\Desktop\nom"
```
`library.json: 49 файл | хавтас: 49 PDF` · `✅ Бүх файл байна.` гарсан.

### 2.2 Шахах (Ghostscript)
Эхлээд **нэг файл дээр турш** (49-ийг шахахаас өмнө):
```
mkdir C:\Users\Administrator\Desktop\test
copy "C:\Users\Administrator\Desktop\nom\1. 初级综合 1_part1_21-132.pdf" C:\Users\Administrator\Desktop\test
"C:\Program Files\Git\bin\bash.exe" tools/compress_pdfs.sh "C:/Users/Administrator/Desktop/test" "C:/Users/Administrator/Desktop/test-130"
"C:\Program Files\Git\bin\bash.exe" tools/compress_pdfs.sh "C:/Users/Administrator/Desktop/test" "C:/Users/Administrator/Desktop/test-170" 170
"C:\Program Files\Git\bin\bash.exe" tools/compress_pdfs.sh "C:/Users/Administrator/Desktop/test" "C:/Users/Administrator/Desktop/test-200" 200 printer
```
Скриптийн аргумент: `IN_DIR OUT_DIR [DPI=130] [preset=ebook|printer]`.
- Гурван үр дүнг утсан дээр/нүдээр нээж, **иероглиф тод уншигдаж байна уу** гэж харьцуул.
- Бүдэг байвал **DPI-г нэм** (130 → 170 → 200). Хэмжээ нь нэмэгдэнэ, харин R2-ийн 10 GB-д багтах тул чанарыг сонго.
- Шахалт нь эх файлаас **тод болгож чадахгүй** — зөвхөн эх чанарын хэдэн хувийг хадгалахаа тогтооно.

Сонгосон тохиргоогоор бүх 49-ийг шах:
```
"C:\Program Files\Git\bin\bash.exe" tools/compress_pdfs.sh "C:/Users/Administrator/Desktop/nom" "C:/Users/Administrator/Desktop/nom-small" 170
```
10–30 минут явна, терминалаа хаахгүй. Файл бүрийн `өмнө -> дараа` хэмжээг хэвлэнэ.
Нийт хэмжээ: `dir "C:\Users\Administrator\Desktop\nom-small"` (доод талд нийт).

> Windows-ийн Git Bash дээр `/ebook` гэх аргументыг зам гэж андуурдаг байсныг скриптэд засаад оруулсан. Хэрэв `Invalid value for option -dPDFSETTINGS=C:/Program Files/Git/ebook` гэж гарвал `git pull` хийж скриптээ шинэчил.

### 2.3 R2 руу оруулах
Wrangler нэвтэрсэн (эсвэл `CLOUDFLARE_API_TOKEN` тохируулсан) цонхонд:
```
"C:\Program Files\Git\bin\bash.exe" tools/upload_library.sh "C:/Users/Administrator/Desktop/nom-small"
```
- Файлын нэр **өөрчлөгдөхгүй** (library.json-тай яг таарна).
- Шалгах: `wrangler r2 object list hsk-library` (49 файл гарах ёстой).
- Файл бүр том тул хэдэн арван минут явж болно.
- `fetch failed` / connectivity алдаагаар дундаа тасарч болно (интернет, VPN, firewall). Скрипт одоо 5 удаа өөрөө дахин оролддог, мөн оруулсан файлуудаа `nom-small\\.uploaded.txt`-д тэмдэглэдэг. Тасарвал **дахин ажиллуулахад л** хангалттай, зөвхөн дутууг нь оруулна.
- Өмнөх оролдлогоор аль хэдийн орсон файлуудыг дахин оруулахгүйн тулд 3-р аргументад **сүүлд амжилттай орсон файлын нэр**ийг өг: `... "C:/Users/Administrator/Desktop/nom-small" hsk-library "3. 初级口语 1_part2_122-228.pdf"`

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
| `bash` is not recognized (cmd) | `"C:\\Program Files\\Git\\bin\\bash.exe" tools/...` гэж бүтэн замтай дууд |
| `gswin64c` танигдахгүй | Ghostscript-ийн `bin` хавтсыг PATH-д нэм, терминалаа дахин нээ |
| `localhost:8976 refused` (wrangler login) | 1.2-ыг үз (API token) |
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
