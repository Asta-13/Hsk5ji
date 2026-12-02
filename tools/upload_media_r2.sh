#!/usr/bin/env bash
# Видео (video/*.mp4) болон дууг (media/*.mp3) Cloudflare R2-ийн ИЙ (public) bucket руу оруулна.
# Supabase Storage-д огт хүрэхгүй. Premium PDF-ийн `hsk-library` bucket-ээс тусдаа (`hsk-media`).
# Хэрэглээ (laptop дээр, repo-ийн root-оос):  bash tools/upload_media_r2.sh [bucket=hsk-media]
# Тасарвал дахин ажиллуулахад аль хэдийн орсон файлыг алгасна (.r2-uploaded.txt).
set -uo pipefail
export MSYS_NO_PATHCONV=1 MSYS2_ARG_CONV_EXCL="*"
BUCKET="${1:-hsk-media}"; LOG=".r2-uploaded.txt"; touch "$LOG"
command -v wrangler >/dev/null || { echo "wrangler байхгүй: npm i -g wrangler && wrangler login"; exit 1; }
fail=0; n=0
for f in video/*.mp4 media/*.mp3; do
  [ -f "$f" ] || continue
  key="$(basename "$f")"
  case "$f" in *.mp4) ct=video/mp4;; *.mp3) ct=audio/mpeg;; esac
  if grep -Fxq "$key" "$LOG"; then echo "skip (аль хэдийн): $key"; continue; fi
  ok=0
  for try in 1 2 3 4 5; do
    if wrangler r2 object put "$BUCKET/$key" --file "$f" --content-type "$ct" \
         --cache-control "public, max-age=31536000, immutable" --remote; then ok=1; break; fi
    echo "!! дахин оролдоно ($try/5): $key"; sleep 8
  done
  if [ $ok = 1 ]; then echo "$key" >> "$LOG"; n=$((n+1)); else echo "ALDAA: $key"; fail=1; fi
done
echo "Оруулсан: $n файл. Алдаатай: $fail"; exit $fail
