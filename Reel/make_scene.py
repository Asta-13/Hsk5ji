#!/usr/bin/env python3
"""Богино харилцан яриа (reel, 9:16 mp4). scenes.json доторх 40 өөрийн зохиосон яриаг дарааллаар нь хийнэ.
Хэрэглээ: python3 reel/make_scene.py [--index N] [--silent] [--min-gap МИНУТ]"""
import argparse, json, os, struct, subprocess, sys, tempfile, time, wave
from PIL import Image, ImageDraw
import make_reel as M
import series as SR
import math
import brand as B
from make_reel import say, join, probe, silence, SITE
W, H = B.W, B.H

OUT = M.OUT
PAIRS = [('zh-CN-XiaoxiaoNeural', 'zh-CN-YunxiNeural'), ('zh-CN-XiaoyiNeural', 'zh-CN-YunjianNeural'), ('zh-CN-XiaoxiaoNeural', 'zh-CN-YunyangNeural')]
FPS = B.FPS   # бүх видеонд нэг давтамж (брэнд)

def envelope(path, fps=FPS):
    """Дууны хүч (0..1) кадр тус бүрээр → амны нээлтийг дуутай тааруулна (lip-sync)."""
    try:
        w = wave.open(path); n, sr, ch = w.getnframes(), w.getframerate(), w.getnchannels()
        raw = w.readframes(n); data = struct.unpack('<%dh' % (len(raw) // 2), raw)[::ch]
    except Exception: return []
    step = max(1, sr // fps); out = []
    for i in range(0, len(data), step):
        seg = data[i:i + step]
        out.append((sum(x * x for x in seg) / max(1, len(seg))) ** 0.5)
    m = max(out) if out else 1
    return [min(1.0, v / (m * 0.6)) if m > 0 else 0 for v in out]
COL = {'A': B.GOLD, 'B': B.CYAN}
ROLE_SHORT = {'Шинэ оюутан':'ШИНЭ ОЮУТАН','Шинэ найз':'ШИНЭ ТАНИЛ','Найз охин':'НАЙЗ','Найз залуу':'НАЙЗ','Оюутан охин':'ОЮУТАН','Оюутан залуу':'ОЮУТАН','Худалдан авагч':'ХУДАЛДАН АВАГЧ','Худалдагч':'ХУДАЛДАГЧ','Зорчигч':'ЗОРЧИГЧ','Жолооч':'ЖОЛООЧ','Эмч':'ЭМЧ','Өвчтөн':'ӨВЧТӨН','Багш':'БАГШ','Сурагч':'СУРАГЧ','Зөөгч':'ЗӨӨГЧ','Үйлчлүүлэгч':'ҮЙЛЧЛҮҮЛЭГЧ'}
def role_label(value):
    value = value.strip()
    if value in ROLE_SHORT: return ROLE_SHORT[value]
    value = value.split('(')[0].strip()
    if len(value) > 16: value = value[:15] + '…'
    return value.upper()


THEMES = [
    ('hospital', '医病药'), ('transport', '出租车路车站火车机场飞机票'), ('market', '水果价钱市场衣服买还价手机'),
    ('restaurant', '饭吃餐菜做饭厨'), ('school', '教室学图书馆大学专业考试面试工作电脑签证'), ('hotel', '酒店房间租住旅行'),
]
FALL = ['home', 'park', 'street']
def theme_of(sc, num):
    t = sc['title_zh']
    for name, keys in THEMES:
        if any(k in t for k in keys): return name
    return FALL[num % len(FALL)]

def set_bg(d, th):
    FL = 1610
    def rect(a, b, c, e, col, r=0): d.rounded_rectangle([a, b, c, e], r, fill=col)
    if th == 'hospital':
        rect(0, 900, W, FL, '#e0f2fe'); rect(0, FL - 20, W, H, '#94a3b8')
        rect(430, 960, 650, 1180, '#ffffff', 30); rect(520, 985, 560, 1155, '#ef4444'); rect(465, 1040, 615, 1100, '#ef4444')
        rect(80, 1250, 300, 1330, '#bae6fd', 20); rect(780, 1250, 1000, 1330, '#bae6fd', 20)
    elif th == 'transport':
        rect(0, 1000, W, FL - 70, '#334155'); rect(0, FL - 70, W, H, '#475569')
        for x in range(0, W, 180): rect(x, FL - 150, x + 90, FL - 135, '#facc15')
        rect(80, 880, 330, 1000, '#1e293b', 20); rect(380, 840, 700, 1000, '#0f172a', 20); rect(760, 900, 1020, 1000, '#1e293b', 20)
        for x in (110, 410, 790): rect(x, 900, x + 40, 930, '#fde047')
        rect(700, 1370, 1010, 1470, '#ef4444', 40); d.ellipse([730, 1440, 790, 1500], fill='#0f172a'); d.ellipse([920, 1440, 980, 1500], fill='#0f172a')
    elif th == 'market':
        rect(0, 900, W, FL, '#fef3c7'); rect(0, FL - 20, W, H, '#a16207')
        for i in range(8): rect(40 + i * 125, 880, 40 + i * 125 + 125, 980, '#ef4444' if i % 2 == 0 else '#ffffff')
        rect(60, 1230, 1020, 1300, '#92400e', 14)
        for i, c in enumerate(['#ef4444', '#f97316', '#84cc16', '#facc15', '#ef4444', '#f97316', '#84cc16']): d.ellipse([110 + i * 130, 1180, 190 + i * 130, 1260], fill=c)
    elif th == 'restaurant':
        rect(0, 900, W, FL, '#7c2d12'); rect(0, FL - 20, W, H, '#451a03')
        for x in (200, 540, 880): d.line([(x, 880), (x, 1000)], fill='#fde68a', width=6); d.ellipse([x - 60, 1000, x + 60, 1070], fill='#fde68a')
        rect(260, 1400, 820, 1440, '#d97706', 12); rect(300, 1440, 330, 1610, '#b45309'); rect(750, 1440, 780, 1610, '#b45309')
        d.ellipse([440, 1340, 640, 1400], fill='#ffffff'); d.ellipse([480, 1350, 600, 1385], fill='#f97316')
    elif th == 'school':
        rect(0, 900, W, FL, '#ccfbf1'); rect(0, FL - 20, W, H, '#a8a29e')
        rect(160, 940, 920, 1250, '#14532d', 16); rect(180, 960, 900, 1230, '#166534', 10)
        d.line([(260, 1030), (520, 1030)], fill='white', width=8); d.line([(260, 1100), (700, 1100)], fill='white', width=8); d.line([(260, 1170), (600, 1170)], fill='white', width=8)
        rect(60, 1380, 260, 1420, '#a16207'); rect(820, 1380, 1020, 1420, '#a16207')
    elif th == 'hotel':
        rect(0, 900, W, FL, '#ede9fe'); rect(0, FL - 20, W, H, '#7c3aed')
        rect(80, 960, 360, 1240, '#bfdbfe', 14); d.line([(220, 960), (220, 1240)], fill='white', width=8); d.line([(80, 1100), (360, 1100)], fill='white', width=8)
        rect(560, 1300, 1030, 1480, '#fda4af', 30); rect(560, 1250, 760, 1330, '#ffffff', 30)
    elif th == 'park':
        rect(0, 900, W, FL, '#bae6fd'); rect(0, FL - 120, W, H, '#16a34a')
        d.ellipse([820, 940, 960, 1080], fill='#fde047')
        for x in (120, 940): d.rectangle([x - 18, 1280, x + 18, FL - 100], fill='#92400e'); d.ellipse([x - 110, 1080, x + 110, 1320], fill='#15803d')
    elif th == 'street':
        rect(0, 900, W, FL - 70, '#cbd5e1'); rect(0, FL - 70, W, H, '#475569')
        for i, (x, h) in enumerate([(40, 380), (260, 300), (480, 440), (720, 330), (900, 400)]):
            rect(x, FL - 70 - h, x + 180, FL - 70, ['#64748b', '#94a3b8', '#475569', '#78716c', '#64748b'][i])
            for yy in range(FL - 70 - h + 30, FL - 120, 70): rect(x + 30, yy, x + 70, yy + 36, '#fde68a'); rect(x + 110, yy, x + 150, yy + 36, '#fde68a')
    else:  # home
        rect(0, 900, W, FL, '#fce7f3'); rect(0, FL - 20, W, H, '#92400e')
        rect(120, 960, 360, 1180, '#bfdbfe', 14); d.line([(240, 960), (240, 1180)], fill='white', width=8)
        rect(640, 1250, 1010, 1420, '#a78bfa', 36); rect(640, 1180, 1010, 1290, '#8b5cf6', 36)

SCENERY = {}
def scenery(th):
    """Хуучин pastel дэвсгэр зургийг (set_bg) нэг удаа зурж, брэндийн navy-д уусган харлуулна (кадр бүрт дахин зурахгүй)."""
    if th not in SCENERY:
        im = B._static_bg()['g'].copy(); set_bg(ImageDraw.Draw(im), th); SCENERY[th] = B.scenery_tint(im, 0.55)
    return SCENERY[th]


def teacher_character(im, t, mood="cheer", talk=0.0, pop=1.0):
    """Ханзи багшийн PNG дүрийг брэндийн нэг байрлалд (зүүн доод) байрлуулна; ярихад үсэрнэ."""
    B.mascot(im, t, mood, talk=talk, pop=pop)


def pinyin_of(zh):
    from pypinyin import pinyin, Style
    return ' '.join(x[0] for x in pinyin(zh, style=Style.TONE) if x[0].isalpha())


def draw_karaoke(d, lines, f, x, y, step, done, col_on, col_off):
    """Хятад мөрийг тэмдэгт тэмдэгтээр будна: `done` хүртэлх тэмдэгт гэрэлтэнэ (дуутай хамт)."""
    n = 0
    for l in lines:
        cx = x
        for ch in l:
            d.text((cx, y), ch, font=f, fill=col_on if n < done else col_off); cx += d.textlength(ch, font=f); n += 1
        y += step
    return y


def frame(sc, upto, t, dur, spoke, th='home', mo=0.0):
    """t — секунд, spoke — энэ мөрийн дууны хугацаа. Сэдвийн дэвсгэр + яриа «поп» + мөр бүр дуугарах үед гэрэлтэнэ."""
    L = sc['lines']; n = len(L); who, zh, mn = L[upto]
    im = B.background(t, scenery(th), 0.5 if t > 0 else 0.5); d = ImageDraw.Draw(im)
    prog = min(1, (upto + t / max(dur, .01)) / n)
    B.header(im, d, t, 'scene', f"HSK {sc['level']}", M.BADGE[1] if M.BADGE else None, prog, 'БОДИТ ЯРИА')
    B.center(d, sc['title_zh'], 335, B.fit(d, sc['title_zh'], B.zh, 62, W - 140, 36), B.FG)
    B.center(d, sc['title_mn'], 415, B.fit(d, sc['title_mn'], B.mn, 32, W - 160, 20), B.GOLD)
    col = COL[who]
    # өмнөх мөр — жижиг, бүдэг, дээр нь
    if upto > 0:
        pw, pz, _ = L[upto - 1]; fz = B.fit(d, pz, B.zh, 38, 700, 24); pw_ = d.textlength(pz, font=fz)
        a, dy = B.enter(t, 0.0, 0.3, 20)
        x0 = 70 if pw == 'A' else W - 70 - (pw_ + 60); B.card(d, (x0, 490, x0 + pw_ + 60, 560), 9, 0, fill='#142643', line='#2b4a78', radius=30, width=2)
        d.text((x0 + 30, 505), pz, font=fz, fill=B.mix((16, 29, 58), B.MUTED, 0.9))
    # ярьж буй дүр
    label = role_label(sc['role_a'] if who == 'A' else sc['role_b'])
    a, dy = B.enter(t, 0.0, 0.3, 30)
    pw = d.textlength(label, font=B.mn(30)) + 70
    px = 70 + pw / 2 if who == 'A' else W - 70 - pw / 2
    B.pill(d, px, 590 + dy, label, B.mn(30), '#0b1220', B.fade(col, a), padx=35, h=54)
    for sz in ((70, 62, 54, 48) if len(zh) <= 10 else (58, 52, 48, 44)):
        fz = B.zh(sz); zl = B.wrap(d, zh, fz, W - 250)
        if len(zl) <= 1 or len(zl[-1]) > 2: break
    py = pinyin_of(zh); fp = B.mn(33); pl = B.wrap(d, py, fp, W - 250)[:2]
    fm = B.mn(42); ml = B.wrap(d, mn, fm, W - 250)[:3]
    zst = int(fz.size * 1.3)
    hh = len(zl) * zst + len(pl) * 46 + len(ml) * 58 + 100
    x0, x1 = (50, W - 130) if who == 'A' else (130, W - 50)
    top = 660; bot = top + hh
    p = B.card(d, (x0, top, x1, bot), t, 0.05, fill='#10203d', line=col, radius=48, width=5)
    tail_x = x0 + 70 if who == 'A' else x1 - 70   # ярианы «сүүл»
    if p > 0.9: d.polygon([(tail_x - 24, top - 2), (tail_x + 24, top - 2), (tail_x, top - 40)], fill=col)
    if p > 0.5:
        frac = min(1.0, max(0.0, (t - 0.12) / max(spoke * 0.92, .3)))
        done = int(round(frac * len(zh))); tx = x0 + 48; y = top + 30
        y = draw_karaoke(d, zl, fz, tx, y, zst, done, col, B.FG)
        for l in pl: d.text((tx, y), l, font=fp, fill=B.fade(B.CYAN, p)); y += 46
        y += 14
        d.rounded_rectangle((tx - 14, y - 6, x1 - 34, y + len(ml) * 58 + 8), 22, fill='#162c52')
        for l in ml: d.text((tx, y), l, font=fm, fill=B.fade(B.FG, p)); y += 58
    talk = min(1.0, mo) if t < spoke else 0.0
    teacher_character(im, t, "cheer" if who == "A" else "think", talk)
    # ярилцагчдын ахицын цэгүүд (зүүн доод биш — баруун доод аюулгүй бүс)
    return im


def hook_frame(sc, t, dur):
    im = B.background(t, scenery(theme_of(sc, 0)), 0.35); d = ImageDraw.Draw(im)
    B.header(im, d, t, 'scene', f"HSK {sc['level']}", M.BADGE[1] if M.BADGE else None, 0.0, 'БОДИТ ЯРИА')
    B.bumper_intro(im, d, t, 'scene', sc['title_zh'], sc['title_mn'], 'Чи хэдийг нь ойлгов?')
    return im


def end_frame(sc, t, dur):
    im = B.background(t, scenery(theme_of(sc, 0)), 0.35); d = ImageDraw.Draw(im)
    B.header(im, d, t, 'scene', f"HSK {sc['level']}", M.BADGE[1] if M.BADGE else None, 1.0, 'ДАХИН СОНС')
    B.bumper_outro(im, d, t, 'Ойлгосон бол комментдоо 1 гэж бичээрэй', 'Дараагийн ярианд бэлэн үү?', 'scene')
    return im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--index', type=int); ap.add_argument('--silent', action='store_true'); ap.add_argument('--min-gap', type=int, default=0)
    a = ap.parse_args()
    M.start_watchdog()
    st = SR.load()
    if SR.too_soon(st, 'scene', a.min_gap):
        print('Алгасав'); SR.skip_out(); return
    words, _ = M.load(); SR.init(st, M.ordered(words))
    S = json.load(open(os.path.join(M.HERE, 'scenes.json'), encoding='utf8'))
    sid = lambda x: x['title_zh']
    SR.seed_done(st, 'scene', [sid(x) for x in S], st['seed'].get('scene', 0))
    if a.index is not None: sc, sn = S[a.index % len(S)], None; num = a.index
    else: sc, _ = SR.pick(st, 'scene', S, lambda x: x['level'], sid); sn = SR.num(st, 'scene'); num = sn - 1   # num: өнгө/хоолойн эргэлтэд
    M.BADGE = ('scene', sn) if sn else None; th = theme_of(sc, num)
    VOICE = dict(zip('AB', PAIRS[num % len(PAIRS)]))
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        segs = []
        def still(kind, wav_text, mood, tail):
            """Монгол voice-over хийхгүй: hook/outro-г зөвхөн хадмалтай, богино нам гүм хэсгээр гаргана."""
            M.TEACHER_MOOD = mood
            aud = os.path.join(tmp, kind + '.wav'); silence(aud, max(1.2, tail + 2.2))
            d_ = probe(aud); mp4 = os.path.join(tmp, kind + '.mp4'); fn = hook_frame if kind == 'hook' else end_frame
            B.encode(lambda k: fn(sc, k / FPS, d_), int(d_ * FPS) + 1, FPS, aud, mp4, duration=d_)
            segs.append(mp4)
        still('hook', '', 'hi', 0.6)
        # Эхлээд бүх дууг үүсгэнэ: сервис доголдвол зураг зурахаас өмнө түргэн зогсоно.
        wavs = [say(zh, VOICE[who], '-6%', tmp, i, a.silent) for i, (who, zh, mn) in enumerate(sc['lines'])]
        if M.TTS_FAIL and not a.silent: sys.exit('Дуу үүсгэж чадсангүй: ' + ', '.join(M.TTS_FAIL))
        for i, (who, zh, mn) in enumerate(sc['lines']):
            w1 = wavs[i]; env = envelope(w1, 10)
            pause = os.path.join(tmp, f'p{i}.wav'); silence(pause, 0.45 if i < len(sc['lines']) - 1 else 0.8)
            aud = os.path.join(tmp, f'a{i}.wav'); join([w1, pause], 0, aud)
            dur = probe(aud)
            mp4 = os.path.join(tmp, f's{i}.mp4'); spoke = probe(w1); frames = max(2, int(dur * FPS))
            B.encode(lambda k: frame(sc, i, k / FPS, dur, spoke, th, env[int(k / FPS * 10)] if int(k / FPS * 10) < len(env) else 0), frames, FPS, aud, mp4, duration=dur)
            segs.append(mp4)
        M.TEACHER_MOOD = 'think'     # багш орчуулгыг тайлбарлаж өгнө
        tr = ' '.join(m.rstrip('.!?') + '.' for _, _, m in sc['lines'])
        still('end', 'Орчуулбал. ' + tr + ' Ойлгосон бол комментдоо нэг гэж бичээрэй.', 'cheer', 2.0)
        lst = os.path.join(tmp, 'l.txt'); open(lst, 'w').write(''.join(f"file '{s}'\n" for s in segs))
        out = os.path.join(OUT, SR.file_name('scene', sn) if sn else f'scene-manual-{num + 1:04d}.mp4')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c:v', 'copy', '-af', M.LOUDNORM, '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-movflags', '+faststart', out], check=True)
    zh_all = '\n'.join(f'{w}: {z}' for w, z, m in sc['lines'])
    mn_all = '\n'.join(f'{w}: {m}' for w, z, m in sc['lines'])
    cap = (f"🎬 {sc['title_zh']} — {sc['title_mn']}\n🎓 HSK {sc['level']}" + (f" · Яриа №{sn}" if sn else "") + f"\n\n{zh_all}\n\n🇲🇳 Орчуулга:\n{mn_all}\n\n"
           f"💾 Хадгалаад дараа дахин үзээрэй ❤️ Хятад хэл сурдаг найздаа ч илгээгээрэй\n\n" + (SR.series_line(st, 'scene', sn) + "\n\n" if sn else "") + f"👉 Үнэгүй сурах сайт: {SITE}\n\n#HSK #HSK{sc['level']} #хятадхэл #хятадхэлсурах #learnchinese #mandarin #中文 #монгол")
    open(out[:-4] + '.txt', 'w', encoding='utf8').write(cap)
    if sn and (not a.silent or os.environ.get('REEL_TEST_STATE') == '1'):
        SR.finish(st, 'scene', 'scene', sid(sc)); SR.save(st)
    print('Бэлэн:', out, round(probe(out), 1), 'сек', 'TTS алдаа:' if M.TTS_FAIL else '', M.TTS_FAIL)
    if M.TTS_FAIL and not a.silent:
        os.remove(out); sys.exit('Дуу үүсгэж чадсангүй')

if __name__ == '__main__': main()
