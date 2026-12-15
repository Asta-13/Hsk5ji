#!/usr/bin/env python3
"""Hanzi Laoshi branded 4:5 carousel renderer; shares the Reel navy/cyan/gold identity."""
import argparse
import datetime as dt
import json
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1080, 1350
NAVY_TOP, NAVY_BOT = "#070D1E", "#152448"
FG, MUTED = "#F4F8FF", "#9FB2D0"
CYAN, GOLD = "#54E6FF", "#FFD166"
CARD, CARD_LINE = "#12213F", "#2F4A78"
MASCOT = os.path.join(ROOT, "Reel", "teacher", "cheer.png")
FONT_ZH = ["/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", "/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc"]
FONT_ZHR = ["/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", "/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc"]
FONT_MN = ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"]
FONT_MNB = ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"]

def font(paths, size):
    for path in paths:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    raise RuntimeError("Required Noto CJK / DejaVu fonts are missing")

def is_cjk(ch):
    code = ord(ch)
    return 0x3400 <= code <= 0x9FFF or 0xF900 <= code <= 0xFAFF

def mixed_width(draw, text, f):
    return sum(draw.textlength(ch, font=font(FONT_ZHR if is_cjk(ch) else FONT_MN, f.size)) for ch in text)

def draw_mixed(draw, xy, text, f, fill):
    x, y = xy
    for ch in text:
        cf = font(FONT_ZHR if is_cjk(ch) else (FONT_MNB if f.path in FONT_MNB else FONT_MN), f.size)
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

def center(draw, text, y, f, fill=FG):
    width = mixed_width(draw, text, f)
    draw_mixed(draw, ((W - width) / 2, y), text, f, fill)

def paragraph(draw, text, y, f, fill=FG, max_width=830, gap=18, centered=False):
    for line in wrap_text(draw, text, f, max_width):
        x = (W - mixed_width(draw, line, f)) / 2 if centered else 112
        draw_mixed(draw, (x, y), line, f, fill)
        y += f.size + gap
    return y

def background():
    im = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(im)
    top = (7, 13, 30)
    bottom = (21, 36, 72)
    for y in range(H):
        t = (y / H) ** 1.2
        col = tuple(int(top[i] * (1 - t) + bottom[i] * t) for i in range(3))
        d.line((0, y, W, y), fill=col)
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((650, 180, 1190, 720), fill=(84, 230, 255, 34))
    gd.ellipse((-220, 800, 430, 1450), fill=(255, 209, 102, 24))
    glow = glow.filter(ImageFilter.GaussianBlur(100))
    im = Image.alpha_composite(im.convert("RGBA"), glow)
    d = ImageDraw.Draw(im)
    for i in range(18):
        x = (i * 197 + 61) % W
        y = (i * 331 + 113) % H
        r = 3 + (i * 7) % 6
        d.ellipse((x, y, x+r, y+r), fill="#35547F")
    return im.convert("RGB")

def mascot(im, x=72, y=1110, width=142):
    if not os.path.exists(MASCOT):
        raise RuntimeError("Hanzi Laoshi mascot is missing: " + MASCOT)
    mark = Image.open(MASCOT).convert("RGBA")
    ratio = width / mark.width
    mark = mark.resize((width, int(mark.height * ratio)), Image.Resampling.LANCZOS)
    im.paste(mark, (x, y), mark)

def base(item, page):
    im = background()
    d = ImageDraw.Draw(im)
    # Shared video identity: Chinese brand pill + English wordmark + category.
    d.rounded_rectangle((58, 48, 250, 112), 30, fill=CYAN)
    center(d, "汉字老师", 61, font(FONT_ZH, 34), NAVY_TOP)
    d.text((278, 48), "HANZI LAOSHI", font=font(FONT_MNB, 25), fill=FG)
    d.text((278, 80), "HSK5JI  ·  МОНГОЛ ХЭЛЭЭР", font=font(FONT_MN, 18), fill=MUTED)
    series = item["series"]
    sf = font(FONT_ZH, 22)
    d.text((W-70-d.textlength(series,font=sf), 68), series, font=sf, fill=GOLD)
    d.rounded_rectangle((62, 137, W-62, 145), 4, fill="#233B63")
    d.rounded_rectangle((62, 137, 62+(W-124)*page/4, 145), 4, fill=CYAN)
    # Bottom brand strip and existing mascot art, reused from Reel/teacher.
    mascot(im)
    d = ImageDraw.Draw(im)
    d.text((242, 1170), "ХЯТАД ХЭЛИЙГ ОЙЛГОМЖТОЙГООР", font=font(FONT_MNB, 20), fill=FG)
    d.text((242, 1204), "@HANZILAOSHI  ·  HSK5JI", font=font(FONT_MN, 17), fill=MUTED)
    d.text((W-112, H-66), f"{page}/4", font=font(FONT_MNB, 24), fill=GOLD)
    return im, d

