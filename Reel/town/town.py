import os, math, subprocess, wave, json, numpy as np
from PIL import Image, ImageDraw
_m=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","mogu","mogu.py")
src=open(_m,encoding='utf8').read()
exec(src[:src.index('# ---------- 2–4')])
NAME.update({"N":("",(255,255,255)),"H":("阿北",(120,220,255)),"B":("老板",(255,214,80))})
K='stroke="#141018" stroke-width="10" stroke-linejoin="round"'
def txt(x,y,s,size,fill): return f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" font-family="Noto Sans CJK SC" font-weight="bold" text-anchor="middle">{s}</text>'
def R(x,y,w,h,f,r=12,ex=K): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {ex}/>'
_P={}
def man(kind,mouth=0,mood="n"):
    """өөрийн зурсан дөрвөлжин дүр"""
    key=(kind,mouth,mood)
    if key in _P: return _P[key]
    shirt,pants,hair={"hero":("#ff7a3d","#2f3e66","#1d1a24"),"boss":("#f2f2f2","#3a3a44","#555"),"mom":("#9a6fd0","#4a3560","#4a2a18"),"a":("#4fb286","#333","#222"),"b":("#e0607a","#333","#6a3a1a")}[kind]
    s=R(190,720,120,250,pants)+R(330,720,120,250,pants)+R(75,440,95,290,shirt)+R(470,440,95,290,shirt)
    s+=R(75,680,95,75,"#ffd0a8")+R(470,680,95,75,"#ffd0a8")+R(170,430,300,310,shirt)+R(160,130,320,300,"#ffd0a8",46)
    if kind=="mom": s+=R(125,100,390,110,hair,40)+R(125,190,60,230,hair,20)+R(455,190,60,230,hair,20)
    elif kind=="boss": s+=R(200,40,240,120,"#fff",40)+R(220,130,200,50,"#fff",6)+f'<path d="M260 360 q60 -30 120 0" fill="none" stroke="#333" stroke-width="18"/>'+R(215,500,210,240,"#c0392b")
    else: s+=R(150,95,340,110,hair,36)+R(150,170,70,80,hair,10)
    for x in (255,385):
        if mood=="shock": s+=f'<circle cx="{x}" cy="265" r="34" fill="#fff" {K}/><circle cx="{x}" cy="267" r="9" fill="#141018"/>'
        elif mood=="sleep": s+=f'<path d="M{x-30} 270 H{x+30}" stroke="#141018" stroke-width="13" stroke-linecap="round"/>'
        elif mood=="happy": s+=f'<path d="M{x-30} 280 q30 -40 60 0" fill="none" stroke="#141018" stroke-width="13" stroke-linecap="round"/>'
        else: s+=R(x-18,238,36,56,"#141018",14,"")
    if mouth: s+=R(280,330,80,70,"#5a1d20",24)
    else: s+=f'<path d="M270 {360} q50 {-28 if mood=="shock" else 30} 100 0" fill="none" stroke="#141018" stroke-width="12" stroke-linecap="round"/>'
    _P[key]=svg(s,640,990); return _P[key]
def horse(mouth=0,sad=False):
    c="#b0713f"
    s=''.join(R(x,520,70,250,c)+R(x,730,70,50,"#3a2418",8) for x in (190,290,500,600))
    s+=R(170,330,520,240,"#9a6fd0",50)+R(560,150,130,260,c,30)+R(540,70,250,190,c,46)+R(690,150,150,120,"#d9a06a",34)
    s+=R(565,20,45,80,c,14)+R(650,20,45,80,c,14)+R(520,60,80,330,"#4a2a18",30)+R(120,340,70,240,"#4a2a18",30)
    s+=f'<circle cx="680" cy="145" r="30" fill="#fff" {K}/><circle cx="686" cy="148" r="11" fill="#141018"/>'
    if sad: s+='<path d="M655 180 q-18 60 10 62 q28 -2 -10 -62Z" fill="#8fd8ff"/>'
    s+=R(740,225,90,60 if mouth else 14,"#5a1d20",8,"")
    return svg(s,880,800)
