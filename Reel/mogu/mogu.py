import subprocess, wave, struct, math, io, random, os
import cairosvg
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
W,H,FPS,SR=1080,1920,30,22050; SPF=SR//FPS
CJK="/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc"; LAT="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
F=lambda p,s: ImageFont.truetype(p,s); random.seed(7)

def svg(body,w=W,h=H):
    b=cairosvg.svg2png(bytestring=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}">{body}</svg>'.encode())
    return Image.open(io.BytesIO(b)).convert("RGBA")
def lg(i,*c,x2=0,y2=1):
    return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}">'+"".join(f'<stop offset="{k/(len(c)-1)}" stop-color="{v}"/>' for k,v in enumerate(c))+'</linearGradient>'
def rg(i,col,a=1): return f'<radialGradient id="{i}"><stop offset="0" stop-color="{col}" stop-opacity="{a}"/><stop offset="1" stop-color="{col}" stop-opacity="0"/></radialGradient>'

# ---------- backgrounds ----------
def bg_lab():
    s='<defs>'+lg("a","#0b1030","#1b2a63","#3a2f6b")+rg("g","#7fd4ff",.45)+'</defs><rect width="1080" height="1920" fill="url(#a)"/>'
    s+='<rect x="90" y="240" width="900" height="760" rx="14" fill="#10231f" stroke="#8a6a3f" stroke-width="18"/>'
    for t,x,y,z in [("∫ eˣ dx = eˣ + C",140,360,52),("E = mc²",660,450,70),("∇ × B = μ₀J",180,560,54),("Σ 1/n² = π²/6",560,660,52),("lim (1+1/n)ⁿ = e",150,780,50),("ψ(x,t)",720,880,60)]:
        s+=f'<text x="{x}" y="{y}" font-family="DejaVu Sans" font-size="{z}" fill="#d9f3e4" opacity=".75">{t}</text>'
    s+='<circle cx="540" cy="1000" r="700" fill="url(#g)"/><rect y="1420" width="1080" height="500" fill="#090b1c"/>'
    return svg(s)
def bg_stage():
    s='<defs>'+lg("a","#14030a","#3d0b1c","#14030a")+lg("s","#fff2c2","#fff2c2")+'</defs><rect width="1080" height="1920" fill="url(#a)"/>'
    for x in range(0,1080,135): s+=f'<path d="M{x} 0 q70 700 0 1400 h60 q-60 -700 0 -1400z" fill="#5e1228" opacity=".7"/>'
    s+='<path d="M470 0 L610 0 L900 1420 L180 1420Z" fill="#fff2c2" opacity=".17"/><ellipse cx="540" cy="1420" rx="380" ry="80" fill="#fff2c2" opacity=".35"/><rect y="1450" width="1080" height="470" fill="#1d0a08"/>'
    return svg(s)
def bg_heaven():
    s='<defs>'+lg("a","#5b7fd6","#b8a8f0","#ffd9c2","#fff1d6")+rg("g","#ffffff",.95)+'</defs><rect width="1080" height="1920" fill="url(#a)"/><circle cx="540" cy="520" r="560" fill="url(#g)"/>'
    for k in range(16):
        a=k*22.5; s+=f'<path d="M540 520 L520 -700 L560 -700Z" fill="#fff" opacity=".22" transform="rotate({a} 540 520)"/>'
    for _ in range(46):
        x=random.randint(-60,1140); y=random.randint(1250,1900); r=random.randint(80,190)
        s+=f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity=".55"/>'
    return svg(s)
def bg_forest():
    s='<defs>'+lg("a","#020817","#0a2a3f","#0f3d3a")+rg("m","#d6f4ff",.7)+'</defs><rect width="1080" height="1920" fill="url(#a)"/><circle cx="780" cy="360" r="380" fill="url(#m)"/><circle cx="780" cy="360" r="130" fill="#eefbff"/>'
    for _ in range(90): s+=f'<circle cx="{random.randint(0,1080)}" cy="{random.randint(0,800)}" r="{random.choice([2,2,3,4])}" fill="#fff" opacity="{random.random():.2f}"/>'
    for layer,col,n,base in ((0,"#0c3040",9,1250),(1,"#072330",7,1400),(2,"#03141c",5,1560)):
        for k in range(n):
            x=k*1080/(n-1)+random.randint(-60,60); h=random.randint(500,900)-layer*60; wd=90+layer*30
            for j in range(4):
                top=base-h+j*h*.2; s+=f'<path d="M{x} {top} L{x-wd*(1+j*.45)} {top+h*.35} L{x+wd*(1+j*.45)} {top+h*.35}Z" fill="{col}"/>'
            s+=f'<rect x="{x-14}" y="{base-h*.2}" width="28" height="{h*.3}" fill="{col}"/>'
    s+='<path d="M0 1420 Q300 1340 600 1430 T1080 1400 V1920 H0Z" fill="#04110f"/>'
    return svg(s)

# ---------- characters ----------
def genius():
    s='<defs>'+lg("c","#eef2ff","#9aa6d8")+lg("h","#2b2440","#0d0a18")+'</defs>'
    s+='<path d="M110 900 Q120 500 300 480 Q480 500 490 900Z" fill="url(#c)" stroke="#141025" stroke-width="10"/><path d="M230 490 L300 640 L370 490Z" fill="#27315e"/><path d="M286 560 h28 l16 150 -30 40 -30 -40Z" fill="#c4394a"/>'
    s+='<path d="M175 250 Q170 440 300 500 Q430 440 425 250 Q420 130 300 130 Q180 130 175 250Z" fill="#ffe3c9" stroke="#141025" stroke-width="10"/>'
    s+='<path d="M150 300 Q100 80 300 70 Q500 60 455 310 L420 220 L390 260 L350 170 L300 240 L260 160 L220 260 L185 220Z" fill="url(#h)"/>'
    for x in (235,365):
        s+=f'<rect x="{x-55}" y="265" width="110" height="80" rx="18" fill="#bfe9ff" opacity=".55" stroke="#141025" stroke-width="10"/><ellipse cx="{x}" cy="308" rx="13" ry="20" fill="#141025"/><path d="M{x-40} 335 L{x+5} 272" stroke="#fff" stroke-width="10" opacity=".8"/>'
    s+='<path d="M290 303 h20" stroke="#141025" stroke-width="10"/><path d="M262 420 Q310 445 355 405" fill="none" stroke="#141025" stroke-width="10" stroke-linecap="round"/>'
    return svg(s,600,900)
