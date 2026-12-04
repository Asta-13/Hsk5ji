#!/usr/bin/env python3
"""Daily 10 words — НЭГДСЭН брэнд загвартай (brand.py) цуврал видео.
Нэг үг = нэг карт: карт «поп» хийж гарч ирнэ → ханз бичигдэх мэт зүүнээс баруун тийш нээгдэнэ → дуудах үед гэрэлтэж цагираг цохилно →
пиньинь, Монгол утга дараалан гулсаж орно. Төгсгөлд шалгалт (карт дараалан гарна, тоолуур), хариулт (✓ поп).
Хятад дуудлага + Монгол хадмал (Монгол дуу хоолой байхгүй), Ханзи багш (汉字老师) бүх видеонд ижил байрлалтай."""
import argparse, datetime, json, math, os, re, subprocess, sys, tempfile
from PIL import Image, ImageDraw
import make_reel as M
import series as SR
import brand as B
from make_reel import say, join, probe, silence

OUT = M.OUT
W, H = B.W, B.H
FPS = B.FPS


def teacher(im, t, mood="cheer", talk=0.0, pop=1.0):
    """Аппын өөрийн Ханзи багш (汉字老师) PNG дүрийг брэндийн нэг байрлалд буцаан байрлуулна."""
    B.mascot(im, t, mood, talk=talk, pop=pop)


def clean(mn_text): return re.sub(r"\s*\(.*?\)", "", mn_text).strip()


def hanzi_font(d, han, maxw=820):
    size = 330 if len(han) == 1 else 260 if len(han) == 2 else 200 if len(han) == 3 else 150
    return B.fit(d, han, B.zh, size, maxw, 56)


def draw_hanzi(im, d, han, t, speaking, reveal):
    """Ханз зүүнээс баруун тийш «бичигдэх» мэт нээгдэнэ; дуудах үед алтлаг + цагираг цохилно."""
    f = hanzi_font(d, han); tw = d.textlength(han, font=f); y = 415
    col = B.GOLD if speaking else B.FG
    if speaking:
        pulse = 0.5 + 0.5 * math.sin(t * 9)
        rx, ry = tw / 2 + 80 + 14 * pulse, f.size * 0.62 + 40 + 10 * pulse
        d.ellipse((W / 2 - rx, y + f.size * 0.52 - ry, W / 2 + rx, y + f.size * 0.52 + ry), outline=B.mix((16, 29, 58), B.CYAN, 0.55 + 0.35 * pulse), width=5)
    layer = Image.new("RGBA", (int(tw) + 60, int(f.size * 1.5)), (0, 0, 0, 0))
    ImageDraw.Draw(layer).text((30, 0), han, font=f, fill=col)
    wpx = int(layer.width * reveal)
    if wpx > 2:
        part = layer.crop((0, 0, wpx, layer.height)); im.paste(part, (int(W / 2 - tw / 2 - 30), y), part)


