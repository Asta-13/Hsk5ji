"""Бүх видеоны (words5 · scene · story) НЭГДСЭН брэнд загвар: өнгө, хөдөлгөөн, толгой, Ханзи багш, intro/outro.
PIL-ээр зурдаг generator-ууд (make_words5, make_scene) эндээс ашиглана; story-ийн HTML template мөн ижил өнгө/хөдөлгөөнийг (stories/template.html) давтана.
Логик хэмжээс 1080x1920. Instagram UI-д халхлагдахгүй: чухал зүйл y=300..1280 завсарт, Ханзи багш зүүн доор (y≈1290)."""
import math, os, subprocess
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
FPS = 24
HERE = os.path.dirname(os.path.abspath(__file__))

# ---------- өнгө (сайтын dark UI-тай нийцнэ) ----------
NAVY_TOP, NAVY_BOT = (7, 13, 30), (21, 36, 72)
FG, MUTED = '#f4f8ff', '#9fb2d0'
CYAN, GOLD, SEAL, OK = '#54e6ff', '#ffd166', '#ff6b83', '#48e0a4'
CARD, CARD_LINE = '#12213f', '#2f4a78'
KIND = {'words': ('ӨДРИЙН 10 ҮГ', GOLD), 'scene': ('БОДИТ ЯРИА', CYAN), 'story': ('ТҮҮХ', SEAL)}
MASCOT_X, MASCOT_Y, MASCOT_W, MASCOT_H = 48, 1290, 200, 196
SITE = 'asta-13.github.io/Hsk5ji'
BRAND_EN = 'HANZI LAOSHI'
BRAND_TAGLINE = 'ХЯТАД ХЭЛ · МОНГОЛ ТАЙЛБАР'


def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def mix(a, b, t): a, b = (rgb(a) if isinstance(a, str) else a), (rgb(b) if isinstance(b, str) else b); t = max(0.0, min(1.0, t)); return tuple(int(a[i] * (1 - t) + b[i] * t) for i in range(3))


# ---------- easing (story-ийн template.html-тэй ижил томьёо) ----------
def cl(x, a=0.0, b=1.0): return max(a, min(b, x))
def seg(t, a, b): return cl((t - a) / (b - a)) if b > a else (1.0 if t >= b else 0.0)
def eo(x): return 1 - (1 - cl(x)) ** 3
def eio(x): x = cl(x); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def back(x): x = cl(x); c = 2.70158; return 1 + c * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2


# ---------- фонт ----------
_F = {}
def _font(paths, size):
    k = (paths[0], size)
    if k not in _F:
        for p in paths:
            if os.path.exists(p): _F[k] = ImageFont.truetype(p, size); break
        else: raise SystemExit('Фонт олдсонгүй (sudo apt-get install fonts-noto-cjk fonts-dejavu-core)')
    return _F[k]
def zh(size): return _font(['/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', '/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc', '/usr/share/fonts/noto-cjk/NotoSansCJK-Bold.ttc'], size)
def zhs(size): return _font(['/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', '/usr/share/fonts/truetype/noto/NotoSerifCJK-Bold.ttc', '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'], size)
def mn(size): return _font(['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf'], size)


def text_w(d, s, f): return d.textlength(s, font=f)
def center(d, s, y, f, fill=FG, cx=W / 2): d.text((cx - text_w(d, s, f) / 2, y), s, font=f, fill=fill)
def fit(d, s, f_maker, size, maxw, minsize=24):
    while size > minsize and text_w(d, s, f_maker(size)) > maxw: size -= 2
    return f_maker(size)
def wrap(d, s, f, maxw):
    out, cur = [], ''
    for ch in s.split(' ') if ' ' in s else list(s):
        cand = (cur + ' ' + ch).strip() if ' ' in s else cur + ch
        if text_w(d, cand, f) <= maxw or not cur: cur = cand
        else: out.append(cur); cur = ch
    return out + ([cur] if cur else [])


# ---------- хөдөлгөөнт дэвсгэр ----------
_BG = {}
def _static_bg():
    if 'g' not in _BG:
        g = Image.new('RGB', (W, H)); gd = ImageDraw.Draw(g)
        for y in range(H):
            gd.line([(0, y), (W, y)], fill=mix(NAVY_TOP, NAVY_BOT, (y / H) ** 1.2))
        _BG['g'] = g
        glow = Image.new('RGBA', (760, 760), (0, 0, 0, 0)); ImageDraw.Draw(glow).ellipse((130, 130, 630, 630), fill=(84, 230, 255, 70))
        _BG['glow_c'] = glow.filter(ImageFilter.GaussianBlur(90))
        glow = Image.new('RGBA', (760, 760), (0, 0, 0, 0)); ImageDraw.Draw(glow).ellipse((130, 130, 630, 630), fill=(255, 209, 102, 46))
        _BG['glow_g'] = glow.filter(ImageFilter.GaussianBlur(90))
        m = Image.radial_gradient('L').resize((W, H)); _BG['vig'] = m.point(lambda v: int(max(0, v - 120) * 1.05))
        _BG['black'] = Image.new('RGB', (W, H), (0, 0, 0))
    return _BG
