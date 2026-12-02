#!/usr/bin/env python3
"""Daily 10 words — clean animated vertical lesson renderer.
One word per screen, readable Mongolian subtitles, Chinese pronunciation only,
with the original Hanzilaoshi teacher character.
"""
import argparse, datetime, json, math, os, re, subprocess, sys, tempfile
from PIL import Image, ImageDraw
import make_reel as M
import series as SR
from make_reel import say, join, probe, silence

OUT = M.OUT
W, H = 720, 1280
FPS = 12
BG_TOP = (12, 22, 48)
BG_BOTTOM = (27, 42, 78)
WHITE = "#f8fafc"
MUTED = "#b9c7df"
GOLD = "#ffd166"
CYAN = "#69d7e8"
CARD = "#172b50"
CARD2 = "#20395f"
GREEN = "#8be0b0"


def fzh(size):
    return M.font(size)

def fmn(size):
    return M.cfont(size)

def fit(draw, text, font, maxw, min_size=18, chinese=False):
    size = font.size
    maker = fzh if chinese else fmn
    while size > min_size and draw.textlength(text, font=font) > maxw:
        size -= 2
        font = maker(size)
    return font

def centered(draw, text, y, font, fill=WHITE):
    draw.text(((W - draw.textlength(text, font=font))/2, y), text, font=font, fill=fill)

def gradient():
    im = Image.new("RGB", (W,H))
    px = im.load()
    for y in range(H):
        t = y/(H-1)
        col = tuple(int(BG_TOP[i]*(1-t)+BG_BOTTOM[i]*t) for i in range(3))
        for x in range(W): px[x,y] = col
    return im

BASE = gradient()

TEACHER_CACHE = {}

def teacher(im, t, mood="hi"):
    """Аппын өөрийн Ханзи багш (汉字老师) PNG дүрийг видеонд буцаан байрлуулна."""
    if mood not in TEACHER_CACHE:
        p=os.path.join(os.path.dirname(__file__),"teacher",mood+".png")
        TEACHER_CACHE[mood]=Image.open(p).convert("RGBA")
    sprite=TEACHER_CACHE[mood]
    sprite=sprite.resize((118,116),Image.Resampling.LANCZOS)
    bob=int(4*math.sin(t*3.2))
    # Баруун доод буланд: ханз, пиньинь, орчуулгатай давхцахгүй
    im.paste(sprite,(W-145,965+bob),sprite)


