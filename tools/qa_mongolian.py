#!/usr/bin/env python3
"""Structural and Unicode QA for HSK Mongolian vocabulary mappings.

This validates coverage and encoding, not the full linguistic correctness of every
translation. Potential semantic issues still require human review.
"""
from pathlib import Path
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
CYRILLIC = re.compile(r"[\u0400-\u04FF]")
MOJIBAKE = re.compile(r"[\uFFFD]|Ã[\u0080-\u00BF]|Â[\u0080-\u00BF]|Ð[\u0080-\u00FF]|Ñ[\u0080-\u00FF]|â€")
KNOWN_BAD = {
    "асуух тоглогч": "асуух сул үг гэх мэт утгаар засах",
    "танихтай": "таних, мэдэх гэж засах",
}

def read_json(name):
    path = ROOT / "data" / name
    with path.open(encoding="utf-8") as stream:
        return json.load(stream)

def main():
    errors = []
    words = read_json("hsk-words.json")
    packed = read_json("hsk-mongolian.json")
    if not isinstance(words, dict) or not isinstance(packed, str):
        raise SystemExit("FAIL: unexpected HSK data types")

    vocab = set()
    malformed_vocab = 0
    for level, value in words.items():
        for item in str(value).split(","):
            item = item.strip()
            if not item or "|" not in item:
                malformed_vocab += 1
                continue
            hanzi, pinyin = (part.strip() for part in item.split("|", 1))
            if not hanzi or not pinyin:
                malformed_vocab += 1
            vocab.add(hanzi)
    if malformed_vocab:
        errors.append(f"{malformed_vocab} malformed HSK source entries")

    # Extend the expected key set with the HSK 3.0 level-specific decks.
    hsk4_official = read_json("hsk4-official-vocab.json")
    for row in hsk4_official:
        if row.get("word"):
            vocab.add(row["word"])
    hsk5_deck = read_json("hsk5-words30.json")
    for item in hsk5_deck.split(","):
        headword = item.split("|", 1)[0].strip()
        if headword:
            vocab.add(headword)

    translations = {}
    malformed = 0
    duplicates = []
    for item in packed.split("|"):
        item = item.strip()
        if not item:
            continue
        if "=" not in item:
            malformed += 1
            continue
        key, value = (part.strip() for part in item.split("=", 1))
        if not key or not value:
            malformed += 1
            continue
        if key in translations:
            duplicates.append(key)
        translations[key] = value
        if not CYRILLIC.search(value):
            errors.append(f"translation has no Cyrillic text: {key}={value}")
        if MOJIBAKE.search(value):
            errors.append(f"possible encoding corruption: {key}={value}")
        for phrase, suggestion in KNOWN_BAD.items():
            if phrase in value.lower():
                errors.append(f"known translation issue remains: {key}={value} ({suggestion})")

    missing = sorted(vocab - translations.keys())
    extra = sorted(translations.keys() - vocab)
    if malformed:
        errors.append(f"{malformed} malformed translation entries")
    if duplicates:
        errors.append(f"duplicate translation keys: {duplicates[:20]}")
    if missing:
        errors.append(f"{len(missing)} HSK words lack Mongolian translations: {missing[:30]}")
    if extra:
        errors.append(f"{len(extra)} translations do not match HSK vocabulary: {extra[:30]}")

    required = set("өү")
    absent = sorted(ch for ch in required if ch not in packed)
    if absent:
        errors.append(f"dataset does not exercise required Mongolian glyphs: {absent}")

    if errors:
        for error in errors:
            print("ERROR:", error)
        return 1

    print(f"PASS: {len(vocab)} HSK vocabulary keys match {len(translations)} Mongolian translations")
    print("PASS: no duplicate/malformed keys, missing mappings, known bad phrases, or detected mojibake")
    print("PASS: Mongolian ө/ү glyphs are present in the translation data")
    print("NOTE: semantic accuracy of all translations still requires human review")
    return 0

if __name__ == "__main__":
    sys.exit(main())
