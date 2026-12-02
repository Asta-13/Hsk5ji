#!/usr/bin/env bash
# Upload public learning media to the dedicated Cloudflare R2 bucket.
# Object keys preserve their paths: video/name.mp4 and media/name.mp3.
set -euo pipefail
export MSYS_NO_PATHCONV=1 MSYS2_ARG_CONV_EXCL="*"

BUCKET="${1:-hsk-media}"
LOG=".r2-uploaded.txt"
BASE="${R2_PUBLIC_URL:-https://pub-1ae429bce1a042c0bd81524ad2671773.r2.dev}"
touch "$LOG"
command -v wrangler >/dev/null || { echo "wrangler байхгүй: npm i -g wrangler@4 && wrangler login"; exit 1; }

shopt -s nullglob
files=(video/*.mp4 media/*.mp3 media/*.mp4 media/*.m4a media/*.wav media/*.ogg media/*.webm)
if (("${#files[@]}" == 0)); then echo "Upload хийх файл алга."; exit 0; fi

fail=0; uploaded=0
for f in "${files[@]}"; do
  key="$f"
  case "$f" in
    *.mp3) ct="audio/mpeg" ;;
    *.mp4) ct="video/mp4" ;;
    *.m4a) ct="audio/mp4" ;;
    *.wav) ct="audio/wav" ;;
    *.ogg) ct="audio/ogg" ;;
    *.webm) ct="video/webm" ;;
  esac
  if grep -Fxq "$key" "$LOG"; then echo "skip: $key"; continue; fi
  ok=0
  for try in 1 2 3 4 5; do
    if wrangler r2 object put "$BUCKET/$key" --file "$f" --content-type "$ct" --cache-control "public, max-age=31536000, immutable" --remote; then
      if curl --fail --silent --show-error --retry 3 --retry-all-errors -H "Range: bytes=0-0" "$BASE/$key" -o /dev/null; then ok=1; break; fi
    fi
    echo "дахин оролдоно ($try/5): $key"; sleep 8
  done
  if [ "$ok" = 1 ]; then echo "$key" >> "$LOG"; uploaded=$((uploaded+1)); else echo "ALDAA: $key"; fail=1; fi
done
echo "Оруулсан: $uploaded файл. Алдаа: $fail"
exit "$fail"
