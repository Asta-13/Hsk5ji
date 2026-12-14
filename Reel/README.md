# Reel бот

GitHub Actions өдөрт **8 видео** үүсгэж Instagram (@hanzilaoshi) руу автоматаар нийтэлнэ, мөн `reels` салбарт хадгална.

| Төрөл | Өдөрт | Workflow |
|---|---|---|
| 10 шинэ үг (words5) | 5 | `daily-words5.yml` |
| Түүх (story) | 1 | `daily-story.yml` |
| Дүрэм (grammar) | 1 | `daily-grammar.yml` |
| Яриа (scene) | 1 | `daily-scene.yml` |

Тон, шалгалт (quiz) видео устгагдсан. `daily-reel.yml` (нэг үг = нэг видео) автоматаар ажиллахгүй, гараар л ажиллуулж болно.
Видео бүрт **Ханзи багш (汉字老师)** — аппын сахиус — зүүн дээд буланд гарч, монголоор хичээлээ тайлбарлана (`Reel/teacher/`).

## Instagram тохиргоо (нэг удаа)
GitHub → Settings → Secrets and variables → Actions → New repository secret:
- `IG_ACCESS_TOKEN` — Instagram access token (`instagram_content_publish` эрхтэй). Meta Business Settings → System users → token (Never) эсвэл `IG…` token
- `IG_USER_ID` — Instagram professional account ID (Facebook Page ID биш)

Instagram руу нийтэлдэг 3 workflow: `daily-words5`, `daily-scene`, `daily-story`. Автомат (schedule) үед үргэлж нийтэлнэ, гараар ажиллуулахад `publish_instagram` checkbox (анхдагч ✅).

Secret байхгүй бол нийтлэх алхам алгасагдана. Туршихдаа: `python3 Reel/post_instagram.py <хавтас> --dry-run`.
System user token (Never) дуусдаггүй. User token (60 хоног) бол хугацаа дуусахаас өмнө шинэчилнэ.

## Файлууд хаана байх вэ
`reels` салбар → `days/ӨӨӨӨ-СС-ӨӨ/` (Улаанбаатарын өдөр) дотор тухайн өдрийн бүх видео + `.txt` тайлбар,
мөн `days/ӨӨӨӨ-СС-ӨӨ.zip` нэг дор татахад зориулсан. Сүүлийн 3 өдрийг үлдээнэ. Хуучин файлууд `days/legacy/` дотор.

## Найдвартай ажиллуулах (schedule)
GitHub-ийн `schedule` үргэлж ажилладаггүй (ихэнхийг алгасдаг). Тогтвортой болгохын тулд cron-job.org-оор гаднаас дуудна:
1. GitHub → Settings → Developer settings → Fine-grained token: зөвхөн энэ репо, **Actions: Read and write**.
2. cron-job.org → шинэ job, 15 минут тутамд, `POST https://api.github.com/repos/Asta-13/Hsk5ji/actions/workflows/daily-reel.yml/dispatches`
   Header: `Authorization: Bearer <TOKEN>`, `Accept: application/vnd.github+json`, `X-GitHub-Api-Version: 2022-11-28`
   Body: `{"ref":"main","inputs":{"auto":"true"}}`
3. Scene-д мөн адил `daily-scene.yml`-ээр өөр job (3 цаг тутам).
`auto=true` үед хоорондын хугацаа (reel 50 мин, scene 230 мин) хүрээгүй бол ажил өөрөө алгасна.

## Алдаа гарвал
Actions → улаан run → улаан алхамын лог. Дуу үүсгэх алхам 3 удаа дахин оролддог; гацвал 10 минутын дараа
хаана гацсаныг лог руу хэвлээд зогсоно.

## Видеоны чанарын тохиргоо (daily-reel)
Орчны хувьсагчаар (workflow-ийн `env:` хэсэгт) тохируулна:
- `REEL_CRF` — эцсийн видеоны чанар, анхдагч `22` (бага = чанартай/том, 18–26).
- `REEL_DITHER` — дэвсгэрийн градиентын зэрэглэлийг (banding) зөөлрүүлэх «үр», анхдагч `0` (унтраасан). `0.8` гэвэл зөөлөн болно, гэхдээ файл ~2–3 дахин томорно.
- `REEL_FADE=0` — дэлгэц солигдох бүдэг шилжилтийг унтраана.

Дэлгэцийн байрлал Instagram Reels-ийн UI-д халхлагдахгүйн тулд `SAFE_TOP`, `SAFE_BOTTOM`, `PAD` (make_reel.py) дотор тохирсон.

## Цуврал: дугаарлалт ба холбоо (`series.py`)
Бүх видео төрөл бүрээрээ **#1, #2, #3 …** гэж дугаарлагдана (файлын нэр, дэлгэцийн баруун дээд булан, тайлбар). Төлөв нь `reels` салбарын `series.json`.

| Төрөл | Файл | Тайлбар |
|---|---|---|
| Үг | `reel-0109.mp4` | олон үсэгт «хэрэгтэй» үг, 1 үг = 1 видео, жишээ өгүүлбэртэй |
| Энгийн үг | `words5-0001.mp4` | нэг үсэгт үгс **5-аар** нэг видеонд, жишээгүй, хятад + пиньинь + орчуулга |
| Дүрэм / Яриа / Тон / Шалгалт | `grammar-` `scene-` `tone-` `quiz-` | |

