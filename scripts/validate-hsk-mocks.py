#!/usr/bin/env python3
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
errors = []

def load(path):
    try:
        return json.loads((ROOT / path).read_text(encoding="utf-8"))
    except Exception as exc:
        errors.append(f"{path}: invalid JSON: {exc}")
        return {}

def check_mcq(label, options, answer):
    if not isinstance(options, list) or len(options) != 4:
        errors.append(f"{label}: expected exactly 4 options")
    if not isinstance(answer, int) or isinstance(answer, bool) or not isinstance(options, list) or not 0 <= answer < len(options):
        errors.append(f"{label}: invalid answer index {answer!r}")

g = load("data/hsk4-5-official-grammar.json")
items = g.get("items", [])
for level, expected in ((4, 95), (5, 70)):
    rows = [x for x in items if x.get("level") == level]
    if len(rows) != expected:
        errors.append(f"HSK{level} grammar: expected {expected}, got {len(rows)}")
    for row in rows:
        if not row.get("content") or not row.get("examples"):
            errors.append(f"HSK{level} grammar row {row.get('no')}: missing content/examples")

h4 = load("data/hsk4-3-mock.json")
if h4:
    l = h4.get("listening", {})
    r = h4.get("reading", {})
    w = h4.get("writing", {})
    dialogs = l.get("dialogs", [])
    passages = l.get("passages", [])
    if len(dialogs) != 14 or len(passages) != 6 or sum(len(x[1]) for x in passages) != 18:
        errors.append("HSK4 listening structure must be 14 + 18 = 32")
    for i, q in enumerate(dialogs):
        if len(q) != 4: errors.append(f"HSK4 dialog {i+1}: malformed row")
        else: check_mcq(f"HSK4 dialog {i+1}", q[2], q[3])
    for i, p in enumerate(passages):
        for j, q in enumerate(p[1]):
            check_mcq(f"HSK4 passage {i+1} q{j+1}", q[1], q[2])
    cloze = r.get("cloze", [])
    rp = r.get("passages", [])
    gaps = r.get("gaps", [])
    if len(cloze) != 10 or sum(len(x[1]) for x in rp) != 15 or len(gaps) != 7:
        errors.append("HSK4 reading structure must be 10 + 15 + 7 = 32")
    for i, q in enumerate(cloze): check_mcq(f"HSK4 cloze {i+1}", q[1], q[2])
    for i, p in enumerate(rp):
        for j, q in enumerate(p[1]): check_mcq(f"HSK4 reading passage {i+1} q{j+1}", q[1], q[2])
    for i, q in enumerate(gaps): check_mcq(f"HSK4 gap {i+1}", q[1], q[2])
    if len(w.get("sentences", [])) != 5 or not w.get("essay", {}).get("topic"):
        errors.append("HSK4 writing must contain 5 sentence prompts and 1 essay")
    if 32 + 32 + len(w.get("sentences", [])) + 1 != 70:
        errors.append("HSK4 total must equal 70")

h4v2 = load("data/hsk4-3-mock-2.json")
if h4v2:
    l = h4v2.get("listening", {})
    r = h4v2.get("reading", {})
    w = h4v2.get("writing", {})
    dialogs = l.get("dialogs", [])
    passages = l.get("passages", [])
    if len(dialogs) != 14 or len(passages) != 6 or sum(len(x[1]) for x in passages) != 18:
        errors.append("HSK4 Mock 2 listening structure must be 14 + 18 = 32")
    for i, q in enumerate(dialogs):
        if len(q) == 4: check_mcq(f"HSK4 Mock 2 dialog {i+1}", q[2], q[3])
        else: errors.append(f"HSK4 Mock 2 dialog {i+1}: malformed row")
    for i, p in enumerate(passages):
        for j, q in enumerate(p[1]): check_mcq(f"HSK4 Mock 2 passage {i+1} q{j+1}", q[1], q[2])
    cloze = r.get("cloze", [])
    rp = r.get("passages", [])
    gaps = r.get("gaps", [])
    if len(cloze) != 10 or sum(len(x[1]) for x in rp) != 15 or len(gaps) != 7:
        errors.append("HSK4 Mock 2 reading structure must be 10 + 15 + 7 = 32")
    for i, q in enumerate(cloze): check_mcq(f"HSK4 Mock 2 cloze {i+1}", q[1], q[2])
    for i, p in enumerate(rp):
        for j, q in enumerate(p[1]): check_mcq(f"HSK4 Mock 2 reading passage {i+1} q{j+1}", q[1], q[2])
    for i, q in enumerate(gaps): check_mcq(f"HSK4 Mock 2 gap {i+1}", q[1], q[2])
    if len(w.get("sentences", [])) != 5 or not w.get("essay", {}).get("topic"):
        errors.append("HSK4 Mock 2 writing prompts incomplete")

