#!/usr/bin/env bash
# PDF шахах (scan хийсэн ном ихэвчлэн 40-70% багасна). Хэрэглээ: bash tools/compress_pdfs.sh IN_DIR OUT_DIR [dpi=130]
set -euo pipefail
IN="${1:?IN_DIR}"; OUT="${2:?OUT_DIR}"; DPI="${3:-130}"
command -v gs >/dev/null || { echo "ghostscript байхгүй: brew/apt/choco install ghostscript"; exit 1; }
mkdir -p "$OUT"
for f in "$IN"/*.pdf; do
  b="$(basename "$f")"
  gs -q -dNOPAUSE -dBATCH -sDEVICE=pdfwrite -dCompatibilityLevel=1.5 -dPDFSETTINGS=/ebook \
     -dColorImageResolution="$DPI" -dGrayImageResolution="$DPI" -dMonoImageResolution=300 \
     -dFastWebView=true -sOutputFile="$OUT/$b" "$f"
  echo "$b  $(du -h "$f" | cut -f1) -> $(du -h "$OUT/$b" | cut -f1)"
done