def trophy():
    s='<defs>'+lg("t","#fff3a8","#e8a91e","#8a5a08",x2=1)+'</defs><path d="M150 80 H450 Q450 380 300 420 Q150 380 150 80Z" fill="url(#t)" stroke="#4a2e00" stroke-width="12"/>'
    s+='<path d="M150 130 Q40 130 60 220 Q80 300 190 300 M450 130 Q560 130 540 220 Q520 300 410 300" fill="none" stroke="#e8a91e" stroke-width="34"/><rect x="262" y="415" width="76" height="90" fill="url(#t)"/><rect x="170" y="500" width="260" height="90" rx="12" fill="#3b2410" stroke="#e8a91e" stroke-width="10"/><text x="300" y="262" font-size="130" text-anchor="middle" fill="#8a5a08" font-family="DejaVu Sans">★</text>'
    return svg(s,600,620)
def god(mouth):
    s='<defs>'+lg("r","#ffffff","#c9bdf5")+rg("g","#ffe680",.9)+'</defs><circle cx="450" cy="170" r="240" fill="url(#g)"/><ellipse cx="450" cy="90" rx="160" ry="42" fill="none" stroke="#ffc928" stroke-width="22"/>'
    s+='<path d="M120 1000 Q140 560 450 520 Q760 560 780 1000Z" fill="url(#r)" stroke="#4b3d7a" stroke-width="10"/>'
    s+='<ellipse cx="450" cy="360" rx="175" ry="200" fill="#ffe8d4" stroke="#4b3d7a" stroke-width="10"/><path d="M270 330 Q270 130 450 140 Q640 130 630 340 Q560 200 450 230 Q340 200 270 330Z" fill="#e9e4ff" stroke="#4b3d7a" stroke-width="8"/>'
    for x in (380,520):  # half-closed bored eyes + bags
        s+=f'<path d="M{x-45} 350 H{x+45}" stroke="#2a2050" stroke-width="14" stroke-linecap="round"/><path d="M{x-28} 354 Q{x} 396 {x+28} 354Z" fill="#2a2050"/><path d="M{x-38} 415 Q{x} 438 {x+38} 415" fill="none" stroke="#a98fc0" stroke-width="7"/>'
    s+='<ellipse cx="450" cy="490" rx="30" ry="24" fill="#5a1d35"/>' if mouth else '<path d="M405 495 Q450 478 495 495" fill="none" stroke="#2a2050" stroke-width="10" stroke-linecap="round"/>'
    s+='<rect x="40" y="820" width="820" height="180" rx="16" fill="#7a5230" stroke="#3b2410" stroke-width="10"/>'
    for k in range(7): s+=f'<rect x="{80+k%2*8}" y="{790-k*26}" width="190" height="24" fill="#fffdf2" stroke="#8a8270" stroke-width="3"/>'
    s+='<rect x="640" y="720" width="80" height="70" rx="20" fill="#c4394a"/><rect x="610" y="780" width="140" height="40" fill="#5a1d35"/>'
    return svg(s,900,1000)
def soul(mouth):
    s='<defs>'+rg("g","#6fe3ff",.9)+lg("f","#e9fdff","#3fb6ee")+'</defs><circle cx="300" cy="330" r="290" fill="url(#g)"/>'
    s+='<path d="M300 40 Q330 170 430 250 Q500 330 460 430 Q420 530 300 530 Q180 530 140 430 Q100 330 180 240 Q190 310 230 300 Q200 170 300 40Z" fill="url(#f)" stroke="#12466b" stroke-width="10"/>'
    for x in (240,360): s+=f'<circle cx="{x}" cy="360" r="52" fill="#fff" fill-opacity=".6" stroke="#10243a" stroke-width="10"/><circle cx="{x}" cy="364" r="15" fill="#10243a"/>'
    s+='<path d="M292 358 h16" stroke="#10243a" stroke-width="9"/>'
    s+='<ellipse cx="300" cy="455" rx="28" ry="24" fill="#10243a"/>' if mouth else '<path d="M265 455 Q300 440 335 455" fill="none" stroke="#10243a" stroke-width="10" stroke-linecap="round"/>'
    return svg(s,600,600)
def corpse():
    s='<defs>'+lg("m","#8ea3b8","#2f4052")+'</defs>'
    s+='<path d="M80 420 Q300 260 620 330 L900 390 Q960 420 900 450 L120 480Z" fill="#5e1620"/>'
    s+='<path d="M300 440 Q340 300 560 310 Q720 320 760 420Z" fill="url(#m)" stroke="#0b1620" stroke-width="10"/><rect x="740" y="385" width="240" height="60" rx="28" fill="url(#m)" stroke="#0b1620" stroke-width="8"/>'
    s+='<circle cx="240" cy="360" r="130" fill="url(#m)" stroke="#0b1620" stroke-width="10"/><rect x="140" y="345" width="190" height="34" rx="14" fill="#08121a"/><path d="M240 230 Q330 140 400 200 Q320 190 275 245Z" fill="#c4394a"/>'
    s+='<path d="M620 340 L760 40" stroke="#cfe3f2" stroke-width="30"/><path d="M590 300 L690 345" stroke="#e8a91e" stroke-width="28"/>'
    return svg(s,1000,500)
