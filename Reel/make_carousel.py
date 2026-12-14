#!/usr/bin/env python3
"""Render a clean 4:5 Mongolian-Chinese learning carousel (4 PNG slides)."""
import argparse
import datetime as dt
import json
import os
import random
import textwrap
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1080, 1350
BG = "#F7F5F0"
INK = "#17233D"
MUTED = "#737B89"
ACCENT = "#B94735"
PALE = "#EEEAE2"
WHITE = "#FFFFFF"
FONT_ZH = ["/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", "/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc"]
FONT_ZHB = ["/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", "/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc"]
FONT_MN = ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"]
FONT_MNB = ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"]

def font(paths, size):
    for p in paths:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    raise RuntimeError("Required Noto CJK / DejaVu fonts are missing")

def rounded(draw, xy, radius=30, fill=WHITE, outline=None, width=2):
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)

def center(draw, text, y, f, fill=INK):
    box = draw.textbbox((0, 0), text, font=f)
    draw.text(((W - (box[2] - box[0])) / 2, y), text, font=f, fill=fill)

def wrap_text(draw, text, f, max_width):
    out, line = [], ""
    for word in text.split():
        trial = (line + " " + word).strip()
        if draw.textlength(trial, font=f) <= max_width or not line:
            line = trial
        else:
            out.append(line); line = word
    if line: out.append(line)
    return out

def paragraph(draw, text, y, f, fill=INK, max_width=850, gap=18, center_text=False):
    lines = wrap_text(draw, text, f, max_width)
    for line in lines:
        x = (W - draw.textlength(line, font=f)) / 2 if center_text else 112
        draw.text((x, y), line, font=f, fill=fill)
        y += f.size + gap
    return y

def base(item, page, total=4):
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    d.text((76, 58), "HSK5JI", font=font(FONT_MNB, 28), fill=INK)
    d.text((W-300, 62), item["series"], font=font(FONT_MN, 24), fill=MUTED)
    d.line((76, 112, W-76, 112), fill="#D8D3CA", width=2)
    d.text((76, H-82), "ХЯТАД ХЭЛ · БОГИНО ТАЙЛБАР", font=font(FONT_MNB, 20), fill=MUTED)
    d.text((W-150, H-88), f"{page}/{total}", font=font(FONT_MNB, 24), fill=INK)
    return im, d

def render(item, outdir):
    os.makedirs(outdir, exist_ok=True)
    # Slide 1 — one clear idea, no clutter.
    im, d = base(item, 1)
    rounded(d, (76, 172, 310, 226), 24, ACCENT)
    d.text((105, 183), item["level"], font=font(FONT_MNB, 24), fill=WHITE)
    center(d, item["hanzi"], 320, font(FONT_ZHB, 118), ACCENT)
    center(d, item["pinyin"], 485, font(FONT_MN, 36), MUTED)
    center(d, item["meaning"], 565, font(FONT_MNB, 34), INK)
    rounded(d, (140, 710, 940, 1020), 34, WHITE)
    center(d, "ӨНӨӨДРИЙН НЭГ ОЙЛГОЛТ", 770, font(FONT_MNB, 25), MUTED)
    center(d, "Нэг ханз · Нэг утга · Нэг жишээ", 850, font(FONT_MN, 31), INK)
    im.save(os.path.join(outdir, "slide-01.png"), optimize=True)

    # Slide 2 — composition / context with explicit mnemonic caveat in source text.
    im, d = base(item, 2)
    center(d, "БҮТЭЦ БА САНАМЖ", 190, font(FONT_MNB, 31), MUTED)
    parts = item.get("parts", [])
    if len(parts) == 2:
        rounded(d, (130, 300, 950, 500), 34, WHITE)
        center(d, parts[0] + "   +   " + parts[1], 340, font(FONT_ZHB, 78), ACCENT)
    else:
        center(d, "ХЭРЭГЛЭЭНИЙ ЖИШЭЭ", 340, font(FONT_MNB, 34), ACCENT)
    paragraph(d, item["breakdown"], 590, font(FONT_MN, 31), max_width=850, gap=20)
    im.save(os.path.join(outdir, "slide-02.png"), optimize=True)

    # Slide 3 — one practical example.
    im, d = base(item, 3)
    center(d, "БОДИТ ЖИШЭЭ", 190, font(FONT_MNB, 31), MUTED)
    rounded(d, (100, 300, 980, 790), 34, WHITE)
    center(d, item["example"], 390, font(FONT_ZHB, 68), ACCENT)
    center(d, item["example_pinyin"], 510, font(FONT_MN, 30), MUTED)
    paragraph(d, item["example_mn"], 650, font(FONT_MNB, 32), center_text=True)
    im.save(os.path.join(outdir, "slide-03.png"), optimize=True)

    # Slide 4 — short usage note and save prompt.
    im, d = base(item, 4)
    center(d, "САНАЖ АВАХ НЭГ ЗҮЙЛ", 210, font(FONT_MNB, 31), MUTED)
    rounded(d, (100, 340, 980, 800), 34, WHITE)
    paragraph(d, item["tip"], 455, font(FONT_MNB, 34), max_width=760, gap=22)
    center(d, "ХАДГАЛААД ДАХИН ДАВТААРАЙ", 930, font(FONT_MNB, 29), ACCENT)
    center(d, "HSK5JI · ХЯТАД ХЭЛИЙГ ОЙЛГОМЖТОЙГООР", 1000, font(FONT_MN, 22), MUTED)
    im.save(os.path.join(outdir, "slide-04.png"), optimize=True)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="carousel-out")
    ap.add_argument("--date", default=dt.date.today().isoformat())
    args = ap.parse_args()
    date = dt.date.fromisoformat(args.date)
    items = json.load(open(os.path.join(ROOT, "Reel", "carousel-content.json"), encoding="utf-8"))
    item = items[date.toordinal() % len(items)]
    render(item, args.out)
    with open(os.path.join(args.out, "caption.txt"), "w", encoding="utf-8") as f:
        f.write(item["caption"] + "\\n\\n#learnchinese #mandarin #hanzi #hsk #hsk5ji")
    with open(os.path.join(args.out, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump({"date": args.date, "content_id": item["id"], "slides": [f"slide-0{i}.png" for i in range(1,5)]}, f, ensure_ascii=False, indent=2)
    print(f"Rendered {item['id']} · 4 slides · {args.out}")

if __name__ == "__main__":
    main()
