#!/usr/bin/env python3
"""Daily 10 words — clean animated vertical lesson renderer.
One word per screen, readable Mongolian subtitles, Chinese pronunciation only,
and a genuinely animated stickman rendered frame-by-frame.
"""
import argparse, math, os, re, subprocess, sys, tempfile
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

def mascot(draw, t, mood="happy"):
    """Stickman is drawn anew on every video frame: bounce, waving arm, stepping feet."""
    x, y = 586, 1010
    bounce = math.sin(t*5.2)*8
    wave = math.sin(t*7.5)*0.48
    step = math.sin(t*5.2)*13
    y -= bounce
    ink = "#f8fafc"
    # soft ground shadow
    draw.ellipse((x-62, 1172, x+68, 1187), fill="#101c35")
    # legs and animated feet
    draw.line((x-10,y+70,x-31+step,y+151), fill=ink, width=9)
    draw.line((x+10,y+70,x+32-step,y+151), fill=ink, width=9)
    draw.line((x-31+step,y+151,x-57+step,y+154), fill=GOLD, width=9)
    draw.line((x+32-step,y+151,x+58-step,y+154), fill=GOLD, width=9)
    # body
    draw.line((x,y-30,x,y+75), fill=CYAN, width=15)
    # left arm relaxed, right arm waving from shoulder
    draw.line((x,y-12,x-45,y+24,x-62,y+1), fill=ink, width=8)
    elbow=(x+39,y+13)
    wrist=(x+65+int(12*math.sin(t*7.5)),y-54+int(19*math.sin(t*7.5)))
    draw.line((x,y-12,elbow[0],elbow[1],wrist[0],wrist[1]), fill=ink, width=8)
    draw.ellipse((wrist[0]-7,wrist[1]-7,wrist[0]+7,wrist[1]+7), fill="#ffe0bd")
    # head and expression
    draw.ellipse((x-34,y-111,x+34,y-43), fill="#ffe7c7", outline=ink, width=5)
    draw.ellipse((x-13,y-85,x-7,y-79), fill="#172033")
    draw.ellipse((x+8,y-85,x+14,y-79), fill="#172033")
    if mood == "think":
        draw.arc((x-10,y-74,x+14,y-58), 190, 330, fill="#172033", width=3)
    else:
        draw.arc((x-12,y-76,x+14,y-55), 10, 165, fill="#172033", width=3)
    # speech bubble
    bx, by = 455, 817
    draw.rounded_rectangle((bx,by,bx+205,by+58), radius=18, fill="#fff8e8", outline=GOLD, width=3)
    draw.polygon(((bx+145,by+55),(bx+164,by+73),(bx+172,by+55)), fill="#fff8e8")
    msg = "想一想！" if mood == "think" else "加油！"
    draw.text((bx+20,by+9),msg,font=fzh(25),fill="#17345b")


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
        mascot(d,t,"happy")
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
        mascot(d,t,"happy")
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
        mascot(d,t,"think" if kind=="quiz" else "happy")
    else:
        centered(d,"10 ҮГЭЭС ХЭДИЙГ НЬ",350,fmn(42),WHITE)
        centered(d,"ТОГТООСОН БЭ?",420,fmn(52),GOLD)
        d.rounded_rectangle((90,580,630,790),radius=32,fill=CARD,outline="#42618e",width=3)
        centered(d,"0 — 10",635,fmn(58),WHITE)
        centered(d,"Комментод оноогоо бичээрэй",850,fmn(28),MUTED)
        centered(d,"ХАДГАЛААД ДАХИН ДАВТААРАЙ",930,fmn(24),GOLD)
        mascot(d,t,"happy")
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
    if SR.too_soon(st,'group',a.min_gap):
        print('Алгасав');SR.skip_out();return
    words,_=M.load();seq=M.ordered(words);SR.init(st,seq)
    _,simple=SR.split_words(seq,st)
    group=SR.next_group(simple,a.level or st['level'],size=10)
    if not group:
        print('Энгийн үг дууссан');SR.skip_out();return
    lv,ws=group;num=SR.num(st,'group');M.BADGE=('group',num)
    if len(ws)!=10:
        print(f'10 үг бүрдээгүй ({len(ws)}). Бүтэн багц бэлэн болмогц дахин оролдоно.')
        SR.skip_out();return
    print('Шинэ дизайн · HSK',lv,'·',*[w[0] for w in ws],flush=True)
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
        meaning=re.sub(r"\\s*\\(.*?\\)","",m).strip()
        caption_lines.append(f"{i+1}) {h} [{p}] — {meaning}")
    lines="\n".join(caption_lines)
    caption=(f"📚 Өнөөдрийн 10 шинэ үг · HSK {lv} · №{num}\n\n{lines}\n\n"
        "🎯 Хэдийг нь мэдэж байсан бэ? Оноогоо комментод бичээрэй!\n"
        "💾 Хадгалаад дахин давтаарай · 📩 Найздаа илгээгээрэй\n\n"
        f"🔗 Үнэгүй сурах сайт: {M.SITE}\n\n#хятадхэл #HSK{lv} #learnchinese #монгол")
    open(out[:-4]+".txt","w",encoding="utf8").write(caption)
    if not a.silent or os.environ.get("REEL_TEST_STATE")=="1":
        for h,_,_ in ws:SR.mark(st,"word",h)
        SR.finish(st,"group");SR.save(st)
    print("Бэлэн:",out,round(probe(out),1),"сек")


if __name__=="__main__":main()
