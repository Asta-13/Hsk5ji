#!/usr/bin/env bash
# PDF шахах (scan хийсэн ном ихэвчлэн 40-70% багасна). Хэрэглээ: bash tools/compress_pdfs.sh IN_DIR OUT_DIR [dpi=130]
set -euo pipefail
# Git Bash (Windows) нь "/ebook" гэх мэт аргументыг зам гэж андуурч C:/Program Files/Git/ebook болгодог — унтраана
export MSYS_NO_PATHCONV=1 MSYS2_ARG_CONV_EXCL="*"
IN="${1:?IN_DIR}"; OUT="${2:?OUT_DIR}"; DPI="${3:-130}"
GS="$(command -v gs || command -v gswin64c || command -v gswin32c || true)"
[ -n "$GS" ] || { echo "ghostscript олдсонгүй. Windows: winget install ArtifexSoftware.GhostScript (дараа нь терминалаа дахин нээ)"; exit 1; }
mkdir -p "$OUT"
for f in "$IN"/*.pdf; do
  b="$(basename "$f")"
  "$GS" -q -dNOPAUSE -dBATCH -sDEVICE=pdfwrite -dCompatibilityLevel=1.5 -dPDFSETTINGS=/ebook \
     -dColorImageResolution="$DPI" -dGrayImageResolution="$DPI" -dMonoImageResolution=300 \
     -dFastWebView=true -sOutputFile="$OUT/$b" "$f"
  echo "$b  $(du -h "$f" | cut -f1) -> $(du -h "$OUT/$b" | cut -f1)"
done