**Холбоо:** `level` = сүүлд гарсан «Үг» видеоны HSK түвшин. Дүрэм, яриа, энгийн үг тэр түвшнээс сонгогдоно; шалгалт зөвхөн аль хэдийн заасан (Үг + Энгийн үг) үгсээс; тон нь заасан үгсийн үсэг хамгийн их орсон багцыг түрүүлж авна. Тайлбар бүрд «📚 Цуврал · HSK 1 — Үг №109 · Дүрэм №8 …» мөр орно.

**Гараар засах:** `word_overrides.json` — `simple` (энгийн үг болгох), `needed` (нэг үсэгт ч тусдаа видео болгох), `skip` (хийхгүй), `pinyin_fix` (эх өгөгдлийн буруу пиньинь). `python3 Reel/series.py status` — хэдэн үг үлдсэнийг харуулна.
Гараар `--word`/`--index` өгвөл дугаар, төлөв өөрчлөгдөхгүй.


## 2026 шинэчлэл: орчуулга + stickman

- Монгол TTS/voiceover бүх Reel генераторт төвлөрсөн байдлаар унтраасан (`MN_VOICE=off`). Монгол орчуулга видеоны дэлгэц, subtitle болон caption дээр хэвээр байна.
- Хятад хэлний TTS хэвээр үлдэнэ.
- Word/grammar/news/scene зэрэг картан Reel-д reusable comic stickman mascot нэмсэн.
- Story animation template-д хөвөх хөдөлгөөнтэй, гараа далладаг stickman нэмсэн.
- Сайтын media player дээр custom play/pause, 10 секунд ухрах/урагшлах, seek, speed (0.75×–2×), fullscreen болон subtitle sync нэмсэн.


## Нэгдсэн брэнд загвар (brand.py)
Бүх видео (words5, scene, story) нэг загвартай: navy градиент + хөвөх бөөмс, `汉字老师` толгой + ахицын зурвас, зүүн доод буланд Ханзи багш,
нээлт/төгсгөл (CTA: ХАДГАЛ · ДАГА · НАЙЗДАА ИЛГЭЭ), «поп» хөдөлгөөнтэй карт. Дүрсний давтамж 24 fps (story 30 fps), 1080x1920.
- words5: карт поп → ханз нээгдэх → дуудах үед гэрэлтэх цагираг → пиньинь/утга гулсах → шалгалт, хариулт.
- scene: сэдвийн дэвсгэр (харлуулсан) + яриа бөмбөлөг поп + тэмдэгт тэмдэгтээр гэрэлтэх (karaoke) + багш ярихад үсрэх.
- story: HTML/JS шаардлагатай ижил палитр/толгой/багш; Instagram-д хадмал (пиньинь + Монгол) шатаасан хувилбар гарна.
Өнгө/фонт/хөдөлгөөнийг `Reel/brand.py` дотор нэг дор өөрчилнө. Story-ийн файлууд `-v2` нэртэй (R2 кэш).


## Hanzi Laoshi брэндийн нэгдсэн загвар

- Албан ёсны нэршил: **汉字老师 · HANZI LAOSHI**, Instagram: **@hanzilaoshi**.
- Одоо байгаа сахиусыг хэвээр ашиглана: `Reel/teacher/cheer.png` болон бусад mood PNG. Шинэ, өөр дүрээр солихгүй.
- Видео: `Reel/brand.py` — navy gradient, cyan/gold accent, хөдөлгөөнт бөөмс, progress bar, Hanzi Laoshi wordmark, сахиус.
- Carousel: `Reel/make_carousel.py` — видеоныхтой ижил navy/cyan/gold палитр, Хятад/Монгол фонтын шатлал, ижил сахиус, `HANZI LAOSHI · HSK5JI` брэндийн мөр. 1080×1350, 4 слайд.
- Story-ийн HTML загвар одоогийн палитр, хөдөлгөөнийг давтана. Брэндийн нэр, сахиусыг өөрчлөх бол shared video болон story template-ийг хамтад нь шалгана.

## Instagram зурагт carousel · 汉字拆解

- Workflow: `.github/workflows/daily-hanzi-carousel.yml` — өдөр бүр Улаанбаатарын цагаар **09:00, 13:00, 17:00, 21:00** цагт нийт 4 carousel нийтэлнэ (GitHub cron UTC: 01:00, 05:00, 09:00, 13:00).
- Нэг пост 4 слайдтай, 1080×1350 PNG. Нэг өдөрт 4 өөр сэдэв сонгогдоно.
- Контент: `Reel/carousel-content.json` — ханз, пиньинь, Монгол утга, бүтцийн санамж, нэг жишээ, богино хэрэглээний зөвлөгөө.
- Зургууд Cloudflare R2-ийн `hsk-media/instagram/carousel/YYYY-MM-DD/slot-N/` замд байрлана.
- Шаардлагатай GitHub Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `IG_ACCESS_TOKEN`, `IG_USER_ID`.
- Давхар нийтлэлээс хамгаалж, өдөр/цагийн багц тус бүрээр publish record хадгална. Гараар ажиллуулахад `slot=1..4`, шаардлагатай бол `force=true` сонгоно.
- Турших: `python Reel/make_carousel.py --out /tmp/hanzi-carousel --date 2026-12-14 --slot 1`; нийтлэхгүй шалгах: `python Reel/post_carousel_instagram.py /tmp/hanzi-carousel --date 2026-12-14 --slot 1 --dry-run`.


Brand QA follow-up: verify the latest video/story/carousel lockup changes together before merge.

