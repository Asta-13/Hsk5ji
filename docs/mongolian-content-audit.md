# Mongolian vocabulary and Cyrillic audit

## Dataset baseline
- HSK source vocabulary: 7,432 distinct Hanzi keys.
- Mongolian translation keys: 7,432.
- Coverage at audit time: 100%; no missing or extra keys and no duplicate keys.
- UTF-8 JSON parses successfully; no replacement-character/mojibake sequence was detected by the targeted scan.

## Corrections made
- 吗: replaced the mistranslation “асуух тоглогч” with a description of its sentence-final question-particle function.
- 呢: replaced the same mistranslation with a description of its question/topic-prompting particle function.
- 认识: corrected the ungrammatical “танихтай” to “таних, мэдэх”.
- 塞 (sāi): removed “Серби”, which does not match the supplied pronunciation; translated as “бөглөх, чихэх”.

## Font handling
- Added a dedicated Mongolian Cyrillic font stack based on Noto Sans with native system fallbacks.
- Applied it to large Mongolian flashcard meanings and other Mongolian text classes without overriding Hanzi-specific language styling.
- The data test checks lowercase ө/ү where present; uppercase Ө/Ү are included in the standalone font specimen for visual testing because they do not occur in this vocabulary set.
- Expanded Noto Sans and Noto Serif weight requests to reduce synthetic-weight inconsistencies.

## Automated checks
`tools/qa_mongolian.py` verifies:
- exact key coverage between HSK vocabulary and Mongolian translation data;
- duplicate, malformed, missing, and extra mapping keys;
- Cyrillic text presence and common encoding-corruption markers;
- presence of Mongolian Ө/ө and Ү/ү glyphs;
- regression checks for the known corrected phrases.

This is a structural/encoding check, not a complete semantic review of all 7,432 translations. Remaining questionable meanings should be reviewed by a fluent Mongolian/Chinese editor rather than auto-rewritten.