def mushroom(mouth):
    s='<defs>'+rg("g","#ff8f7a",.6)+lg("c","#ff7b62","#b3212f")+'</defs><circle cx="300" cy="300" r="290" fill="url(#g)"/>'
    s+='<path d="M215 300 Q190 500 230 540 Q300 575 370 540 Q410 500 385 300Z" fill="#fff0dc" stroke="#3a1418" stroke-width="10"/>'
    s+='<path d="M60 320 Q80 80 300 70 Q520 80 540 320 Q420 370 300 350 Q180 370 60 320Z" fill="url(#c)" stroke="#3a1418" stroke-width="10"/>'
    for x,y,r in ((180,200,34),(320,140,26),(430,240,40),(270,270,18)): s+=f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*.75}" fill="#fff5e8"/>'
    for x in (258,342): s+=f'<circle cx="{x}" cy="420" r="38" fill="#fff" stroke="#3a1418" stroke-width="8"/><circle cx="{x+4}" cy="424" r="12" fill="#3a1418"/>'
    s+='<ellipse cx="300" cy="500" rx="22" ry="20" fill="#3a1418"/>' if mouth else '<path d="M270 500 Q305 515 340 488" fill="none" stroke="#3a1418" stroke-width="9" stroke-linecap="round"/>'
    return svg(s,600,600)

LAB,STAGE,HEAV,FOR=bg_lab(),bg_stage(),bg_heaven(),bg_forest()
GEN,TRO,COR=genius(),trophy(),corpse()
GOD=[god(0),god(1)]; SOUL=[soul(0),soul(1)]; MUSH=[mushroom(0),mushroom(1)]

def put(im,sp,cx,cy,sc=1.0,rot=0):
    a=sp if sc==1 else sp.resize((max(1,int(sp.width*sc)),max(1,int(sp.height*sc))),Image.BILINEAR)
    if rot: a=a.rotate(rot,expand=True,resample=Image.BILINEAR)
    im.alpha_composite(a,(int(cx-a.width/2),int(cy-a.height/2))) if 0<=cx-a.width/2 and 0<=cy-a.height/2 and cx+a.width/2<=W and cy+a.height/2<=H else im.paste(a,(int(cx-a.width/2),int(cy-a.height/2)),a)
def zoom(im,z,fx=540,fy=900):
    w,h=W/z,H/z; x=min(max(fx-w/2,0),W-w); y=min(max(fy-h/2,0),H-h)
    return im.resize((W,H),Image.BILINEAR,box=(x,y,x+w,y+h))
PART=[(random.random()*W,random.random()*H,random.uniform(2,6),random.uniform(20,70)) for _ in range(55)]
def particles(im,t,col):
    d=ImageDraw.Draw(im,"RGBA")
    for x,y,r,v in PART:
        yy=(y-v*t)%H; xx=x+18*math.sin(t+y); d.ellipse((xx-r,yy-r,xx+r,yy+r),fill=col)
yy_,xx_=__import__("numpy").mgrid[0:H,0:W]
np=__import__("numpy")
VIG=Image.fromarray((np.clip(((xx_-W/2)/(W*.75))**2+((yy_-H/2)/(H*.68))**2-.35,0,1)*230).astype("uint8"),"L")
BLACK=Image.new("RGBA",(W,H),(0,0,0,255))

def scene(shot,t,p,m):
    """shot нэр, t=нийт секунд, p=мөрийн явц 0..1, m=ам нээлттэй эсэх"""
    bob=math.sin(t*3)*14
    if shot in("lab","lab2"):
        im=LAB.copy(); put(im,GEN,540,1150+bob*.3,1.05); particles(im,t,(150,220,255,110))
        im=zoom(im,1.0+.10*p if shot=="lab" else 1.18+.08*p,540,850 if shot=="lab" else 950)
    elif shot=="trophy":
        im=STAGE.copy(); hit=p>.62
        if not hit:
            put(im,GEN,540,1130,.85); 
            q=(p/.62)**3; put(im,TRO,540,-300+q*1100,1.25,math.sin(p*9)*8)
        else:
            put(im,TRO,540,1240,1.6,-14)
            put(im,SOUL[0],540,820-(p-.62)*900,.45)
        particles(im,t,(255,225,150,90))
        k=max(0,1-(p-.62)*5) if hit else 0
        if k:
            im=zoom(im,1+.12*k,540+random.randint(-40,40)*k,1100+random.randint(-60,60)*k)
            im=Image.blend(im,Image.new("RGBA",(W,H),(255,40,40,255)),.6*k)
    elif shot in("heaven","god","soul"):
        im=HEAV.copy()
        if shot=="heaven": put(im,GOD[m[0]],540,780+bob*.4,.92); put(im,SOUL[m[1]],780,1270+bob,.62); im=zoom(im,1.0+.05*p)
        elif shot=="god": put(im,GOD[m[0]],540,900,1.2); im=zoom(im,1.02+.07*p,540,780)
        else: put(im,SOUL[m[1]],540,900+bob,1.55); im=zoom(im,1.0+.08*p,540,900)
        particles(im,t,(255,255,255,150))
    else:
        im=FOR.copy()
        put(im,COR,540,1120,1.0)
        grow=min(1,p*2) if shot=="forest" else 1
        ms=.12+.33*(1-(1-grow)**3)
        put(im,MUSH[m[2]],285,1112-270*ms,ms)
        if shot=="eat":
            d=ImageDraw.Draw(im,"RGBA")
            for k in range(14):
                u=(t*.7+k/14)%1; x=640+(285-640)*u+math.sin(k*2+u*6)*130*(1-u); y=1170+(980-1170)*u-math.sin(u*math.pi)*260
                for r,a in ((20,40),(10,100),(5,255)): d.ellipse((x-r,y-r,x+r,y+r),fill=(120,255,150,a))
        particles(im,t,(140,255,200,100))
        im=zoom(im,1.0+.06*p,540,1100) if shot=="forest" else zoom(im,1.45+.3*p,330,1030)
    im.paste(BLACK,(0,0),VIG)
    return im