def scene_frame(kind, t, dur, lv, index=0, total=10, word=None, quiz_words=None, win=None):
    im = B.background(t); d = ImageDraw.Draw(im)
    num = M.BADGE[1] if M.BADGE else None
    label = {"intro": "ӨДРИЙН 10 ҮГ", "word": "ШИНЭ ҮГ", "quiz": "ӨӨРИЙГӨӨ ШАЛГА", "answer": "ЗӨВ ХАРИУ", "outro": "ӨНӨӨДРИЙН СОРИЛ"}[kind]
    prog = 0.0 if kind == "intro" else 1.0 if kind == "outro" else min(1, max(0, (index + t / max(dur, .01)) / max(total, 1)))
    lvl = f"HSK {lv}"
    talk = 0.0
    if kind == "intro":
        B.bumper_intro(im, d, t, "words", "10 ШИНЭ ҮГ", "Хятад хэлээ өнөөдөр ахиулъя", lvl)
    elif kind == "word":
        han, py, mean = word
        B.card(d, (72, 360, 1008, 1250), t, 0.0, radius=52)
        a, dy = B.enter(t, 0.12); B.pill(d, W / 2, 392 + dy, f"{index + 1:02d} / 10", B.mn(30), "#0b1220", B.fade(B.CYAN, a), padx=30, h=54)
        speaking = bool(win) and any(x <= t < y for x, y in win)
        draw_hanzi(im, d, han, t, speaking, B.eo(B.seg(t, 0.2, 0.95)))
        a, dy = B.enter(t, 0.7); B.center(d, py, 880 + dy, B.fit(d, py, B.mn, 64, 820, 30), B.fade(B.GOLD, a))
        d.line((150, 975, 930, 975), fill="#34507e", width=3)
        a, dy = B.enter(t, 1.0); B.center(d, "МОНГОЛ УТГА", 1000 + dy, B.mn(28), B.fade(B.CYAN, a))
        a, dy = B.enter(t, 1.15); lines = B.wrap(d, clean(mean), B.mn(52), 800)[:2]
        for n, line in enumerate(lines): B.center(d, line, 1055 + n * 74 + dy, B.fit(d, line, B.mn, 52, 800, 28), B.fade(B.FG, a))
        talk = (0.5 + 0.5 * math.sin(t * 10)) if speaking else 0.0
    elif kind in ("quiz", "answer"):
        a, dy = B.enter(t, 0.0); B.center(d, "СҮҮЛИЙН 3 ҮГЭЭ САНААРАЙ" if kind == "quiz" else "ЗӨВ ХАРИУ ЭНД БАЙНА", 345 + dy, B.mn(40), B.fade(B.FG, a))
        for i, (han, py, mean) in enumerate(quiz_words or []):
            y0 = 430 + i * 250; t0 = 0.15 + i * 0.25 if kind == "quiz" else 0.0
            p = B.card(d, (72, y0, 1008, y0 + 215), t, t0, radius=40)
            if p > 0.3:
                B.center(d, han, y0 + 16, B.fit(d, han, B.zh, 92, 760, 40), B.fade(B.GOLD, p))
                B.center(d, py, y0 + 128, B.fit(d, py, B.mn, 34, 760, 20), B.fade(B.MUTED, p))
                if kind == "quiz":
                    bounce = abs(math.sin(t * 4 + i)) * 10; d.text((940, y0 + 70 - bounce), "?", font=B.mn(72), fill=B.fade(B.GOLD, p))
                else:
                    ra, rdy = B.enter(t, 0.35 + i * 0.4, 0.35, 20); lab = clean(mean)[:34]
                    B.center(d, lab, y0 + 168 + rdy, B.fit(d, lab, B.mn, 32, 700, 20), B.fade(B.OK, ra))
                    k = B.cl(B.back(B.seg(t, 0.35 + i * 0.4, 0.75 + i * 0.4)), 0, 1.15)
                    if k > 0.05: d.ellipse((124 - 34 * k, y0 + 107 - 34 * k, 124 + 34 * k, y0 + 107 + 34 * k), fill=B.OK); B.center(d, "\u2713", y0 + 107 - 26 * k, B.mn(max(8, int(52 * k))), "#0b1220", 124)
        if kind == "quiz":
            d.rounded_rectangle((72, 1185, 1008, 1205), 10, fill="#233b63"); d.rounded_rectangle((72, 1185, 72 + 936 * (1 - B.cl(t / max(dur, .01))), 1205), 10, fill=B.GOLD)
    else:
        B.bumper_outro(im, d, t, "10 ҮГЭЭС ХЭДИЙГ НЬ ТОГТООСОН БЭ?", "Комментод оноогоо бичээрэй (0 — 10)", "words")
    if kind not in ("intro", "outro"):
        teacher(im, t, "think" if kind == "quiz" else "cheer", talk)
    B.header(im, d, t, "words", lvl, num, prog, label)
    return im


def render_segment(tmp, name, kind, wav, lv, index=0, word=None, quiz_words=None, total=10, win=None):
    dur = max(1.0, probe(wav) + 0.55)
    frames = int(math.ceil(dur * FPS))
    out = os.path.join(tmp, name + ".mp4")
    B.encode(lambda i: scene_frame(kind, i / FPS, dur, lv, index, total, word, quiz_words, win), frames, FPS, wav, out, duration=dur)
    return out


def make_audio(tmp, name, parts, gap=0.35):
    gp=os.path.join(tmp,name+"_gap.wav");silence(gp,gap)
    out=os.path.join(tmp,name+".wav");join(parts,gap,out)
    return out