PARTS = [((i * 197 + 61) % W, (i * 331 + 113) % H, 6 + (i * 7) % 9, 0.35 + (i % 5) * 0.12, i) for i in range(16)]


def background(t, scenery=None, scenery_alpha=0.0):
    """Бүх видеонд адил: тэнгэрийн градиент + 2 зөөлөн гэрэл (удаан хөдөлнө) + хөвөх бөөмс + булангийн сүүдэр."""
    b = _static_bg(); im = b['g'].copy()
    if scenery is not None and scenery_alpha > 0: im = Image.blend(im, scenery, scenery_alpha)
    im.paste(b['glow_c'], (int(60 + 120 * math.sin(t * 0.35)) - 120, int(300 + 140 * math.cos(t * 0.28)) - 200), b['glow_c'])
    im.paste(b['glow_g'], (int(520 + 130 * math.cos(t * 0.30)) - 120, int(1050 + 120 * math.sin(t * 0.33)) - 200), b['glow_g'])
    d = ImageDraw.Draw(im)
    for x0, y0, r, sp, i in PARTS:
        y = (y0 - t * 38 * sp) % (H + 40) - 20; x = x0 + 16 * math.sin(t * sp * 1.4 + i)
        d.ellipse((x, y, x + r, y + r), fill=mix('#2b4a78', '#7fa6d8', 0.4 + 0.3 * math.sin(t * 1.6 + i)))
    im.paste(b['black'], (0, 0), b['vig'])
    return im


# ---------- толгой + ахиц (бүх видеонд ижил) ----------
def header(im, d, t, kind, lv, num=None, progress=0.0, label=None):
    title, col = KIND[kind]; label = label or title
    d.rounded_rectangle((48, 205, W - 48, 281), 38, fill='#10203d', outline=CARD_LINE, width=2)
    d.rounded_rectangle((62, 219, 226, 267), 24, fill=col); center(d, '汉字老师', 222, zh(32), '#0b1220', 144)
    d.text((250, 209), BRAND_EN, font=mn(19), fill=MUTED)
    d.text((250, 237), label, font=fit(d, label, mn, 30, 560, 22), fill=FG)
    x = W - 70
    if num:
        s = f'#{num}'; f = mn(32); w = text_w(d, s, f); d.rounded_rectangle((x - w - 34, 219, x, 267), 24, fill=col); d.text((x - w - 17, 223), s, font=f, fill='#0b1220'); x -= w + 52
    if lv:
        f = mn(32); w = text_w(d, lv, f); d.rounded_rectangle((x - w - 34, 219, x, 267), 24, fill='#1c3358', outline=col, width=2); d.text((x - w - 17, 223), lv, font=f, fill=col)
    d.rounded_rectangle((62, 300, W - 62, 312), 6, fill='#233b63')
    if progress > 0: d.rounded_rectangle((62, 300, 62 + (W - 124) * cl(progress), 312), 6, fill=col)


# ---------- Ханзи багш (бүх видеонд адил байрлал, адил хөдөлгөөн) ----------
_T = {}
def mascot(im, t, mood='cheer', talk=0.0, x=MASCOT_X, y=MASCOT_Y, scale=1.0, pop=1.0):
    """Floating bob + sway; talk (0..1) = ярьж буй үед давтамжтай «үсрэх»; pop = орж ирэх (0→1)."""
    if mood not in _T: _T[mood] = Image.open(os.path.join(HERE, 'teacher', mood + '.png')).convert('RGBA')
    k = scale * max(0.01, back(pop) if pop < 1 else 1.0)
    w, h = int(MASCOT_W * k * (1 + 0.04 * talk)), int(MASCOT_H * k * (1 + 0.06 * talk))
    sp = _T[mood].resize((max(2, w), max(2, h)), Image.Resampling.LANCZOS).rotate(2.5 * math.sin(t * 2.6), resample=Image.Resampling.BICUBIC, expand=True)
    bob = 9 * math.sin(t * 3.2) - 22 * talk
    im.paste(sp, (int(x + (MASCOT_W * scale - sp.width) / 2), int(y + (MASCOT_H * scale - sp.height) + bob)), sp)


# ---------- нийтлэг бүрэлдэхүүн ----------
def enter(t, t0, dur=0.38, dy=44):
    """(alpha, dy): ижил «доороос гулсан орж ирэх» хөдөлгөөн."""
    p = eo(seg(t, t0, t0 + dur)); return p, (1 - p) * dy