def panel(draw, box, radius=34):
    draw.rounded_rectangle(box, radius=radius, fill=CARD, outline=CARD_LINE, width=2)

def render(item, outdir):
    os.makedirs(outdir, exist_ok=True)
    # Slide 1: clear hook
    im, d = base(item, 1)
    level = item["level"]
    d.rounded_rectangle((78, 205, 290, 262), 25, fill=GOLD)
    d.text((104, 216), level, font=font(FONT_MNB, 23), fill=NAVY_TOP)
    center(d, item["hanzi"], 350, font(FONT_ZH, 116), FG)
    center(d, item["pinyin"], 505, font(FONT_MN, 36), CYAN)
    center(d, item["meaning"], 580, font(FONT_MNB, 32), FG)
    panel(d, (120, 760, 960, 1005))
    center(d, "ӨНӨӨДРИЙН САНАМЖ", 825, font(FONT_MNB, 25), GOLD)
    paragraph(d, item.get("hook", "Энэ ханзыг чи өмнө нь харж байсан уу?"), 885, font(FONT_MNB, 29), max_width=760, gap=18, centered=True)
    im.save(os.path.join(outdir, "slide-01.png"), optimize=True)

    # Slide 2: structure / memory
    im, d = base(item, 2)
    center(d, "БҮТЭЦ БА САНАМЖ", 205, font(FONT_MNB, 31), GOLD)
    parts = item.get("parts", [])
    panel(d, (110, 310, 970, 520))
    if parts:
        center(d, "   +   ".join(parts), 365, font(FONT_ZH, 68), CYAN)
    else:
        center(d, "ХЭРЭГЛЭЭ", 375, font(FONT_MNB, 32), CYAN)
    paragraph(d, item["breakdown"], 600, font(FONT_MN, 29), max_width=840, gap=22)
    im.save(os.path.join(outdir, "slide-02.png"), optimize=True)

    # Slide 3: one natural example
    im, d = base(item, 3)
    center(d, "БОДИТ ЖИШЭЭ", 205, font(FONT_MNB, 31), GOLD)
    panel(d, (100, 330, 980, 835))
    center(d, item["example"], 420, font(FONT_ZH, 54), FG)
    center(d, item["example_pinyin"], 535, font(FONT_MN, 29), CYAN)
    paragraph(d, item["example_mn"], 665, font(FONT_MNB, 31), max_width=820, centered=True)
    im.save(os.path.join(outdir, "slide-03.png"), optimize=True)

    # Slide 4: one takeaway + soft CTA
    im, d = base(item, 4)
    center(d, "ЖИЖИГ СОРИЛ", 220, font(FONT_MNB, 30), GOLD)
    panel(d, (100, 340, 980, 900))
    paragraph(d, item.get("quiz_question", item["tip"]), 410, font(FONT_MNB, 31), max_width=790, gap=22, centered=True)
    options = item.get("quiz_options", [])
    oy = 590
    for idx, option in enumerate(options[:3]):
        d.rounded_rectangle((170, oy + idx * 88, 910, oy + 65 + idx * 88), 26, fill="#1B3157", outline=CARD_LINE, width=2)
        paragraph(d, f"{chr(65 + idx)}. {option}", oy + 14 + idx * 88, font(FONT_MN, 24), max_width=670, gap=10)
    center(d, "ХАРИУЛТАА COMMENT-Д БИЧЭЭРЭЙ", 990, font(FONT_MNB, 25), CYAN)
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
        f.write(item["caption"] + "\n\n#learnchinese #mandarin #hanzi #hsk #hsk5ji #hanzilaoshi")
    with open(os.path.join(args.out, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump({"date": args.date, "slot": args.slot, "content_id": item["id"], "slides": [f"slide-0{i}.png" for i in range(1,5)]}, f, ensure_ascii=False, indent=2)
    print(f"Rendered branded slot {args.slot}: {item['id']} · 4 slides · {args.out}")

if __name__ == "__main__":
    main()