h5 = load("data/hsk5-exam.json")
h5x = load("data/hsk5-3-mock.json")
h5r = load("data/hsk5-reading.json")
if h5 and h5x:
    dialogs = h5.get("dialog", []) + h5x.get("dialog", [])
    long_audio = h5.get("long", []) + h5x.get("long", [])
    listen_q = len(dialogs) + sum(len(x[1]) for x in long_audio)
    if listen_q != 35: errors.append(f"HSK5 listening expected 35, got {listen_q}")
    for i, q in enumerate(dialogs): check_mcq(f"HSK5 dialog {i+1}", q[2], q[3])
    for i, p in enumerate(long_audio):
        for j, q in enumerate(p[1]): check_mcq(f"HSK5 long {i+1} q{j+1}", q[1], q[2])
    cloze_q = h5.get("cloze", [])[:4]
    cloze_count = sum(len(x[1]) for x in cloze_q)
    if cloze_count < 10: errors.append(f"HSK5 cloze bank too small: {cloze_count}")
    n = 0
    for i, p in enumerate(cloze_q):
        for j, q in enumerate(p[1]):
            n += 1
            if n <= 10: check_mcq(f"HSK5 cloze {i+1}.{j+1}", q[0], q[1])
    order = h5.get("order", [])[:2]
    if len(order) != 2 or any(len(x) != 5 for x in order): errors.append("HSK5 ordering must have 2 groups of 5")
    if len(h5r) < 5 or sum(len(p.get("q", [])[:3]) for p in h5r[:5]) != 15:
        errors.append("HSK5 reading must provide 15 comprehension questions")
    else:
        for i, p in enumerate(h5r[:5]):
            for j, q in enumerate(p.get("q", [])[:3]): check_mcq(f"HSK5 reading {i+1}.{j+1}", q[1], q[2])
    if len(h5.get("write", [])) < 4: errors.append("HSK5 writing prompts incomplete")
    if listen_q + 10 + 10 + 15 + 2 != 72: errors.append("HSK5 total must equal 72")

h5v2 = load("data/hsk5-exam-2.json")
h5xv2 = load("data/hsk5-3-mock-2.json")
h5rv2 = load("data/hsk5-reading-2.json")
if h5v2 and h5xv2:
    dialogs = h5v2.get("dialog", []) + h5xv2.get("dialog", [])
    long_audio = h5v2.get("long", []) + h5xv2.get("long", [])
    listen_q = len(dialogs) + sum(len(x[1]) for x in long_audio)
    if len(dialogs) != 19 or len(long_audio) != 5 or listen_q != 35:
        errors.append(f"HSK5 Mock 2 listening must have 19 dialogs + 16 long questions; got {listen_q}")
    for i, q in enumerate(dialogs): check_mcq(f"HSK5 Mock 2 dialog {i+1}", q[2], q[3])
    for i, p in enumerate(long_audio):
        for j, q in enumerate(p[1]): check_mcq(f"HSK5 Mock 2 long {i+1} q{j+1}", q[1], q[2])
    cloze = h5v2.get("cloze", [])[:4]
    if sum(len(x[1]) for x in cloze) < 10:
        errors.append("HSK5 Mock 2 cloze bank must contain at least 10 items")
    n = 0
    for i, p in enumerate(cloze):
        for j, q in enumerate(p[1]):
            n += 1
            if n <= 10: check_mcq(f"HSK5 Mock 2 cloze {i+1}.{j+1}", q[0], q[1])
    order = h5v2.get("order", [])[:2]
    if len(order) != 2 or any(len(x) != 5 for x in order):
        errors.append("HSK5 Mock 2 ordering must have 2 groups of 5")
    if len(h5rv2) < 5 or sum(len(p.get("q", [])[:3]) for p in h5rv2[:5]) != 15:
        errors.append("HSK5 Mock 2 reading must provide 15 questions")
    else:
        for i, p in enumerate(h5rv2[:5]):
            for j, q in enumerate(p.get("q", [])[:3]): check_mcq(f"HSK5 Mock 2 reading {i+1}.{j+1}", q[1], q[2])
    if len(h5v2.get("write", [])) < 4:
        errors.append("HSK5 Mock 2 writing prompts incomplete")

# Check every repository JSON data file parses.
for path in (ROOT / "data").glob("*.json"):
    try: json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc: errors.append(f"{path.relative_to(ROOT)}: {exc}")

if errors:
    print("\n".join("FAIL: " + e for e in errors))
    raise SystemExit(1)
print("PASS: JSON files valid; HSK4=70, HSK5=72; grammar syllabus HSK4=95 / HSK5=70; all objective answer indices valid.")