def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--silent',action='store_true')
    ap.add_argument('--min-gap',type=int,default=0)
    ap.add_argument('--level',type=int)
    a=ap.parse_args()
    M.start_watchdog()
    st=SR.load()
    campaign=st.setdefault("featured_campaign", {"target":200,"generated":0,"daily_date":"","daily_count":0})
    today=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).date().isoformat()
    if campaign.get("generated",0)>=200:
        print("200 видеоны зорилт биелсэн. Цуврал дууслаа.");SR.skip_out();return
    if campaign.get("daily_date")!=today:
        campaign["daily_date"]=today;campaign["daily_count"]=0
    if campaign.get("daily_count",0)>=5:
        print("Өнөөдрийн 5 видеоны хязгаар хүрсэн.");SR.skip_out();return
    if SR.too_soon(st,'group',a.min_gap):
        print('Алгасав');SR.skip_out();return
    words,_=M.load();seq=M.ordered(words);SR.init(st,seq)
    # Бүх HSK жагсаалтыг дарааллаар нь шавхахгүй: зөвхөн гараар сонгосон өдөр тутмын хэрэгтэй үгс.
    featured=json.load(open(os.path.join(os.path.dirname(__file__),"featured_words.json"),encoding="utf8"))["words"]
    catalog={w[0]:(lv,w) for lv,w in seq}
    curated=[catalog[h] for h in featured if h in catalog]
    missing=[h for h in featured if h not in catalog]
    if missing: print("Анхаар: dataset-д олдоогүй үгс:",",".join(missing),flush=True)
    done=SR.done(st,"featured_200_campaign")
    remaining=[(lv,w) for lv,w in curated if w[0] not in done]
    if a.level: remaining=[x for x in remaining if x[0]==a.level]
    if not remaining:
        print("Сонгосон хэрэгтэй үгс дууссан");SR.skip_out();return
    # Нэг видеонд 10 үг; HSK түвшингээр нь дараалалтай бүлэглэнэ.
    first_lv=remaining[0][0]
    batch=[w for lv,w in remaining if lv==first_lv][:10]
    if len(batch)<10:
        next_levels=sorted({lv for lv,w in remaining if lv>first_lv})
        for lv in next_levels:
            take=[w for level,w in remaining if level==lv][:10-len(batch)]
            batch.extend(take)
            if len(batch)==10: break
    ws=batch
    lv=min(catalog[h][0] for h in [w[0] for w in ws])
    lv_max=max(catalog[h][0] for h in [w[0] for w in ws])
    level_label=f"HSK {lv}" if lv==lv_max else f"HSK {lv}–{lv_max}"
    num=SR.num(st,"group");M.BADGE=("group",num)
    if len(ws)<10:
        print(f"Үлдсэн сонгосон үг {len(ws)} — сүүлийн багц тул үүсгэж байна.")
    print("Хэрэгтэй үгс ·",level_label,"·",*[w[0] for w in ws],flush=True)
    os.makedirs(OUT,exist_ok=True)
    segments=[]
    with tempfile.TemporaryDirectory(prefix="hsk10_") as tmp:
        intro=os.path.join(tmp,"intro.wav");silence(intro,2.2)
        segments.append(render_segment(tmp,"intro","intro",intro,lv,total=10))
        for i,w in enumerate(ws):
            han,py,mn=w
            slow=say(han,M.ZH_VOICE,'-28%',tmp,100+i*3,a.silent)
            normal=say(han,M.ZH_VOICE,'+0%',tmp,101+i*3,a.silent)
            if M.TTS_FAIL and not a.silent: sys.exit('Хятад дуудлага үүссэнгүй: '+', '.join(M.TTS_FAIL))
            pause=os.path.join(tmp,f"pause_{i}.wav");silence(pause,1.25)
            aud=make_audio(tmp,f"word_{i}",[slow,normal,pause],0.25)
            ds,dn=probe(slow),probe(normal)
            segments.append(render_segment(tmp,f"word_{i}","word",aud,lv,index=i,word=w,total=10,win=[(0.0,ds),(ds+0.25,ds+0.25+dn)]))
        qz=os.path.join(tmp,"quiz.wav");silence(qz,4.0)
        segments.append(render_segment(tmp,"quiz","quiz",qz,lv,index=9,quiz_words=ws[-3:],total=10))
        ans=os.path.join(tmp,"answer.wav");silence(ans,3.0)
        segments.append(render_segment(tmp,"answer","answer",ans,lv,index=9,quiz_words=ws[-3:],total=10))
        end=os.path.join(tmp,"outro.wav");silence(end,3.0)
        segments.append(render_segment(tmp,"outro","outro",end,lv,index=10,total=10))
        listing=os.path.join(tmp,"concat.txt")
        with open(listing,"w",encoding="utf8") as f:
            for s in segments:f.write("file '"+s.replace("'","'\\''")+"'\n")
        out=os.path.join(OUT,SR.file_name("group",num))
        subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i",listing,
            "-c:v","libx264","-preset","medium","-crf",os.environ.get("REEL_CRF","20"),
            "-pix_fmt","yuv420p","-r","30","-c:a","aac","-b:a","160k","-ar","44100",
            "-af",M.LOUDNORM,"-movflags","+faststart",out],check=True)
    caption_lines=[]
    for i,(h,p,m) in enumerate(ws):
        meaning=re.sub(r"\s*\(.*?\)","",m).strip()
        caption_lines.append(f"{i+1}) {h} [{p}] — {meaning}")
    lines="\n".join(caption_lines)
    episode=campaign.get("generated",0)+1
    caption=(f"📚 Өнөөдрийн хэрэгтэй үгс · {level_label} · {episode}/200\n\n{lines}\n\n"
        "🎯 Хэдийг нь мэдэж байсан бэ? Оноогоо комментод бичээрэй!\n"
        "💾 Хадгалаад дахин давтаарай · 📩 Найздаа илгээгээрэй\n\n"
        f"🔗 Үнэгүй сурах сайт: {M.SITE}\n\n#хятадхэл #HSK #learnchinese #монгол")
    open(out[:-4]+".txt","w",encoding="utf8").write(caption)
    if not a.silent or os.environ.get("REEL_TEST_STATE")=="1":
        for h,_,_ in ws: SR.mark(st,"featured_200_campaign",h)
        SR.finish(st,"group")
        campaign["generated"]=campaign.get("generated",0)+1
        campaign["daily_count"]=campaign.get("daily_count",0)+1
        campaign["daily_date"]=today
        SR.save(st)
    print("Бэлэн:",out,round(probe(out),1),"сек")


if __name__=="__main__":main()
