# Premium PDF номын сан (Cloudflare R2 + Worker)

PDF-үүд Premium-тай хэрэглэгчид л нээгдэнэ. Зөвхөн FREE_KEYS-д байгаа файл нээлттэй.

## Нэг удаагийн тохиргоо (laptop дээр)
```bash
npm i -g wrangler && wrangler login
wrangler r2 bucket create hsk-library
cd worker && wrangler deploy            # → https://hsk-library.<таны-нэр>.workers.dev
```
## PDF шахаж оруулах
```bash
bash tools/compress_pdfs.sh ./pdfs ./pdfs-small     # ghostscript, ихэвчлэн 40-70% жижигрэнэ
bash tools/upload_library.sh ./pdfs-small           # R2 руу
```
## Сайтыг холбох
`data/books/library.json` дотор:
- `"base"`-ийг Worker URL болгоно (төгсгөлд `/`)
- `"auth": true` нэмнэ
- `sw.js`-ийн `VER`-ийг нэмж push хийнэ.