def card(d, box, t, t0, fill=CARD, line=CARD_LINE, radius=40, width=3):
    """Back-easing-ээр «поп» хийж гарч ирэх карт. Буцаах: харагдах хувь (0..1)."""
    p = cl(back(seg(t, t0, t0 + 0.42)), 0, 1.12)
    if p <= 0.02: return 0.0
    x0, y0, x1, y1 = box; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; w, h = (x1 - x0) / 2 * p, (y1 - y0) / 2 * p
    d.rounded_rectangle((cx - w, cy - h, cx + w, cy + h), radius, fill=fill, outline=line, width=width)
    return seg(t, t0 + 0.12, t0 + 0.4)


def fade(col, a, base=(16, 29, 58)): return mix(base, col, a)


def pill(d, cx, y, s, f, fg, bg, padx=34, h=64):
    w = text_w(d, s, f); d.rounded_rectangle((cx - w / 2 - padx, y, cx + w / 2 + padx, y + h), h // 2, fill=bg); d.text((cx - w / 2, y + (h - f.size) / 2 - 4), s, font=f, fill=fg)


def bumper_intro(im, d, t, kind, title, sub, lv=None):
    """Нээлт: цагираг тэлэх + багш орж ирэх + гарчиг «поп»."""
    _, col = KIND[kind]
    for i in range(3):
        p = seg(t, 0.05 + i * 0.22, 0.95 + i * 0.22)
        if 0 < p < 1: r = 110 + 400 * eo(p); d.ellipse((W / 2 - r, 800 - r, W / 2 + r, 800 + r), outline=mix((16, 29, 58), col, 0.7 * (1 - p)), width=5)
    a, dy = enter(t, 0.15, 0.45, 70)
    cjk = any('\u4e00' <= c <= '\u9fff' for c in title)
    f = fit(d, title, zh if cjk else mn, 92, W - 140, 46); center(d, title, 960 + dy, f, fade(FG, a))
    if sub: center(d, sub, 1090 + dy, fit(d, sub, mn, 42, W - 160, 26), fade(col, a))
    if lv: pill(d, W / 2, 1190 + dy, lv, mn(40), '#0b1220', fade(col, a))
    mascot(im, t, 'hi', x=W / 2 - 200, y=520, scale=2.0, pop=seg(t, 0.0, 0.6))


def bumper_outro(im, d, t, line1, line2=None, kind='words'):
    """Төгсгөл: CTA 3 товч дараалан орж ирнэ + сайтын хаяг."""
    _, col = KIND[kind]
    a, dy = enter(t, 0.0, 0.4); center(d, line1, 520 + dy, fit(d, line1, mn, 66, W - 140, 36), fade(FG, a))
    if line2: a2, dy2 = enter(t, 0.15, 0.4); center(d, line2, 620 + dy2, fit(d, line2, mn, 46, W - 160, 28), fade(col, a2))
    for i, (s, c) in enumerate((('ХАДГАЛ', GOLD), ('ДАГА', SEAL), ('НАЙЗДАА ИЛГЭЭ', CYAN))):
        p = card(d, (180, 760 + i * 130, W - 180, 860 + i * 130), t, 0.35 + i * 0.22, fill='#10203d', line=c, radius=50, width=3)
        if p > 0.5: center(d, s, 786 + i * 130, mn(40), fade(c, p))
    a3, _ = enter(t, 1.3, 0.4); center(d, BRAND_EN, 1135, mn(30), fade(GOLD, a3))\n    center(d, SITE, 1190, mn(36), fade(MUTED, a3))
    mascot(im, t, 'cheer', pop=seg(t, 0.2, 0.8))


def scenery_tint(layer, strength=0.9):
    """Өөр өнгөтэй (pastel) дэвсгэр зургийг брэндийн navy-д уусган харлуулна."""
    return Image.blend(Image.new('RGB', (W, H), NAVY_BOT), layer, 1 - strength)


# ---------- кодлогч ----------
def encode(draw_frame, n, fps, wav, out, crf='18', duration=None):
    """draw_frame(i) -> PIL.Image (1080x1920). JPEG-ээр ffmpeg рүү дамжуулж, аудиотай H.264 (+faststart) болгоно."""
    dur = duration if duration is not None else n / fps
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(fps), '-c:v', 'mjpeg', '-i', '-']
    if wav: cmd += ['-i', wav]
    cmd += ['-t', f'{dur:.3f}', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', crf, '-profile:v', 'high',
            '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', '30']
    cmd += (['-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-af', 'apad'] if wav else ['-an']) + ['-movflags', '+faststart', out]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    try:
        for i in range(n):
            im = draw_frame(i); im.save(ff.stdin, 'JPEG', quality=93, subsampling=0)
        ff.stdin.close()
    except BrokenPipeError: pass
    if ff.wait() != 0: raise SystemExit('ffmpeg алдаа (brand.encode)')
    return out
