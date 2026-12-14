#!/usr/bin/env python3
"""Render a clean 4:5 Mongolian-Chinese learning carousel (4 PNG slides)."""
import argparse
import datetime as dt
import json
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1080, 1350
BG, INK, MUTED, ACCENT = "#F7F5F0", "#17233D", "#737B89", "#B94735"
WHITE = "#FFFFFF"
FONT_ZH = ["/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", "/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc"]
FONT_ZHB = ["/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", "/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc"]
FONT_MN = ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"]
FONT_MNB = ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"]

def font(paths, size):
    for path in paths:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    raise RuntimeError("Required Noto CJK / DejaVu fonts are missing")

def rounded(draw, xy, radius=30, fill=WHITE):
    draw.rounded_rectangle(xy, radius=radius, fill=fill)

def center(draw, text, y, f, fill=INK):
    box = draw.textbbox((0, 0), text, font=f)
    draw.text(((W - (box[2] - box[0])) / 2, y), text, font=f, fill=fill)

def is_cjk(ch):
    code = ord(ch)
    return 0x3400 <= code <= 0x9FFF or 0xF900 <= code <= 0xFAFF

def mixed_width(draw, text, f):
    total = 0
    for ch in text:
        cf = font(FONT_ZH, f.size) if is_cjk(ch) else f
        total += draw.textlength(ch, font=cf)
    return total

def draw_mixed(draw, xy, text, f, fill):
    x, y = xy
    for ch in text:
        cf = font(FONT_ZH, f.size) if is_cjk(ch) else f
        draw.text((x, y), ch, font=cf, fill=fill)
        x += draw.textlength(ch, font=cf)

def wrap_text(draw, text, f, max_width):
    out = []
    for paragraph in text.splitlines() or [""]:
        line = ""
        for ch in paragraph:
            if line and mixed_width(draw, line + ch, f) > max_width:
                out.append(line.rstrip())
                line = ch.lstrip()
            else:
                line += ch
        if line:
            out.append(line)
    return out

def paragraph(draw, text, y, f, fill=INK, max_width=850, gap=18, center_text=False):
    for line in wrap_text(draw, text, f, max_width):
        x = (W - mixed_width(draw, line, f)) / 2 if center_text else 112
        draw_mixed(draw, (x, y), line, f, fill)
        y += f.size + gap
    return y

def base(item, page):
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    d.text((76, 58), "HSK5JI", font=font(FONT_MNB, 28), fill=INK)
    d.text((W-300, 62), item["series"], font=font(FONT_ZH, 24), fill=MUTED)
    d.line((76, 112, W-76, 112), fill="#D8D3CA", width=2)
    d.text((76, H-82), "ХЯТАД ХЭЛ · БОГИНО ТАЙЛБАР", font=font(FONT_MNB, 20), fill=MUTED)
    d.text((W-150, H-88), f"{page}/4", font=font(FONT_MNB, 24), fill=INK)
    return im, d

def render(item, outdir):
    os.makedirs(outdir, exist_ok=True)
    im, d = base(item, 1)
    rounded(d, (76, 172, 310, 226), 24, ACCENT)
    d.text((105, 183), item["level"], font=font(FONT_ZHB, 24), fill=WHITE)
    center(d, item["hanzi"], 320, font(FONT_ZHB, 118), ACCENT)
    center(d, item["pinyin"], 485, font(FONT_MN, 36), MUTED)
    center(d, item["meaning"], 565, font(FONT_MNB, 34), INK)
    rounded(d, (140, 710, 940, 1020), 34)
    center(d, "ӨНӨӨДРИЙН НЭГ ОЙЛГОЛТ", 770, font(FONT_MNB, 25), MUTED)
    center(d, "Нэг ханз · Нэг утга · Нэг жишээ", 850, font(FONT_MN, 31), INK)
    im.save(os.path.join(outdir, "slide-01.png"), optimize=True)

    im, d = base(item, 2)
    center(d, "БҮТЭЦ БА САНАМЖ", 190, font(FONT_MNB, 31), MUTED)
    parts = item.get("parts", [])
    if len(parts) == 2:
        rounded(d, (130, 300, 950, 500), 34)
        center(d, parts[0] + "   +   " + parts[1], 340, font(FONT_ZHB, 78), ACCENT)
    else:
        center(d, "ХЭРЭГЛЭЭНИЙ ТАЙЛБАР", 340, font(FONT_MNB, 30), ACCENT)
    paragraph(d, item["breakdown"], 590, font(FONT_MN, 31), max_width=850, gap=20)
    im.save(os.path.join(outdir, "slide-02.png"), optimize=True)

    im, d = base(item, 3)
    center(d, "БОДИТ ЖИШЭЭ", 190, font(FONT_MNB, 31), MUTED)
    rounded(d, (100, 300, 980, 790), 34)
    center(d, item["example"], 390, font(FONT_ZHB, 58), ACCENT)
    center(d, item["example_pinyin"], 510, font(FONT_MN, 30), MUTED)
    paragraph(d, item["example_mn"], 650, font(FONT_MNB, 32), center_text=True)
    im.save(os.path.join(outdir, "slide-03.png"), optimize=True)

    im, d = base(item, 4)
    center(d, "САНАЖ АВАХ НЭГ ЗҮЙЛ", 210, font(FONT_MNB, 31), MUTED)
    rounded(d, (100, 340, 980, 800), 34)
    paragraph(d, item["tip"], 455, font(FONT_MNB, 34), max_width=760, gap=22)
    center(d, "ХАДГАЛААД ДАХИН ДАВТААРАЙ", 930, font(FONT_MNB, 29), ACCENT)
    center(d, "HSK5JI · ХЯТАД ХЭЛИЙГ ОЙЛГОМЖТОЙГООР", 1000, font(FONT_MN, 22), MUTED)
    im.save(os.path.join(outdir, "slide-04.png"), optimize=True)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="carousel-out")
    ap.add_argument("--date", default=dt.date.today().isoformat())
    ap.add_argument("--slot", type=int, choices=range(1, 5), default=1)
    args = ap.parse_args()
    date = dt.date.fromisoformat(args.date)
    items = json.load(open(os.path.join(ROOT, "Reel", "carousel-content.json"), encoding="utf-8"))
    item = items[(date.toordinal() * 4 + args.slot - 1) % len(items)]
    render(item, args.out)
    with open(os.path.join(args.out, "caption.txt"), "w", encoding="utf-8") as f:
        f.write(item["caption"] + "\n\n#learnchinese #mandarin #hanzi #hsk #hsk5ji")
    with open(os.path.join(args.out, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump({"date": args.date, "slot": args.slot, "content_id": item["id"], "slides": [f"slide-0{i}.png" for i in range(1,5)]}, f, ensure_ascii=False, indent=2)
    print(f"Rendered slot {args.slot}: {item['id']} · 4 slides · {args.out}")

if __name__ == "__main__":
    main()
