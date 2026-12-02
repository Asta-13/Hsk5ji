# Cloudflare R2 media storage

Public media bucket: `hsk-media`

Public base URL:
`https://pub-1ae429bce1a042c0bd81524ad2671773.r2.dev`

Object keys preserve their repository folders:
- `video/name.mp4` → `https://pub-1ae429bce1a042c0bd81524ad2671773.r2.dev/video/name.mp4`
- `media/name.mp3` → `https://pub-1ae429bce1a042c0bd81524ad2671773.r2.dev/media/name.mp3`

## One-time setup

1. Create the R2 bucket named `hsk-media`.
2. Enable public access for the bucket's `r2.dev` domain.
3. Create a Cloudflare API token with **Object Read & Write** permission scoped to this bucket.
4. In GitHub → Settings → Secrets and variables → Actions, add:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`

Do not put either secret in source code, JSON, or commits.

## Migrate current media

After both GitHub Actions secrets are configured:

1. Open GitHub → Actions → **Migrate existing media to Cloudflare R2**.
2. Choose **Run workflow** on `main`.
3. The action uploads every existing `video/*.mp4` and supported `media/*` audio/video file.
4. It verifies each public object with an HTTP byte-range request.
5. Only after all checks pass, it changes local media references to R2 URLs and removes the uploaded binary files from Git.

If upload or verification fails, the action stops before deleting the source files from Git.

## Automatic new story videos

`daily-story.yml` renders new videos, uploads them to `hsk-media/video/`, verifies them, then commits only `data/stories.json`. The MP4 files are not committed to Git.

## Automatic new audio/video media

Add new source files to `media/` and push them to `main`. The Transcribe media workflow creates subtitles, uploads the binary file to `hsk-media/media/`, verifies the object, then commits the JSON subtitles and removes the binary from Git.

## Local manual upload

Install Wrangler and authenticate:

```bash
npm install --global wrangler@4
wrangler login
bash tools/upload_media_r2.sh
```

The upload script keeps the `video/` and `media/` object-key prefixes.

## Important security note

`hsk-media` is public. Use it only for public learning media. Do not upload premium books, private source PDFs, user data, or restricted content here. Keep premium assets in a private bucket behind an authorization Worker.
