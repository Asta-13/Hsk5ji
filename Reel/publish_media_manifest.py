#!/usr/bin/env python3
"""Build the public HSK video catalog from the reels branch output."""
import argparse
import datetime as dt
import json
import os
import re
from pathlib import Path

VIDEO = re.compile(r"^(words5|reel|grammar|scene|story)-[A-Za-z0-9_.-]+\.mp4$")
DAY = re.compile(r"^\d{4}-\d{2}-\d{2}$")
ROW = re.compile(r"^\s*\d+[.)]\s*(.+?)\s*\[([^\]]+)\]\s*[—–-]\s*(.+?)\s*$")

def read_caption(path):
    try:
        return path.read_text(encoding="utf-8").strip()
    except OSError:
        return ""

def build(out, repo, limit=60):
    out = Path(out)
    days = out / "days"
    items = []
    if not days.is_dir():
        return {"items": [], "updated_at": dt.datetime.now(dt.timezone.utc).isoformat()}
    folders = sorted((p for p in days.iterdir() if p.is_dir() and DAY.match(p.name)), key=lambda p: p.name, reverse=True)
    for folder in folders:
        files = sorted((p for p in folder.iterdir() if p.is_file() and VIDEO.match(p.name) and p.stat().st_size > 1024), key=lambda p: p.stat().st_mtime, reverse=True)
        for video in files:
            caption = read_caption(video.with_suffix(".txt"))
            first = next((x.strip() for x in caption.splitlines() if x.strip()), video.stem)
            level_match = re.search(r"HSK\s*(\d+)", caption, re.I)
            level = int(level_match.group(1)) if level_match else None
            lines = []
            for row in caption.splitlines():
                m = ROW.match(row)
                if m:
                    hanzi, pinyin, meaning = (x.strip() for x in m.groups())
                    if re.search(r"[\u3400-\u9fff]", hanzi):
                        lines.append({"zh": hanzi, "mn": meaning, "pinyin": pinyin})
            source = f"https://raw.githubusercontent.com/{repo}/reels/days/{folder.name}/{video.name}"
            kind = video.name.split("-", 1)[0]
            label = {"words5": "Өдрийн 10 үг", "reel": "HSK үг", "grammar": "HSK дүрэм", "scene": "Ярианы дасгал", "story": "Хятад хэлний түүх"}.get(kind, "HSK видео")
            title = first[:110] if first else label
            if not title.startswith("📚"):
                title = f"{label} · {title}"
            items.append({
                "id": f"workflow-{folder.name}-{video.stem}",
                "kind": "video",
                "level": level,
                "title": title,
                "titleZh": "汉字老师 · HSK 视频课",
                "srcType": "file",
                "src": source,
                "lines": lines,
                "auto": False,
                "workflow": True,
                "createdAt": folder.name
            })
            if len(items) >= limit:
                return {"items": items, "updated_at": dt.datetime.now(dt.timezone.utc).isoformat()}
    return {"items": items, "updated_at": dt.datetime.now(dt.timezone.utc).isoformat()}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--repo", required=True)
    ap.add_argument("--limit", type=int, default=60)
    args = ap.parse_args()
    catalog = build(args.out, args.repo, max(1, min(args.limit, 200)))
    target = Path(args.out) / "media-auto.json"
    target.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Website video catalog: {len(catalog['items'])} video(s) → {target}")

if __name__ == "__main__":
    main()
