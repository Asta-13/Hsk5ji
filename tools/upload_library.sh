#!/usr/bin/env bash
# R2 bucket руу PDF-үүдийг оруулах. Хэрэглээ: bash tools/upload_library.sh DIR [bucket=hsk-library]
set -euo pipefail
DIR="${1:?DIR}"; BUCKET="${2:-hsk-library}"
for f in "$DIR"/*.pdf; do
  b="$(basename "$f")"
  wrangler r2 object put "$BUCKET/$b" --file "$f" --content-type application/pdf --remote
  echo "uploaded: $b"
done
