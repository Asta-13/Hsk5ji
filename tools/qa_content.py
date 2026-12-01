#!/usr/bin/env python3
"""Non-destructive content sanity checks for HSK5ji JSON datasets."""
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
            return json.load(stream, object_pairs_hook=pairs_hook), duplicates
    except Exception as exc:
        print(f"ERROR {path.relative_to(ROOT)}: {exc}")
        return None, []

def main():
    errors = warnings = 0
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
            seen, duplicate_words, malformed = set(), set(), 0
            for level, packed in data.items():
                if not str(level).strip():
                    malformed += 1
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
            malformed = []
            for i, row in enumerate(data.splitlines(), 1):
                if row.strip():
                    fields = row.split("|")
                    if len(fields) < 5 or any(not field.strip() for field in fields[:5]):
                        malformed.append(i)
            if malformed:
                print(f"WARN grammar: {len(malformed)} rows have missing/empty fields; lines {malformed[:12]}")
                warnings += len(malformed)
            else:
                print(f"OK grammar: {len([r for r in data.splitlines() if r.strip()])} rows scanned")
        elif filename == "hsk-mongolian.json":
            if not isinstance(data, str):
                print("ERROR hsk-mongolian.json expected a text string")
                errors += 1
                continue
            entries = [entry for entry in data.split("|") if entry.strip()]
            malformed = [entry for entry in entries if "=" not in entry or not entry.split("=", 1)[0].strip() or not entry.split("=", 1)[1].strip()]
            if malformed:
                print(f"WARN Mongolian translations: {len(malformed)} entries with missing/empty key or translation")
                warnings += len(malformed)
            else:
                print(f"OK Mongolian translations: {len(entries)} entries scanned")
        elif filename == "examples.json":
            if not isinstance(data, dict):
                print("ERROR examples.json expected an object")
                errors += 1
                continue
            malformed = []
            for word, examples in data.items():
                if not isinstance(examples, list) or not examples:
                    malformed.append(word)
                    continue
                for example in examples:
                    if not isinstance(example, list) or len(example) < 2 or not all(isinstance(v, str) and v.strip() for v in example[:2]):
                        malformed.append(word)
                        break
            if malformed:
                print(f"WARN examples: {len(malformed)} keys with missing or malformed example pairs")
                warnings += len(malformed)
            else:
                print(f"OK examples: {len(data)} word keys and example pairs scanned")
    print(f"\nSummary: {errors} errors, {warnings} warnings. Warnings require human review.")
    return 1 if errors else 0

if __name__ == "__main__":
    sys.exit(main())