NAME={"N":("",(255,255,255)),"G":("神",(255,214,80)),"H":("天才",(120,220,255))}

def wrap(d,text,font,maxw,sep):
    out=[""]
    for w in (list(text) if not sep else text.split()):
        t=(out[-1]+sep+w) if out[-1] else w
        if d.textlength(t,font=font)>maxw and out[-1] and w not in "。？！，": out.append(w)
        else: out[-1]=t
    return out
def subtitles(line):
    who,zh,py,mn,_,_=line; ov=Image.new("RGBA",(W,H)); d=ImageDraw.Draw(ov)
    rows=[]
    name,col=NAME[who]
    if name: rows.append((F(CJK,44),name,col,56))
    for font,text,c,sep,gap in ((F(CJK,70),zh,col,"",88),(F(LAT,36),py,(215,215,230)," ",48),(F(LAT,44),mn,(255,255,255)," ",58)):
        rows+=[(font,ln,c,gap) for ln in wrap(d,text,font,960,sep)]
    total=sum(r[3] for r in rows); y=1600-total/2
    d.rounded_rectangle((30,y-24,1050,y+total+24),30,fill=(8,6,20,185))
    for font,text,c,gap in rows:
        d.text((540,y+gap/2),text,font=font,fill=c,anchor="mm",stroke_width=2,stroke_fill=(0,0,0)); y+=gap
    return ov
def title(im,a,text,sub,y=170):
    ov=Image.new("RGBA",(W,H)); d=ImageDraw.Draw(ov)
    d.text((540,y),text,font=F(CJK,82),fill=(255,255,255,int(255*a)),anchor="mm",stroke_width=8,stroke_fill=(150,20,40,int(255*a)))
    d.text((540,y+90),sub,font=F(LAT,38),fill=(255,230,200,int(255*a)),anchor="mm",stroke_width=3,stroke_fill=(0,0,0,int(255*a)))
    im.alpha_composite(ov)


# ---------- 2–4-р ангийн зургууд ----------
def walker(mouth,step):
    s='<defs>'+lg("c","#ff7b62","#b3212f")+'</defs>'
    for dx,a,sock in ((-55,step,True),(55,-step,False)):
        x=300+dx; s+=f'<g transform="rotate({a} {x} 520)"><path d="M{x-30} 500 L{x-24} 800 L{x+24} 800 L{x+30} 500Z" fill="#f2c29b" stroke="#3a1418" stroke-width="10"/>'
        for k in range(9):
            yy=560+k*24; s+=f'<path d="M{x-28} {yy} l-22 -10 M{x+28} {yy+10} l22 -10 M{x-6} {yy+4} l-8 -16" stroke="#3a1418" stroke-width="5" fill="none"/>'
        if sock: s+=f'<path d="M{x-28} 720 H{x+28} V800 H{x-28}Z" fill="#fff" stroke="#3a1418" stroke-width="8"/><path d="M{x-28} 740 H{x+28}" stroke="#c4394a" stroke-width="12"/>'
        s+=f'<ellipse cx="{x+14}" cy="820" rx="56" ry="28" fill="#f2c29b" stroke="#3a1418" stroke-width="10"/></g>'
    s+='<path d="M215 300 Q190 500 230 540 Q300 575 370 540 Q410 500 385 300Z" fill="#fff0dc" stroke="#3a1418" stroke-width="10"/><path d="M60 320 Q80 80 300 70 Q520 80 540 320 Q420 370 300 350 Q180 370 60 320Z" fill="url(#c)" stroke="#3a1418" stroke-width="10"/>'
    for x,y,r in ((180,200,34),(320,140,26),(430,240,40),(270,270,18)): s+=f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*.75}" fill="#fff5e8"/>'
    for x in (258,342): s+=f'<circle cx="{x}" cy="420" r="38" fill="#fff" stroke="#3a1418" stroke-width="8"/><circle cx="{x+4}" cy="424" r="12" fill="#3a1418"/>'
    s+='<ellipse cx="300" cy="500" rx="22" ry="20" fill="#3a1418"/>' if mouth else '<path d="M270 500 Q305 515 340 488" fill="none" stroke="#3a1418" stroke-width="9" stroke-linecap="round"/>'
    return svg(s,600,870)
def skull(mouth):
    s='<defs>'+lg("b","#f6f1dc","#b9ad8a")+rg("g","#8dffb0",.55)+'</defs><circle cx="350" cy="350" r="340" fill="url(#g)"/>'
    d=60 if mouth else 0
    s+=f'<path d="M220 {470+d} Q350 {600+d} 480 {470+d} L450 {440+d} H250Z" fill="url(#b)" stroke="#2b2415" stroke-width="10"/>'
    s+='<path d="M140 320 Q140 100 350 100 Q560 100 560 320 Q560 420 480 440 L470 500 H230 L220 440 Q140 420 140 320Z" fill="url(#b)" stroke="#2b2415" stroke-width="10"/>'
    for x in (265,435): s+=f'<ellipse cx="{x}" cy="310" rx="62" ry="70" fill="#14100a"/><circle cx="{x}" cy="318" r="18" fill="#7dffb0"/>'
    s+='<path d="M350 375 l-28 50 h56z" fill="#14100a"/><path d="M270 470 v32 M315 470 v34 M360 470 v34 M405 470 v34 M440 470 v28" stroke="#2b2415" stroke-width="8"/><path d="M330 105 l30 60 -28 34 34 40" fill="none" stroke="#2b2415" stroke-width="7"/>'
    return svg(s,700,700)
