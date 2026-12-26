# Ажиллуулах: pip install pillow ; ffmpeg суусан байх ; python video.py
import subprocess, wave, struct, math, os
from PIL import Image, ImageDraw, ImageFont

# (хэн ярих: B=эзэн W=ажилтан, хятад, пиньинь, монгол, камер: two/B/W)
from episodes import EPISODES

W,H,FPS,SR = 1080,1920,30,22050
# Windows дээр бол фонтыг "C:/Windows/Fonts/msyh.ttc" болгоно
CJK="/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
LAT="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
F=lambda p,s: ImageFont.truetype(p,s)
INK=(25,25,25); SKIN=(255,255,255); RED=(200,60,45); BLUE=(60,90,140)

def person(who, talking, blink):
    if who=="G":
        im=Image.new("RGBA",(500,700),(0,0,0,0)); d=ImageDraw.Draw(im); g=(185,210,235); o=dict(outline=(215,235,255),width=9)
        d.ellipse((160,30,340,75),outline=(255,214,60),width=12)
        d.rounded_rectangle((90,400,410,760),110,fill=g,**o)
        d.ellipse((125,100,375,420),fill=(225,238,250),**o)
        for x in (205,295): d.ellipse((x-16,230,x+16,268),fill=INK)
        d.polygon([(160,310),(340,310),(250,600)],fill=(255,255,255),**o)
        d.arc((180,310,320,370),200,340,fill=INK,width=8)
        return im
    im=Image.new("RGBA",(500,700),(0,0,0,0)); d=ImageDraw.Draw(im); o=dict(outline=INK,width=9)
    body = RED if who=="B" else BLUE
    d.rounded_rectangle((90,400,410,760),110,fill=body,**o)
    d.polygon([(190,405),(250,500),(310,405)],fill=SKIN,**o)
    if who=="B":
        d.ellipse((105,110,395,420),fill=SKIN,**o)
        d.chord((105,110,395,400),180,360,fill=RED,**o)
        d.polygon([(385,235),(455,215),(430,285)],fill=RED,**o)
    else:
        d.ellipse((140,80,360,420),fill=SKIN,**o)
        d.chord((140,80,360,290),180,360,fill=INK)
    for x in (205,295):
        if blink: d.line((x-22,285,x+22,285),fill=INK,width=9)
        else: d.ellipse((x-10,275,x+10,297),fill=INK)
        if who=="W": d.ellipse((x-40,246,x+40,326),**o)
    if who=="W": d.line((245,286,255,286),fill=INK,width=9)
    if who=="B":
        d.line((180,245,232,255),fill=INK,width=12); d.line((268,255,320,245),fill=INK,width=12)
        d.arc((180,320,252,380),200,340,fill=INK,width=11); d.arc((248,320,320,380),200,340,fill=INK,width=11)
    if talking: d.ellipse((228,350,272,390),fill=INK)
    else: d.line((228,368,272,368),fill=INK,width=8)
    return im

def wrap(d,text,font,maxw,sep):
    words=list(text) if sep=="" else text.split()
    out=[""]
    for w in words:
        t=(out[-1]+sep+w) if out[-1] else w
        if d.textlength(t,font=font)>maxw and out[-1] and w not in "。？！，": out.append(w)
        else: out[-1]=t
    return out

def frame(line, talking, blink):
    who,zh,py,mn,cam=line
    im=Image.new("RGB",(W,H),"black"); d=ImageDraw.Draw(im)
    d.text((W/2,250),TITLE,font=F(CJK,88),fill="white",anchor="mm")
    st=Image.new("RGB",(W,900),(20,24,45) if cam=="G" else (250,247,240)); s=ImageDraw.Draw(st)
    def put(p,cx,scale,y):
        a=person(p,talking and p==who,blink)
        a=a.resize((int(500*scale),int(700*scale)))
        st.paste(a,(int(cx-a.width/2),y),a)
    if cam=="two": put("B",300,1.0,210); put("W",790,1.0,210)
    else: put(cam,540,1.55,0)
    s.rectangle((0,760,W,900),fill=(170,145,115)); s.line((0,760,W,760),fill=INK,width=9)
    if cam=="two":  # аяга
        s.chord((450,640,630,810),0,180,fill="white",outline=INK,width=9)
    im.paste(st,(0,420))
    y=1380
    for font,text,col,sep,gap in ((F(CJK,76),zh,(255,214,60),"",96),(F(LAT,40),py,(190,190,190)," ",54),(F(LAT,48),mn,"white"," ",62)):
        if not text: continue
        for ln in wrap(d,text,font,980,sep):
            d.text((W/2,y),ln,font=font,fill=col,anchor="mm"); y+=gap
        y+=12
    return im

for EP,(NAME,LINES,END) in EPISODES.items():
    TITLE=f"面馆 {EP}：{NAME}"
    audio=[]
    p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
        "-c:v","libx264","-pix_fmt","yuv420p","v.mp4"],stdin=subprocess.PIPE)
    cache={}
    def emit(key,*a):
        if key not in cache: cache[key]=frame(*a).tobytes()
        p.stdin.write(cache[key])
    n=0
    def voice(i):
        # voices/01.wav, 02.wav ... (мөрийн дугаараар). Файл байхгүй бол дуугүй.
        f=f"voices/ep{EP}/{i+1:02d}.wav"
        if not os.path.exists(f): return []
        raw=subprocess.run(["ffmpeg","-v","error","-i",f,"-af","loudnorm=I=-16:TP=-1.5","-f","s16le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
        return list(struct.unpack(f"<{len(raw)//2}h",raw))
    SPF=SR//FPS
    for i,line in enumerate(LINES):
        snd=voice(i); talk=math.ceil(len(snd)/SPF)
        hold=int((1.8 if i==len(LINES)-1 else 0.35)*FPS)
        snd+=[0]*((talk+hold)*SPF-len(snd)); audio+=snd
        for k in range(talk+hold):
            level=max(map(abs,snd[k*SPF:(k+1)*SPF]))
            t=level>1800 and (k//3)%2==0; bl=n%90<4
            emit((i,t,bl),line,t,bl); n+=1
    end=Image.new("RGB",(W,H),"black"); ImageDraw.Draw(end).multiline_text((W/2,H/2),END,font=F(CJK,70),fill="white",anchor="mm",align="center")
    for _ in range(int(2.5*FPS)): p.stdin.write(end.tobytes()); audio+= [0]*SPF
    p.stdin.close(); p.wait()
    with wave.open("a.wav","wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(struct.pack(f"<{len(audio)}h",*audio))
    subprocess.run(["ffmpeg","-v","error","-y","-i","v.mp4","-i","a.wav","-c:v","copy","-c:a","aac","-shortest",f"mianguan_{EP}.mp4"],check=True)