def houses():
    s=''
    for i,(x,w,h,c,r) in enumerate(((-40,300,430,"#f2b880","#b3453a"),(280,250,560,"#8fc6c0","#2f6f6a"),(550,300,390,"#f0d27a","#a5702a"),(870,260,500,"#c7a0d8","#6a4a8a"))):
        y=1330-h; s+=R(x,y,w,h,c,6)+f'<path d="M{x-20} {y} L{x+w/2} {y-130} L{x+w+20} {y}Z" fill="{r}" {K}/>'
        for yy in range(y+60,1150,160): s+=R(x+40,yy,70,90,"#fff6d0",6)+R(x+w-110,yy,70,90,"#fff6d0",6)
    return s
def back(a,b,extra="",ground="#7a7f8c"):
    return svg('<defs>'+lg("a",a,b)+'</defs><rect width="1080" height="1920" fill="url(#a)"/>'+extra+f'<rect y="1330" width="1080" height="590" fill="{ground}"/>')
TOWN=back("#6cc0ff","#e6f6ff",houses())
NIGHT=back("#0b1030","#35285a",houses(),"#22222e")
SHOP=back("#7a2a22","#d9774a",R(90,330,900,200,"#b3121f",20)+txt(540,470,"阿明饺子店",110,"#ffe28a")+''.join(f'<circle cx="{x}" cy="640" r="70" fill="#e8302a" {K}/>' for x in (130,950)),"#5a3320")
ROOM=back("#3f5a7a","#9fbbd0",R(110,320,360,420,"#14183a",14)+'<circle cx="340" cy="420" r="50" fill="#fff4cc"/>'+R(640,520,340,30,"#6a4030",4),"#7a5236")
MEADOW=back("#7fd0ff","#fff1c8",houses(),"#6fae45")
def card(w,h,rows,bg="#fffaf0",bd="#141018"):
    return svg(R(12,12,w-24,h-24,bg,30,f'stroke="{bd}" stroke-width="14"')+''.join(txt(w//2,y,t,sz,c) for t,y,sz,c in rows),w,h)
def thought(rows): return card(600,320,rows)
RULE=card(900,420,[("本镇规定",120,70,"#b3121f"),("说错声调",250,110,"#141018"),("= 成真",375,110,"#b3121f")])
WANT=thought([("水饺 shuǐjiǎo",135,70,"#1f7a3a"),("睡觉 shuìjiào",250,70,"#999")])
SAID=card(800,360,[("想说：水饺 shuǐjiǎo",135,62,"#1f7a3a"),("说了：睡觉 shuìjiào",265,62,"#b3121f")])
SAID2=card(800,360,[("想说：妈 mā",135,70,"#1f7a3a"),("说了：马 mǎ",265,70,"#b3121f")])
BOWL=svg(f'<path d="M40 180 H560 Q520 400 300 400 Q80 400 40 180Z" fill="#fff" {K}/><ellipse cx="300" cy="180" rx="260" ry="70" fill="#3a3f7a" {K}/>'+txt(300,205,"z Z z",90,"#cfe0ff")+'<path d="M95 270 Q300 330 505 270" fill="none" stroke="#2f6fd0" stroke-width="22"/>',600,420)
YEARS=card(700,300,[("三年后…",200,140,"#141018")])
GRASS=svg(''.join(f'<path d="M{x} 170 Q{x-10} 60 {x-35} 20 Q{x+15} 60 {x+22} 170Z" fill="#3f8f2f" {K}/>' for x in range(60,360,55)),400,190)
def bubble(t,sz=90,w=420): return svg(f'<path d="M15 15 H{w-15} V180 H{w//2+30} L{w//2-20} 250 L{w//2-30} 180 H15Z" fill="#fff" {K}/>'+txt(w//2,130,t,sz,"#141018"),w,270)

def scene(shot,t,p,mouth,who):
    bob=math.sin(t*3)*10; pop=min(1,.55+p*3)
    hm=mouth if who=="H" else 0; bm=mouth if who=="B" else 0
    def m(im,kind,x,y,sc=1.0,mood="n",mo=0,rot=0): put(im,man(kind,mo,mood),x,y+bob*.4,sc,rot)
    def z(im,k=.07,fx=540,fy=950): return zoom(im,1+k*p,fx,fy)
    if shot=="rule":
        im=TOWN.copy(); m(im,"a",180,1180,.55); m(im,"b",900,1180,.55); m(im,"hero",540,1140,.75); put(im,RULE,540,560,pop); im=z(im)
    elif shot=="quiet":
        im=TOWN.copy()
        for k,x in enumerate((200,540,880)):
            m(im,("a","hero","b")[k],x,1150,.6,"happy" if k==1 else "shock")
            if k!=1: put(im,bubble("……",80,260),x,710+bob,pop*.9)
        im=z(im,.14,540,1000)
    elif shot=="study":
        im=ROOM.copy(); m(im,"hero",540,1080,.95,"happy"); put(im,card(620,260,[("汉语 第 3 天",170,84,"#b3121f")]),540,540,pop); im=z(im)
    elif shot=="hungry":
        im=TOWN.copy(); m(im,"hero",540,1170,.85,"happy"); put(im,WANT,540,580+bob,pop); im=z(im,.1)
    elif shot=="order":
        im=SHOP.copy(); m(im,"boss",800,1130,.75,"shock" if p>.6 else "n"); m(im,"hero",300,1140,.82,"happy",hm)
        if p>.35: put(im,SAID,540,480,min(1,.5+(p-.35)*4))
        im=z(im,.08)
    elif shot=="serve":
        im=SHOP.copy(); m(im,"boss",540,990,1.0,"sleep",bm); put(im,BOWL,540,1350-60*min(1,p*3),.8); im=z(im,.12,540,1100)
    elif shot=="sleep":
        im=ROOM.copy(); im=Image.blend(im,Image.new("RGBA",(W,H),(10,10,45,255)),.45)
        put(im,man("hero",0,"sleep"),540,1120+bob,.85,80)
        for k in range(3): put(im,bubble("Z",110,200),560+k*140,800-k*130+bob,.6+k*.15)
        if p>.55: put(im,YEARS,540,520,min(1,.5+(p-.55)*4))
        im=z(im,.06)
    elif shot=="wake":
        im=ROOM.copy(); m(im,"hero",540,1080,1.15,"shock"); put(im,card(600,240,[("饿！！！",165,120,"#b3121f")]),540,480,pop,math.sin(t*30)*3); im=z(im,.12)
    elif shot=="callmom":
        im=ROOM.copy(); m(im,"mom",800,1130,.75,"happy" if p<.5 else "shock"); m(im,"hero",300,1140,.82,"happy",hm)
        if p>.3: put(im,SAID2,540,520,min(1,.5+(p-.3)*4))
        if p>.75: im=Image.blend(im,Image.new("RGBA",(W,H),(255,255,255,255)),min(1,(p-.75)*4))
        im=z(im,.05)
    elif shot=="horse":
        im=MEADOW.copy(); m(im,"hero",270,1160,.62,"shock"); put(im,horse(0,p>.5),690,1110+bob*.4,.8); put(im,GRASS,960,1370,.8)
        if p<.3: im=Image.blend(im,Image.new("RGBA",(W,H),(255,255,255,255)),1-p/.3)
        im=z(im,.1,580,1000)
    particles(im,t,(255,255,255,30))
    im.paste(BLACK,(0,0),VIG); return im

L=[
("N","在这个镇上，说错一个声调，就会成真。","Zài zhège zhèn shang, shuō cuò yí ge shēngdiào, jiù huì chéng zhēn.","Энэ хотод аялга буруу хэлбэл шууд биелдэг.","rule",.4),
("N","所以，大家都很少说话。除了我。","Suǒyǐ, dàjiā dōu hěn shǎo shuōhuà. Chúle wǒ.","Тиймээс бүгд бараг дуугардаггүй. Надаас бусад нь.","quiet",.4),
("N","我的中文，刚学了三天。","Wǒ de Zhōngwén, gāng xuéle sān tiān.","Би хятад хэл сураад гуравхан хонож байгаа.","study",.3),
("N","那天，我想吃水饺。","Nà tiān, wǒ xiǎng chī shuǐjiǎo.","Тэр өдөр би банш идмээр санагдав.","hungry",.4),
("H","老板，给我一碗睡觉！","Lǎobǎn, gěi wǒ yì wǎn shuìjiào!","Эзэн ээ, надад нэг аяга «унтлага» өгөөч!","order",.9),
("B","好的，一碗睡觉。","Hǎo de, yì wǎn shuìjiào.","За, нэг аяга унтлага.","serve",.6),
("N","我吃了一口，睡了三年。","Wǒ chīle yì kǒu, shuìle sān nián.","Нэг амсаад гурван жил унтлаа.","sleep",.9),
("N","醒来的时候，我特别饿。","Xǐnglái de shíhou, wǒ tèbié è.","Сэрэхэд маш их өлссөн байв.","wake",.3),
("H","马，我饿了！","Mǎ, wǒ è le!","Морь оо, би өлсөж байна!","callmom",1.5),
("N","从那天起，我妈只吃草。","Cóng nà tiān qǐ, wǒ mā zhǐ chī cǎo.","Тэр өдрөөс хойш ээж маань зөвхөн өвс иддэг болсон.","horse",1.6),
]
def pcm(f):
    raw=subprocess.run(["ffmpeg","-v","error","-i",f,"-af","loudnorm=I=-16:TP=-1.5","-f","s16le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    return np.frombuffer(raw,"<i2").astype(float)
def head(im,n):
    if n<80: title(im,min(1,(80-n)/20),"在这个镇上","Энэ хотод · 1")
def main(preview=False):
    if preview:
        os.makedirs("pv",exist_ok=True)
        for i,l in enumerate(L):
            im=scene(l[4],3+i,.65,0,l[0]); im.alpha_composite(subtitles(l)); head(im,0 if i==0 else 99); im.convert("RGB").save(f"pv/{i:02d}.png")
        subprocess.run("ffmpeg -v error -y -pattern_type glob -i 'pv/*.png' -vf scale=360:-1,tile=5x2 -frames:v 1 preview.jpg",shell=True,check=True); return
    enc=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-crf","27","-pix_fmt","yuv420p","v.mp4"],stdin=subprocess.PIPE)
    audio=[]; n=0; hits=[]
    for i,line in enumerate(L):
        v=pcm(f"voices/ep1/{i+1:02d}.wav"); talk=math.ceil(len(v)/SPF); total=talk+int(line[5]*FPS)
        a=np.zeros(total*SPF); a[:len(v)]=v; audio.append(a); sub=subtitles(line)
        if line[4] in("order","callmom","horse"): hits.append(n/FPS)
        for k in range(total):
            op=int(k<talk and np.abs(a[k*SPF:(k+1)*SPF]).max()>2500 and (k//3)%2==0)
            im=scene(line[4],n/FPS,k/total,op,line[0]); im.alpha_composite(sub); head(im,n)
            enc.stdin.write(im.convert("RGB").tobytes()); n+=1
    end=Image.blend(im,BLACK,.8)
    for k in range(75):
        im=end.copy(); a_=min(1,k/10); title(im,a_,"下集：变回来！","Ээжийг яаж буцааж хүн болгох вэ?",800); title(im,a_,"学中文","asta-13.github.io/Hsk5ji",1300)
        enc.stdin.write(im.convert("RGB").tobytes()); audio.append(np.zeros(SPF))
    enc.stdin.close(); assert enc.wait()==0
    x=np.concatenate(audio); t=np.arange(len(x))/SR
    for c,fs in enumerate(((261.6,329.6,392),(220,261.6,329.6),(174.6,220,261.6),(196,246.9,293.7))):
        env=np.clip(1-np.abs(((t/2.4-c)%4)-.5)*1.6,0,1); x=x+sum(np.sin(2*np.pi*f*t) for f in fs)*220*env
    for at in hits:
        at0=int(at*SR); u=np.arange(int(.6*SR))/SR; s=(np.sin(2*np.pi*880*u)+np.sin(2*np.pi*1320*u))*2400*np.exp(-u*7); seg=x[at0:at0+len(u)]; x[at0:at0+len(u)]+=s[:len(seg)]
    with wave.open("a.wav","wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(x,-32000,32000).astype("<i2").tobytes())
    subprocess.run(["ffmpeg","-v","error","-y","-i","v.mp4","-i","a.wav","-c:v","copy","-c:a","aac","-shortest","-movflags","+faststart","town-1.mp4"],check=True)
    os.remove("v.mp4"); os.remove("a.wav"); print(round(len(x)/SR,1))
import sys
main("preview" in sys.argv)
