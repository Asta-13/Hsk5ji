#!/usr/bin/env bash
# R2 bucket руу PDF оруулах. Тасарвал үргэлжлүүлж болно (оруулсан файлуудыг DIR/.uploaded.txt-д тэмдэглэнэ), алдаа гарвал 5 удаа дахин оролдоно.
# Хэрэглээ: bash tools/upload_library.sh DIR [bucket=hsk-library] [LAST_DONE_FILE]
#   LAST_DONE_FILE: өмнө нь оруулсан сүүлийн файлын нэр — түүнээс өмнөх бүгдийг (нэрийн дарааллаар) "хийгдсэн" гэж тооцно.
set -uo pipefail
export MSYS_NO_PATHCONV=1 MSYS2_ARG_CONV_EXCL="*"
DIR="${1:?DIR}"; BUCKET="${2:-hsk-library}"; LAST="${3:-}"
LOG="$DIR/.uploaded.txt"; touch "$LOG"
if [ -n "$LAST" ]; then
  for f in "$DIR"/*.pdf; do b="$(basename "$f")"; grep -Fxq "$b" "$LOG" || echo "$b" >> "$LOG"; [ "$b" = "$LAST" ] && break; done
  echo "Хийгдсэн гэж тэмдэглэсэн: $(wc -l < "$LOG") файл"
fi
fail=0
for f in "$DIR"/*.pdf; do
  b="$(basename "$f")"
  if grep -Fxq "$b" "$LOG"; then echo "skip (аль хэдийн): $b"; continue; fi
  ok=0
  for try in 1 2 3 4 5; do
    if wrangler r2 object put "$BUCKET/$b" --file "$f" --content-type application/pdf --remote; then ok=1; break; fi
    echo "!! дахин оролдоно ($try/5): $b"; sleep 8
  done
  if [ $ok = 1 ]; then echo "$b" >> "$LOG"; echo "uploaded: $b"; else echo "FAILED: $b"; fail=$((fail+1)); fi
done
echo "Дууслаа. Амжилтгүй: $fail файл. (Дахин ажиллуулбал зөвхөн дутууг нь оруулна.)"
[ $fail = 0 ]