def cook(mouth):
    s='<defs>'+lg("a","#ffffff","#c9ced8")+'</defs><path d="M80 1000 Q100 560 400 520 Q700 560 720 1000Z" fill="#8a3b2a" stroke="#2a120c" stroke-width="10"/><path d="M230 640 H570 L610 1000 H190Z" fill="url(#a)" stroke="#2a120c" stroke-width="10"/>'
    s+='<ellipse cx="400" cy="390" rx="190" ry="190" fill="#f4c6a0" stroke="#2a120c" stroke-width="10"/><path d="M230 260 Q150 130 290 120 Q300 20 420 40 Q540 30 540 130 Q660 140 570 260Z" fill="url(#a)" stroke="#2a120c" stroke-width="10"/>'
    for x in (330,470): s+=f'<path d="M{x-40} 360 Q{x} 320 {x+40} 360" fill="none" stroke="#2a120c" stroke-width="14" stroke-linecap="round"/>'
    s+='<ellipse cx="300" cy="440" rx="34" ry="20" fill="#f08a80"/><ellipse cx="500" cy="440" rx="34" ry="20" fill="#f08a80"/>'
    s+='<path d="M320 460 Q400 590 480 460Z" fill="#5a1d20" stroke="#2a120c" stroke-width="9"/>' if mouth else '<path d="M325 470 Q400 530 475 470" fill="none" stroke="#2a120c" stroke-width="12" stroke-linecap="round"/>'
    s+='<path d="M650 700 L760 420 L800 440 L720 720Z" fill="#e8eef5" stroke="#2a120c" stroke-width="9"/>'
    return svg(s,820,1000)
def pot(poison):
    a,b=("#c07bff","#5a1f8a") if poison else ("#ffd27a","#c4641e")
    s='<defs>'+lg("p","#59606e","#1c1f27")+lg("q",a,b)+'</defs><path d="M80 560 Q200 420 260 540 Q340 380 400 540 Q480 420 520 560Z" fill="#ff8a1e"/><path d="M60 130 Q60 520 300 520 Q540 520 540 130Z" fill="url(#p)" stroke="#0a0b10" stroke-width="12"/><ellipse cx="300" cy="130" rx="240" ry="70" fill="url(#q)" stroke="#0a0b10" stroke-width="14"/>'
    return svg(s,600,580)
def bg_village():
    s='<defs>'+lg("a","#ff9a5a","#ffc98a","#8a5a86")+rg("g","#fff1b0",.9)+'</defs><rect width="1080" height="1920" fill="url(#a)"/><circle cx="260" cy="520" r="330" fill="url(#g)"/>'
    for x,y,w in ((-60,900,380),(330,820,420),(760,930,400)):
        s+=f'<rect x="{x}" y="{y}" width="{w}" height="{1450-y}" fill="#5a3348"/><path d="M{x-50} {y+20} L{x+w/2} {y-220} L{x+w+50} {y+20}Z" fill="#2f1a2c"/>'
        for k in (.18,.62): s+=f'<rect x="{x+w*k}" y="{y+120}" width="90" height="110" rx="10" fill="#ffd66b"/>'
    s+='<rect y="1400" width="1080" height="520" fill="#2a1a24"/>'
    return svg(s)
def syspanel(txt):
    s='<rect x="20" y="20" width="860" height="420" rx="30" fill="#06203f" fill-opacity=".9" stroke="#5ee7ff" stroke-width="12"/><rect x="44" y="44" width="812" height="372" rx="18" fill="none" stroke="#5ee7ff" stroke-width="3"/>'
    s+=f'<text x="450" y="130" font-size="58" text-anchor="middle" fill="#8ff3ff" font-family="Noto Sans CJK SC">【 系统 】</text><text x="450" y="310" font-size="{110 if len(txt)<7 else 80}" text-anchor="middle" fill="#fff" font-family="Noto Sans CJK SC" font-weight="bold">{txt}</text>'
    return svg(s,900,460)

VIL=bg_village()
NIGHT=Image.alpha_composite(VIL,Image.new("RGBA",(W,H),(8,12,50,175)))
WALK={(m,k):walker(m,a) for m in (0,1) for k,a in enumerate((-16,0,16,0))}
SKULL=[skull(0),skull(1)]; COOK=[cook(0),cook(1)]; POT=[pot(0),pot(1)]
SYS={}
OLD=scene
def scene2(shot,t,p,m,mouth,ep,idx):
    bob=math.sin(t*3)*14
    step=int(t*6)%4
    if shot=="sys":
        im=(VIL if ep==4 else FOR).copy(); put(im,WALK[(0,1)] if (ep==2 and idx>3) or ep>2 else MUSH[0],540,1150,.6 if ep<4 else .6)
        txt={(2,1):"获得新技能！",(2,3):"腿",(2,7):"请付费",(4,8):"剧毒"}[(ep,idx)]
        if (ep,txt) not in SYS: SYS[(ep,txt)]=syspanel(txt)
        put(im,SYS[(ep,txt)],540,600+bob*.4,min(1,.6+p*3))
        particles(im,t,(140,230,255,120)); im=zoom(im,1+.04*p)
    elif shot=="mush":
        im=FOR.copy(); put(im,MUSH[mouth],540,900+bob,1.4); particles(im,t,(140,255,200,100)); im=zoom(im,1+.09*p,540,900)
    elif shot=="legs":
        im=FOR.copy(); put(im,WALK[(mouth,1)],540,880+bob*.5,1.05); particles(im,t,(140,255,200,100)); im=zoom(im,1+.10*p,540,1100 if ep==2 else 850)
    elif shot=="walk":
        im=FOR.copy(); put(im,WALK[(mouth,step)],150+700*p,1080+abs(math.sin(t*9))*-30,.75); particles(im,t,(140,255,200,100))
    elif shot in("skull","skullclose","two"):
        im=FOR.copy()
        if shot=="skull": put(im,SKULL[mouth],540,850+bob,1.2); im=zoom(im,1+.07*p,540,850)
        elif shot=="two": put(im,SKULL[0],760,840+bob,.75); put(im,WALK[(mouth,1)],280,1070,.62)
        else:
            put(im,SKULL[int(t*5)%2 if p>.55 else mouth],540,880,1.25+.55*max(0,p-.45))
            im=zoom(im,1+.12*p,540,880); im=Image.blend(im,Image.new("RGBA",(W,H),(20,120,60,255)),.3*max(0,p-.5))
        particles(im,t,(140,255,200,100))
    elif shot=="village":
        im=VIL.copy()
        x=-200+740*min(1,p*1.4)
        put(im,WALK[(mouth,step if p<.7 else 1)],x,1120,.75); im=zoom(im,1+.05*p)
    elif shot=="cook":
        im=VIL.copy(); put(im,COOK[mouth],540,940+bob*.5,1.1); particles(im,t,(255,235,170,110)); im=zoom(im,1+.10*p,540,850)
    elif shot in("pot","poison"):
        bad=int(shot=="poison"); im=VIL.copy()
        put(im,WALK[(mouth,1)],540,790+bob*1.5,.72); put(im,POT[bad],540,1160,1.0)
        d=ImageDraw.Draw(im,"RGBA")
        for k in range(12):
            u=(t*.55+k/12)%1; x=350+k*34+math.sin(t*3+k)*20; y=1000-u*330; r=10+u*26
            d.ellipse((x-r,y-r,x+r,y+r),fill=(190,110,255,int(150*(1-u))) if bad else (255,255,255,int(110*(1-u))))
        if bad: im=Image.blend(im,Image.new("RGBA",(W,H),(90,20,140,255)),.28)
        im=zoom(im,1+.10*p,540,950)
    elif shot=="night":
        im=NIGHT.copy(); put(im,POT[1],720,1220,.7); put(im,WALK[(0,1)],330,1100+bob*.3,.75); im=zoom(im,1+.08*p)
    else:
        return OLD(shot,t,p,m)
    im.paste(BLACK,(0,0),VIG); return im