def scene_frame(kind, t, duration, lv, index=0, total=10, word=None, reveal=True, quiz_words=None):
    im = BASE.copy()
    d = ImageDraw.Draw(im)
    # consistent header and progress
    d.rounded_rectangle((36,42,684,112), radius=22, fill="#20395f", outline="#38547e", width=2)
    d.text((58,58),f"HSK {lv}",font=fmn(27),fill=GOLD)
    label = {"intro":"ӨДРИЙН 10 ҮГ","word":"ШИНЭ ҮГ","quiz":"ӨӨРИЙГӨӨ ШАЛГА","answer":"ЗӨВ ХАРИУ","outro":"ӨНӨӨДРИЙН СОРИЛ"}[kind]
    d.text((250,61),label,font=fmn(24),fill=WHITE)
    d.rounded_rectangle((38,133,682,143), radius=5, fill="#40516e")
    prog = min(1,max(0,(index + (t/max(duration,.01)))/max(total,1)))
    d.rounded_rectangle((38,133,38+644*prog,143), radius=5, fill=GOLD)
    if kind == "intro":
        centered(d,"10 ШИНЭ ҮГ",270,fmn(66),WHITE)
        centered(d,"Хятад хэлээ өнөөдөр ахиулъя",365,fmn(30),MUTED)
        d.rounded_rectangle((78,480,642,760),radius=32,fill=CARD,outline="#42618e",width=3)
        centered(d,"СОНС • ОЙЛГО • ТОГТОО",555,fmn(33),GOLD)
        centered(d,"Хятад дуудлага + Монгол хадмал",630,fmn(25),WHITE)
        teacher(im,t,"hi")
    elif kind == "word":
        han, py, mn = word
        # one card, one clear reading order; no ten-row clutter
        d.rounded_rectangle((48,235,672,910),radius=38,fill=CARD,outline="#42618e",width=3)
        centered(d,f"{index+1:02d} / 10",275,fmn(25),CYAN)
        hf=fit(d,han,fzh(132),540,48,True)
        centered(d,han,385,hf,WHITE)
        pf=fit(d,py,fmn(38),540,22)
        centered(d,py,565,pf,GOLD)
        d.line((120,650,600,650),fill="#405779",width=2)
        centered(d,"МОНГОЛ УТГА",690,fmn(22),CYAN)
        # wrap translation into a maximum of 2 clean lines
        lines=M.wrap(d,re.sub(r'\s*\(.*?\)','',mn).strip(),fmn(34),520)[:2]
        start=755-(len(lines)-1)*23
        for n,line in enumerate(lines): centered(d,line,start+n*54,fit(d,line,fmn(34),520,22),WHITE)
        teacher(im,t,"cheer")
    elif kind in ("quiz","answer"):
        chosen=quiz_words or []
        centered(d,"СҮҮЛИЙН 3 ҮГЭЭ САНААРАЙ",270,fmn(32),WHITE)
        for i,(han,py,mn) in enumerate(chosen):
            y=390+i*190
            d.rounded_rectangle((58,y,662,y+145),radius=26,fill=CARD,outline="#42618e",width=2)
            centered(d,han,y+14,fit(d,han,fzh(55),530,30,True),GOLD)
            centered(d,py,y+78,fit(d,py,fmn(24),520,18),MUTED)
            if kind=="answer":
                centered(d,re.sub(r'\s*\(.*?\)','',mn).strip()[:30],y+108,fit(d,mn,fmn(22),520,16),GREEN)
            else:
                centered(d,"?",y+108,fmn(28),GOLD)
        teacher(im,t,"think" if kind=="quiz" else "cheer")
    else:
        centered(d,"10 ҮГЭЭС ХЭДИЙГ НЬ",350,fmn(42),WHITE)
        centered(d,"ТОГТООСОН БЭ?",420,fmn(52),GOLD)
        d.rounded_rectangle((90,580,630,790),radius=32,fill=CARD,outline="#42618e",width=3)
        centered(d,"0 — 10",635,fmn(58),WHITE)
        centered(d,"Комментод оноогоо бичээрэй",850,fmn(28),MUTED)
        centered(d,"ХАДГАЛААД ДАХИН ДАВТААРАЙ",930,fmn(24),GOLD)
        teacher(im,t,"cheer")
    # subtle moving accent dots; motion is encoded in rendered frames
    for k in range(5):
        xx=50+k*155
        yy=190+int(5*math.sin(t*2+k))
        d.ellipse((xx,yy,xx+5,yy+5),fill="#5e7fa9")
    return im


def render_segment(tmp, name, kind, wav, lv, index=0, word=None, reveal=True, quiz_words=None, total=10):
    dur=max(1.0,probe(wav)+0.55)
    frames=int(math.ceil(dur*FPS))
    fd=os.path.join(tmp,name);os.makedirs(fd,exist_ok=True)
    for i in range(frames):
        im=scene_frame(kind,i/FPS,dur,lv,index,total,word,reveal,quiz_words)
        im.save(os.path.join(fd,f"f{i:05d}.png"),optimize=False)
    out=os.path.join(tmp,name+".mp4")
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",os.path.join(fd,"f%05d.png"),"-i",wav,
        "-t",f"{dur:.2f}","-vf","scale=1080:1920:flags=lanczos,format=yuv420p",
        "-c:v","libx264","-preset","veryfast","-crf","20","-r","30","-c:a","aac","-b:a","160k","-ar","44100","-shortest",out],check=True)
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
            segments.append(render_segment(tmp,f"word_{i}","word",aud,lv,index=i,word=w,total=10))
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
    episode=campaign.get("generated",0)+1\n    caption=(f"📚 Өнөөдрийн хэрэгтэй үгс · {level_label} · {episode}/200\n\n{lines}\n\n"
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
