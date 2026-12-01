#!/usr/bin/env python3
"""Non-destructive content sanity checks for HSK5ji JSON datasets.

Run from repository root: python tools/qa_content.py
This tool reports structural issues and likely duplicates; it does not auto-edit content.
"""
from pathlib import Path
import json
import sys

ROOT = Path(__file__).resolve().parent.parent
FILES = ["hsk-words.json", "hsk-mongolian.json", "grammar.json", "examples.json"]

def load_json(path):
    duplicates = []
    def pairs_hook(pairs):
        result = {}
        for key, value in pairs:
            if key in result:
                duplicates.append(key)
            result[key] = value
        return result
    try:
        with path.open(encoding="utf-8") as stream:
            data = json.load(stream, object_pairs_hook=pairs_hook)
        return data, duplicates
    except Exception as exc:
        print(f"ERROR {path.relative_to(ROOT)}: {exc}")
        return None, []

def main():
    errors = 0
    warnings = 0
    for filename in FILES:
        path = ROOT / "data" / filename
        if not path.exists():
            print(f"ERROR missing file: {path.relative_to(ROOT)}")
            errors += 1
            continue
        data, duplicates = load_json(path)
        if data is None:
            errors += 1
            continue
        if duplicates:
            print(f"WARN {filename}: duplicate JSON keys ({len(duplicates)}): {', '.join(duplicates[:10])}")
            warnings += len(duplicates)
        if filename == "hsk-words.json":
            if not isinstance(data, dict):
                print("ERROR hsk-words.json expected an object")
                errors += 1
                continue
            seen = set()
            duplicate_words = set()
            malformed = 0
            for level, packed in data.items():
                for item in str(packed).split(","):
                    item = item.strip()
                    if not item or "|" not in item:
                        malformed += 1
                        continue
                    word, pinyin = (part.strip() for part in item.split("|", 1))
                    if not word or not pinyin:
                        malformed += 1
                    if word in seen:
                        duplicate_words.add(word)
                    seen.add(word)
            if malformed:
                print(f"WARN vocabulary: {malformed} malformed/missing-field entries")
                warnings += malformed
            if duplicate_words:
                print(f"WARN vocabulary: {len(duplicate_words)} repeated words across levels (review manually)")
                warnings += len(duplicate_words)
            print(f"OK vocabulary: {len(seen)} unique entries scanned")
        elif filename == "grammar.json":
            if not isinstance(data, str):
                print("ERROR grammar.json expected a text string")
                errors += 1
                continue
            malformed = [i for i, row in enumerate(data.splitlines(), 1) if row.strip() and len(row.split("|")) < 5]
            if malformed:
                print(f"WARN grammar: {len(malformed)} rows have fewer than 5 fields; lines {malformed[:12]}")
                warnings += len(malformed)
            else:
                print(f"OK grammar: {len([r for r in data.splitlines() if r.strip()])} rows scanned")
        elif filename == "hsk-mongolian.json":
            if not isinstance(data, str):
                print("ERROR hsk-mongolian.json expected a text string")
                errors += 1
                continue
            entries = [entry for entry in data.split("|") if entry.strip()]
            missing_separator = [entry for entry in entries if "=" not in entry]
            if missing_separator:
                print(f"WARN Mongolian translations: {len(missing_separator)} entries without '='")
                warnings += len(missing_separator)
            else:
                print(f"OK Mongolian translations: {len(entries)} entries scanned")
        elif filename == "examples.json":
            if not isinstance(data, dict):
                print("ERROR examples.json expected an object")
                errors += 1
                continue
            bad = [word for word, examples in data.items() if not isinstance(examples, list) or not examples]
            if bad:
                print(f"WARN examples: {len(bad)} words have missing/non-list examples")
                warnings += len(bad)
            else:
                print(f"OK examples: {len(data)} word keys scanned")
    print(f"\nSummary: {errors} errors, {warnings} warnings. Warnings require human review.")
    return 1 if errors else 0

if __name__ == "__main__":
    sys.exit(main())