NAME.update({"S":("系统",(130,240,255)),"K":("骷髅",(150,255,180)),"C":("厨师",(255,160,120))})

# ---------- 5–7-р ангийн зургууд ----------
def recept(mouth):
    s='<path d="M90 900 Q130 560 350 540 Q570 560 610 900Z" fill="#2f7d6d" stroke="#14241f" stroke-width="10"/><path d="M160 320 Q140 90 350 90 Q560 90 540 320 L590 620 Q500 640 480 500 H220 Q200 640 110 620Z" fill="#c9582f" stroke="#14241f" stroke-width="10"/>'
    s+='<ellipse cx="350" cy="370" rx="160" ry="175" fill="#f8d2b2" stroke="#14241f" stroke-width="10"/><path d="M185 320 Q230 150 420 190 Q500 220 515 320 Q400 250 360 240 Q300 320 185 320Z" fill="#c9582f" stroke="#14241f" stroke-width="8"/>'
    for x in (290,410): s+=f'<ellipse cx="{x}" cy="380" rx="24" ry="32" fill="#14241f"/><circle cx="{x-7}" cy="368" r="9" fill="#fff"/>'
    s+='<ellipse cx="350" cy="478" rx="30" ry="26" fill="#7a2030"/>' if mouth else '<path d="M305 465 Q350 505 395 465" fill="none" stroke="#14241f" stroke-width="10" stroke-linecap="round"/>'
    s+='<rect x="20" y="760" width="660" height="180" rx="16" fill="#7a4a28" stroke="#2a160a" stroke-width="12"/><rect x="250" y="795" width="200" height="80" rx="10" fill="#f3d37a"/><text x="350" y="852" font-size="50" text-anchor="middle" fill="#2a160a" font-family="Noto Sans CJK SC">接待处</text>'
    return svg(s,700,950)
def demon(mouth,cry):
    s='<defs>'+lg("d","#7b3fb0","#2c0f4a")+'</defs><path d="M40 950 Q80 520 400 500 Q720 520 760 950Z" fill="#1c0a2c" stroke="#ff4060" stroke-width="10"/><path d="M230 260 Q60 220 70 40 Q170 160 300 170Z M570 260 Q740 220 730 40 Q630 160 500 170Z" fill="#e9dcc0" stroke="#14061f" stroke-width="12"/>'
    s+='<ellipse cx="400" cy="380" rx="215" ry="220" fill="url(#d)" stroke="#14061f" stroke-width="12"/>'
    for x,k in ((310,1),(490,-1)):
        s+=f'<path d="M{x-60} {290 if not cry else 320} L{x+60} {290+40*k if not cry else 320-40*k}" stroke="#14061f" stroke-width="22" stroke-linecap="round"/><ellipse cx="{x}" cy="365" rx="42" ry="{34 if not cry else 44}" fill="#ffe14d"/><circle cx="{x}" cy="368" r="{14 if not cry else 24}" fill="#14061f"/>'
        if cry: s+=f'<path d="M{x-24} 400 Q{x-50} 620 {x-20} 640 Q{x+30} 620 {x+20} 400Z" fill="#7fd8ff" opacity=".9"/>'
    s+='<path d="M290 470 Q400 600 510 470Z" fill="#3a0714" stroke="#14061f" stroke-width="10"/><path d="M320 476 l20 40 20 -36 M440 480 l20 36 20 -40" fill="#fff"/>' if mouth else ('<path d="M320 530 Q400 470 480 530" fill="none" stroke="#14061f" stroke-width="14"/>' if cry else '<path d="M300 490 Q400 540 500 480" fill="none" stroke="#14061f" stroke-width="14"/><path d="M340 505 l14 34 18 -28" fill="#fff"/>')
    return svg(s,800,950)
