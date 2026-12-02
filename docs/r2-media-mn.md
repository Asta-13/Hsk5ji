# Видео/дууг Cloudflare R2 руу гаргах (repo жижгэрүүлэх)

**Яагаад:** `video/*.mp4` (38MB) нь git-д орсон, `daily-story` өдөр бүр ~3MB нэмж байна. Repo томорч, clone/deploy удааширна.
**Зорилго:** Supabase-ийн үнэгүй хэмжээг ашиглахгүй. R2 нь 10GB үнэгүй, татах трафикт төлбөргүй.

## Алхам 1. Public bucket үүсгэх (нэг удаа, laptop дээр)
```bash
npm i -g wrangler && wrangler login
wrangler r2 bucket create hsk-media
```
Cloudflare Dashboard › R2 › `hsk-media` › Settings › **Public access** → `r2.dev` subdomain-ийг идэвхжүүл.
Гарсан URL: `https://pub-xxxxxxxx.r2.dev` (энийг надад өг). Custom domain байвал илүү тогтвортой.

## Алхам 2. Одоо байгаа файлуудыг оруулах
```bash
bash tools/upload_media_r2.sh        # video/*.mp4 + media/*.mp3 → hsk-media
```
Шалгах: `https://pub-xxxxxxxx.r2.dev/qin-unify.mp4` хөтөч дээр тоглох ёстой.

## Алхам 3. GitHub Secrets (workflow шинэ видеог R2 руу оруулахад)
Cloudflare › My Profile › API Tokens › **Account R2 Token (Object Read & Write, зөвхөн hsk-media)**. GitHub › Settings › Secrets:
`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.

## Алхам 4 (Claude хийнэ, URL-ийг өгсний дараа)
- `data/stories.json`-ийн `src`-ийг R2 URL болгох; `index.html` CSP-д `media-src`-д R2 домэйн нэмэх.
- `daily-story.yml`: видеог R2 руу `wrangler r2 object put`, `git add`-аас `video`-г хасах.
- Шинэ видео нэмэгдэхгүй, `video/*.mp4`-ийг `main`-ээс устгах (түүх хэвээр).

## Бусад том файл
- `tools/source-pdfs/` (36MB): сайтад ашиглагдахгүй, зөвхөн OCR. Laptop дээрээ хадгалаад repo-оос хасна. Нөөцлөхийг хүсвэл ЗӨВХӨН хувийн bucket (`hsk-sources`) ашигла, `hsk-library`-д бүү хий (Premium Worker-ээр нээгдэх эрсдэлтэй).
- `data/books/*.webp` (19MB): Premium контент. Дараа нь `hsk-library` + Worker (Premium шалгалттай) руу зөөнө. Энэ нь #3-ыг хамт шийднэ.