def bg_guild():
    s='<defs>'+lg("a","#3b2314","#6a4223","#2a170c")+rg("g","#ffcf7a",.75)+'</defs><rect width="1080" height="1920" fill="url(#a)"/>'
    for x in range(0,1081,135): s+=f'<path d="M{x} 0 V1920" stroke="#241306" stroke-width="6"/>'
    s+='<rect x="110" y="300" width="360" height="460" rx="14" fill="#8a6236" stroke="#241306" stroke-width="14"/><text x="290" y="370" font-size="54" text-anchor="middle" fill="#fff1cf" font-family="Noto Sans CJK SC">任务</text>'
    for x,y in ((140,410),(300,430),(150,580),(310,600)): s+=f'<rect x="{x}" y="{y}" width="130" height="140" fill="#f4e6c2"/><path d="M{x+20} {y+40} h90 M{x+20} {y+70} h90 M{x+20} {y+100} h60" stroke="#6a4223" stroke-width="7"/>'
    s+='<circle cx="820" cy="420" r="330" fill="url(#g)"/><path d="M700 350 L940 650 M940 350 L700 650" stroke="#c9d1de" stroke-width="22"/><circle cx="820" cy="500" r="95" fill="#a8323a" stroke="#f3d37a" stroke-width="14"/><rect y="1380" width="1080" height="540" fill="#21130a"/>'
    return svg(s)
def bg_castle():
    s='<defs>'+lg("a","#12041f","#4a0f3a","#8a1f2f")+rg("g","#ff7a4a",.8)+'</defs><rect width="1080" height="1920" fill="url(#a)"/><circle cx="780" cy="420" r="340" fill="url(#g)"/><circle cx="780" cy="420" r="130" fill="#ff5a4a"/>'
    for x,w,h in ((40,150,620),(230,200,820),(470,140,700),(850,190,760)):
        s+=f'<rect x="{x}" y="{1420-h}" width="{w}" height="{h}" fill="#1a0820"/><path d="M{x-25} {1420-h} L{x+w/2} {1420-h-230} L{x+w+25} {1420-h}Z" fill="#0d0312"/><rect x="{x+w/2-22}" y="{1500-h}" width="44" height="80" rx="22" fill="#ffd23f"/>'
    s+='<rect y="1400" width="1080" height="520" fill="#0d0312"/>'
    return svg(s)
def paper(big,sm,total):
    s='<rect x="30" y="20" width="540" height="680" rx="20" fill="#fbf3d9" stroke="#3a2a10" stroke-width="12"/>'
    s+=f'<text x="300" y="140" font-size="80" text-anchor="middle" fill="#2a1a08" font-weight="bold" font-family="Noto Sans CJK SC">{big}</text><text x="300" y="230" font-size="46" text-anchor="middle" fill="#2a1a08" font-family="Noto Sans CJK SC">{sm}</text>'
    for y in (300,360,420): s+=f'<path d="M90 {y} H510" stroke="#8a7650" stroke-width="10"/>'
    s+=f'<text x="300" y="540" font-size="62" text-anchor="middle" fill="#c01f2f" font-weight="bold" font-family="Noto Sans CJK SC">{total}</text><circle cx="430" cy="620" r="60" fill="none" stroke="#c01f2f" stroke-width="12"/>'
    return svg(s,600,720)
def halo(): return svg('<ellipse cx="300" cy="100" rx="190" ry="55" fill="none" stroke="#ffd83a" stroke-width="30"/><ellipse cx="300" cy="100" rx="190" ry="55" fill="none" stroke="#fff6b0" stroke-width="9"/>',600,200)

GUILD=bg_guild(); CASTLE=bg_castle()
REC=[recept(0),recept(1)]; DEM={(m,c):demon(m,c) for m in (0,1) for c in (0,1)}
TAX=paper("税单","三千个小兵 × 十年","罚款：一座城堡"); PAY=paper("工资单","骷髅 × 三百年","加上罚款！"); HALO=halo()
WANT=paper("通缉","毛腿蘑菇","赏金：三块钱")
PREV=scene2
def scene3(shot,t,p,m,mouth,ep,idx):
    bob=math.sin(t*3)*14
    if shot in("guild","sweat"):
        im=GUILD.copy(); sw=shot=="sweat"
        put(im,WALK[(mouth,1)],540+(math.sin(t*40)*6 if sw else 0),1010+bob*.4,.9)
        if sw:
            d=ImageDraw.Draw(im,"RGBA")
            for k in range(6):
                u=(t*1.3+k/6)%1; x=540+(-1)**k*(180+k*14+u*70); y=600+u*260
                d.ellipse((x-14,y-22,x+14,y+22),fill=(130,215,255,int(230*(1-u))))
        im=zoom(im,1+(.14 if sw else .05)*p,540,900)
    elif shot=="desk":
        im=GUILD.copy(); put(im,REC[mouth],540,940+bob*.4,1.2); im=zoom(im,1+.08*p,540,850)
    elif shot=="wanted":
        im=GUILD.copy(); put(im,WANT,540,640,min(1.15,.4+p*4),-5); put(im,WALK[(0,1)],540,1220,.42); im=zoom(im,1+.05*p)
    elif shot=="castle":
        im=CASTLE.copy(); put(im,DEM[(0,0)],690,780+bob,.75); put(im,WALK[(mouth,1)],270,1100,.62); im=zoom(im,1+.05*p)
    elif shot in("demon","cry"):
        c=int(shot=="cry"); im=CASTLE.copy(); put(im,DEM[(mouth,c)],540,900+bob,1.2); im=zoom(im,1+.09*p,540,850)
    elif shot=="tax":
        im=CASTLE.copy(); put(im,TAX,540,640+bob*.3,min(1,.55+p*3),3); put(im,WALK[(mouth,1)],330,1190,.55); im=zoom(im,1+.05*p)
    elif shot=="tax2":
        im=FOR.copy() if False else GOD_BG.copy(); put(im,PAY,540,640+bob*.3,min(1,.55+p*3),-3); put(im,WALK[(mouth,1)],330,1190,.55); im=zoom(im,1+.05*p)
    elif shot=="meet":
        im=GOD_BG.copy(); put(im,WALK[(mouth,1)],540,1040+bob*.4,.9); particles(im,t,(255,235,160,120)); im=zoom(im,1+.06*p)
    elif shot=="throne":
        im=GOD_BG.copy(); put(im,WALK[(mouth,1)],540,960+bob,1.05); put(im,HALO,540,430+bob,.85); particles(im,t,(255,225,120,200)); im=zoom(im,1+.08*p,540,850)
    elif shot=="skull" and ep>=6:
        im=(CASTLE if ep==6 else GOD_BG).copy(); put(im,SKULL[mouth],540,850+bob,1.15); im=zoom(im,1+.08*p,540,850)
    else:
        return PREV(shot,t,p,m,mouth,ep,idx)
    im.paste(BLACK,(0,0),VIG); return im
scene2=scene3
NAME.update({"R":("接待员",(120,235,200)),"M":("魔王",(255,110,140))})

GOD_BG=HEAV
def pcm(f,extra=""):
    raw=subprocess.run(["ffmpeg","-v","error","-i",f,"-af",extra+"loudnorm=I=-16:TP=-1.5","-f","s16le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    return np.frombuffer(raw,"<i2").astype(float)
def render(ep,zh_name,mn_name,L,next_zh,next_mn):
    p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-crf","27","-pix_fmt","yuv420p","v.mp4"],stdin=subprocess.PIPE)
    audio=[]; n=0; marks=[]; hits=[]
    for i,line in enumerate(L):
        v=pcm(f"voices/ep{ep}/{i+1:02d}.wav","asetrate=24000*0.8,aresample=24000,atempo=1.18," if line[0]=="M" else ""); talk=math.ceil(len(v)/SPF); total=talk+int(line[5]*FPS)
        a=np.zeros(total*SPF); a[:len(v)]=v; audio.append(a); sub=subtitles(line); marks.append((n/FPS,(n+total)/FPS))
        if line[0]=="S": hits.append(("ding",n/FPS))
        if line[4]=="trophy": hits.append(("boom",n/FPS+total/FPS*.62))
        for k in range(total):
            op=int(k<talk and np.abs(a[k*SPF:(k+1)*SPF]).max()>2500 and (k//3)%2==0)
            who=line[0]; m=(op if who=="G" else 0, op if who=="H" else 0, op if who=="H" else 0)
            speaker={"skull":"K","skullclose":"K","cook":"C","desk":"R","demon":"M","cry":"M"}.get(line[4],"H")
            im=scene2(line[4],n/FPS,k/total,m,op if who==speaker else 0,ep,i)
            im.alpha_composite(sub)
            if n<80: title(im,min(1,(80-n)/20),"我转生成了蘑菇",f"Би мөөг болон дахин төрлөө · {ep}")
            p.stdin.write(im.convert("RGB").tobytes()); n+=1
    last=im
    card=Image.blend(scene2(L[-1][4],n/FPS,1,(0,0,0),0,ep,len(L)-1),BLACK,.72)
    for k in range(75):
        im=card.copy()
        title(im,min(1,k/10),f"下集：{next_zh}",f"Дараагийн анги: {next_mn}",850)
        title(im,min(1,k/10),"学中文","asta-13.github.io/Hsk5ji",1300)
        p.stdin.write(im.convert("RGB").tobytes()); n+=1; audio.append(np.zeros(SPF))
    p.stdin.close(); p.wait()
    x=np.concatenate(audio); t=np.arange(len(x))/SR
    x=x+sum(np.sin(2*np.pi*f*t) for f in (110,130.8,164.8))*260*(0.7+0.3*np.sin(2*np.pi*.12*t))
    for kind,at in hits:
        h=int(at*SR); u=np.arange(int(.7*SR))/SR
        if kind=="boom": s=(np.sin(2*np.pi*55*u)*14000+np.random.default_rng(1).normal(0,5000,len(u)))*np.exp(-u*7)
        else: s=(np.sin(2*np.pi*1318*u)+np.sin(2*np.pi*1976*u))*3500*np.exp(-u*6)
        x[h:h+len(u)]+=s[:len(x[h:h+len(u)])]
    with wave.open("a.wav","wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(x,-32000,32000).astype("<i2").tobytes())
    subprocess.run(["ffmpeg","-v","error","-y","-i","v.mp4","-i","a.wav","-c:v","copy","-c:a","aac","-shortest","-movflags","+faststart",f"mogu-{ep}.mp4"],check=True)
    return marks

import json, sys
from eps import EPISODES
NEXT={1:("第一次进化","Анхны хувьсал"),2:("第一个朋友","Анхны найз"),3:("蘑菇汤","Мөөгний шөл"),4:("勇者公会","Баатруудын гильд"),5:("魔王","Чөтгөрийн хаан"),6:("神的名额","Бурхны орон тоо"),7:("第二季","2-р улирал")}
all_marks={}
for ep,(zn,mnm,L) in EPISODES.items():
    if len(sys.argv)>1 and str(ep) not in sys.argv[1:]: continue
    all_marks[ep]=render(ep,zn,mnm,L,*NEXT[ep]); print(ep,all_marks[ep][-1][1],flush=True)
    for k,(a,b) in enumerate(all_marks[ep]):
        subprocess.run(["ffmpeg","-v","error","-y","-ss",str(a+(b-a)*.55),"-i",f"mogu-{ep}.mp4","-frames:v","1","-vf","scale=216:-1",f"c{ep}_{k:02d}.png"])
    subprocess.run(f"ffmpeg -v error -y -pattern_type glob -i 'c{ep}_*.png' -vf tile=12x1 -frames:v 1 check{ep}.jpg",shell=True)
old=json.load(open("marks.json")); old.update({str(k):v for k,v in all_marks.items()}); json.dump(old,open("marks.json","w"))
