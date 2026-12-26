import math, subprocess, wave, numpy as np
from PIL import Image, ImageDraw, ImageFont
# mogu.py-ийн туслах функц, хадмалыг дахин ашиглана
src=open('/home/claude/mogu/mogu.py',encoding='utf8').read()
exec(src[:src.index('# ---------- 2–4')])
NAME.update({"N":("",(255,255,255)),"S":("订单系统",(255,200,80)),"H":("小王",(130,230,255)),"G":("女鬼",(215,170,255))})

def rider(mouth,feet=True,scooter=False):
    s='<defs>'+lg("y","#ffd23f","#e8920f")+rg("g","#9fd8ff",.5)+'</defs>'
    if not feet: s+='<ellipse cx="350" cy="830" rx="230" ry="80" fill="url(#g)"/>'
    if scooter: s+='<g stroke="#10141f" stroke-width="12"><path d="M110 760 Q120 640 260 650 L470 690 L540 520 L600 520 L570 780Z" fill="#2f6fd0"/><circle cx="180" cy="820" r="85" fill="#20242e"/><circle cx="560" cy="820" r="85" fill="#20242e"/><circle cx="180" cy="820" r="30" fill="#aab"/><circle cx="560" cy="820" r="30" fill="#aab"/><rect x="60" y="480" width="200" height="180" rx="20" fill="url(#y)"/></g><text x="160" y="595" font-size="60" text-anchor="middle" font-family="Noto Sans CJK SC" font-weight="bold" fill="#10141f">外卖</text>'
    elif feet:
        for x in (300,400): s+=f'<path d="M{x-35} 640 V830 H{x+35} V640Z" fill="#2b3350" stroke="#10141f" stroke-width="10"/><ellipse cx="{x}" cy="845" rx="55" ry="28" fill="#c0392b" stroke="#10141f" stroke-width="10"/>'
    else:
        s+='<path d="M265 640 H435 Q430 760 350 830 Q390 760 340 740 Q290 760 265 640Z" fill="#2b3350" opacity=".65"/>'
    s+='<path d="M220 660 Q225 420 350 405 Q475 420 480 660Z" fill="url(#y)" stroke="#10141f" stroke-width="11"/><path d="M350 420 V660" stroke="#10141f" stroke-width="7"/>'
    s+='<circle cx="350" cy="280" r="135" fill="#f6cba6" stroke="#10141f" stroke-width="11"/><path d="M200 270 Q195 90 350 90 Q505 90 500 270 Q420 195 350 205 Q280 195 200 270Z" fill="url(#y)" stroke="#10141f" stroke-width="11"/><rect x="300" y="125" width="100" height="42" rx="12" fill="#fff"/>'
    for x in (300,400): s+=f'<circle cx="{x}" cy="290" r="{20 if feet else 30}" fill="#fff" stroke="#10141f" stroke-width="7"/><circle cx="{x}" cy="292" r="10" fill="#10141f"/>'
    s+='<ellipse cx="350" cy="362" rx="28" ry="26" fill="#5a1d20"/>' if mouth else '<path d="M315 358 Q350 382 385 358" fill="none" stroke="#10141f" stroke-width="10" stroke-linecap="round"/>'
    if not scooter: s+='<path d="M470 520 H610 L630 690 H450Z" fill="#f4e6c2" stroke="#10141f" stroke-width="10"/><path d="M500 520 Q540 450 580 520" fill="none" stroke="#10141f" stroke-width="10"/>'
    return svg(s,700,920)
def ghost(mouth,smile=False):
    s='<defs>'+lg("w","#ffffff","#b9b0e8")+rg("g","#c9a8ff",.6)+'</defs><circle cx="400" cy="480" r="390" fill="url(#g)"/>'
    s+='<path d="M180 420 Q160 110 400 100 Q640 110 620 420 L690 900 Q560 830 520 900 L280 900 Q240 830 110 900Z" fill="#14101f"/>'
    s+='<path d="M220 960 Q230 620 400 560 Q570 620 580 960 Q520 900 470 960 Q400 900 330 960 Q280 900 220 960Z" fill="url(#w)"/>'
    s+='<ellipse cx="400" cy="380" rx="160" ry="190" fill="#e9e6ff" stroke="#14101f" stroke-width="10"/><path d="M230 330 Q250 150 400 160 Q550 150 575 330 Q480 260 450 190 Q400 320 230 330Z" fill="#14101f"/>'
    for x in (335,465):
        s+=f'<path d="M{x-35} 390 Q{x} 355 {x+35} 390" fill="none" stroke="#14101f" stroke-width="13" stroke-linecap="round"/>' if smile else f'<ellipse cx="{x}" cy="385" rx="30" ry="40" fill="#14101f"/><circle cx="{x}" cy="392" r="9" fill="#ff4466"/>'
    s+='<ellipse cx="400" cy="485" rx="34" ry="30" fill="#3a0a20"/>' if mouth else ('<path d="M330 460 Q400 560 470 460Z" fill="#3a0a20"/>' if smile else '<path d="M365 490 H435" stroke="#14101f" stroke-width="11" stroke-linecap="round"/>')
    return svg(s,800,1000)
def bg_street():
    s='<defs>'+lg("a","#070a1f","#1c2150","#3a2a55")+'</defs><rect width="1080" height="1920" fill="url(#a)"/><circle cx="850" cy="300" r="90" fill="#fff4cc"/>'
    rng=np.random.default_rng(4); x=-20
    while x<1080:
        w=int(rng.integers(150,260)); h=int(rng.integers(350,800)); s+=f'<rect x="{x}" y="{1350-h}" width="{w}" height="{h}" fill="#0e1130"/>'
        for yy in range(1390-h,1300,80):
            for xx in range(x+25,x+w-40,60):
                if rng.random()<.3: s+=f'<rect x="{xx}" y="{yy}" width="30" height="42" fill="#ffd66b"/>'
        x+=w+12
    s+='<rect y="1350" width="1080" height="570" fill="#15161f"/><path d="M0 1480 H1080" stroke="#d8c25a" stroke-width="14" stroke-dasharray="90 70"/>'
    return svg(s)
def bg_gate():
    s='<defs>'+lg("a","#05010a","#2a0a2e","#511020")+rg("g","#ff5a3c",.8)+'</defs><rect width="1080" height="1920" fill="url(#a)"/>'
    s+='<rect x="150" y="560" width="90" height="850" fill="#5c0f16"/><rect x="840" y="560" width="90" height="850" fill="#5c0f16"/><path d="M40 520 Q540 340 1040 520 L1000 590 H80Z" fill="#200308"/><rect x="330" y="560" width="420" height="160" rx="12" fill="#16040a" stroke="#d9a63a" stroke-width="12"/><text x="540" y="675" font-size="110" text-anchor="middle" fill="#ffcf4d" font-weight="bold" font-family="Noto Sans CJK SC">地府</text>'
    for x in (195,885): s+=f'<circle cx="{x}" cy="780" r="150" fill="url(#g)"/><ellipse cx="{x}" cy="780" rx="70" ry="88" fill="#e2331f" stroke="#ffcf4d" stroke-width="8"/><path d="M{x} 868 v60" stroke="#ffcf4d" stroke-width="12"/>'
    s+='<rect y="1400" width="1080" height="520" fill="#0b0309"/>'
    return svg(s)
def order(a,b):
    s='<rect x="20" y="20" width="760" height="560" rx="60" fill="#fff" stroke="#10141f" stroke-width="18"/><rect x="20" y="20" width="760" height="150" rx="60" fill="#ffbf1f"/>'
    s+=f'<text x="400" y="125" font-size="80" text-anchor="middle" font-weight="bold" font-family="Noto Sans CJK SC" fill="#10141f">新订单！</text><text x="400" y="330" font-size="96" text-anchor="middle" font-weight="bold" font-family="Noto Sans CJK SC" fill="#10141f">{a}</text><text x="400" y="480" font-size="72" text-anchor="middle" font-family="Noto Sans CJK SC" fill="#c01f2f">{b}</text>'
    return svg(s,800,600)

STREET=bg_street(); GATE=bg_gate()
RID={(m,f,sc):rider(m,f,sc) for m in (0,1) for f in (True,False) for sc in (False,True)}
GH={(m,s):ghost(m,s) for m in (0,1) for s in (False,True)}
ORD=order("地府路四号","距离：很远"); PAY=order("配送费","￥5000")


def granny(mouth):
    s='<path d="M100 950 Q140 560 400 530 Q660 560 700 950Z" fill="#6b4a7a" stroke="#1c0f24" stroke-width="11"/><circle cx="400" cy="140" r="85" fill="#d9d6e0" stroke="#1c0f24" stroke-width="11"/><path d="M330 130 H470" stroke="#c99a2e" stroke-width="16"/><ellipse cx="400" cy="370" rx="180" ry="190" fill="#efc9a5" stroke="#1c0f24" stroke-width="11"/><path d="M220 370 Q210 170 400 180 Q590 170 580 370 Q500 250 400 260 Q300 250 220 370Z" fill="#d9d6e0" stroke="#1c0f24" stroke-width="9"/>'
    for x in (330,470): s+=f'<path d="M{x-35} 370 Q{x} 345 {x+35} 370" fill="none" stroke="#1c0f24" stroke-width="12" stroke-linecap="round"/><path d="M{x-40} 420 h30" stroke="#b98a6a" stroke-width="7"/>'
    s+='<ellipse cx="400" cy="480" rx="38" ry="34" fill="#5a1d20"/>' if mouth else '<path d="M345 470 Q400 505 455 470" fill="none" stroke="#1c0f24" stroke-width="11" stroke-linecap="round"/>'
    s+='<path d="M610 900 L690 440" stroke="#7a4a28" stroke-width="26"/><ellipse cx="700" cy="420" rx="70" ry="48" fill="#8a929c" stroke="#1c0f24" stroke-width="10"/>'
    return svg(s,800,1000)
def oxhead(mouth):
    s='<path d="M60 950 Q100 560 400 520 Q700 560 740 950Z" fill="#2b1a14" stroke="#e0a030" stroke-width="12"/><path d="M230 250 Q60 250 50 50 Q150 180 290 160Z M570 250 Q740 250 750 50 Q650 180 510 160Z" fill="#efe3c4" stroke="#1a0d06" stroke-width="12"/><ellipse cx="400" cy="350" rx="200" ry="200" fill="#7a4a30" stroke="#1a0d06" stroke-width="12"/><ellipse cx="400" cy="470" rx="160" ry="110" fill="#c99a80" stroke="#1a0d06" stroke-width="11"/>'
    for x,k in ((320,1),(480,-1)): s+=f'<path d="M{x-55} {255} L{x+55} {255+35*k}" stroke="#1a0d06" stroke-width="24" stroke-linecap="round"/><circle cx="{x}" cy="320" r="30" fill="#fff"/><circle cx="{x}" cy="324" r="13" fill="#b3121f"/>'
    s+='<ellipse cx="345" cy="445" rx="22" ry="28" fill="#3a1a10"/><ellipse cx="455" cy="445" rx="22" ry="28" fill="#3a1a10"/><circle cx="400" cy="525" r="48" fill="none" stroke="#f2c53d" stroke-width="16"/>'
    s+='<ellipse cx="400" cy="530" rx="70" ry="38" fill="#3a0a10"/>' if mouth else '<path d="M320 535 H480" stroke="#1a0d06" stroke-width="12"/>'
    return svg(s,800,950)
def woman(mouth,face):
    s='<defs>'+lg("w","#ff9db0","#a8305a")+'</defs>'
    s+='<path d="M180 420 Q160 110 400 100 Q640 110 620 420 L690 900 Q560 830 520 900 L280 900 Q240 830 110 900Z" fill="#14101f"/><path d="M220 960 Q230 620 400 560 Q570 620 580 960Z" fill="url(#w)"/>'
    if face=="back": s+='<path d="M230 380 Q230 160 400 160 Q570 160 570 380 Q600 640 560 720 H240 Q200 640 230 380Z" fill="#14101f"/><path d="M400 180 V700" stroke="#2a2240" stroke-width="10"/>'
    else:
        s+='<ellipse cx="400" cy="380" rx="160" ry="190" fill="#fbe3d6" stroke="#14101f" stroke-width="10"/><path d="M230 330 Q250 150 400 160 Q550 150 575 330 Q480 260 450 190 Q400 320 230 330Z" fill="#14101f"/>'
        if mouth: s+='<ellipse cx="400" cy="480" rx="14" ry="10" fill="#c98f86"/>'
    return svg(s,800,1000)
def yama(mouth):
    s='<path d="M50 950 Q90 560 400 520 Q710 560 750 950Z" fill="#8a1020" stroke="#f2c53d" stroke-width="16"/><ellipse cx="400" cy="370" rx="190" ry="195" fill="#c9543c" stroke="#1a0505" stroke-width="12"/><path d="M190 230 H610 L580 110 H220Z" fill="#151018" stroke="#f2c53d" stroke-width="12"/><rect x="140" y="80" width="520" height="40" rx="10" fill="#151018" stroke="#f2c53d" stroke-width="10"/><text x="400" y="210" font-size="80" text-anchor="middle" fill="#ffd23f" font-weight="bold" font-family="Noto Sans CJK SC">王</text>'
    for x,k in ((320,1),(480,-1)): s+=f'<path d="M{x-60} 280 L{x+60} {280+36*k}" stroke="#151018" stroke-width="28" stroke-linecap="round"/><circle cx="{x}" cy="345" r="34" fill="#fff"/><circle cx="{x}" cy="348" r="15" fill="#151018"/>'
    s+='<path d="M220 440 Q250 560 230 700 Q330 640 340 760 Q400 660 460 760 Q470 640 570 700 Q550 560 580 440 Q500 500 400 470 Q300 500 220 440Z" fill="#151018"/>'
    s+='<ellipse cx="400" cy="520" rx="62" ry="44" fill="#ffb0a0" stroke="#1a0505" stroke-width="8"/>' if mouth else '<path d="M340 515 H460" stroke="#ffb0a0" stroke-width="12" stroke-linecap="round"/>'
    return svg(s,800,950)
def bowl(dirty=False):
    s='<path d="M60 240 Q80 500 300 500 Q520 500 540 240Z" fill="#f4f0e6" stroke="#22140a" stroke-width="12"/><ellipse cx="300" cy="240" rx="240" ry="70" fill="#e8a548" stroke="#22140a" stroke-width="12"/><path d="M150 230 q40 -40 80 0 t80 0 t80 0 t80 0 M170 260 q40 -30 80 0 t80 0 t80 0" fill="none" stroke="#fff0b0" stroke-width="12"/><path d="M120 340 Q300 390 480 340" fill="none" stroke="#2f6fd0" stroke-width="16"/><path d="M340 230 L520 20 M390 240 L580 50" stroke="#8a5a2a" stroke-width="16"/>'
    return svg(s,600,520)
def slip(a,b,c,color="#1f7a44"):
    s=f'<rect x="20" y="20" width="860" height="440" rx="24" fill="#f6efd0" stroke="{color}" stroke-width="20"/><rect x="55" y="55" width="790" height="370" rx="14" fill="none" stroke="{color}" stroke-width="5"/><text x="450" y="140" font-size="62" text-anchor="middle" fill="{color}" font-weight="bold" font-family="Noto Sans CJK SC">{a}</text><text x="450" y="300" font-size="130" text-anchor="middle" fill="#b3121f" font-weight="bold" font-family="Noto Sans CJK SC">{b}</text><text x="450" y="395" font-size="46" text-anchor="middle" fill="{color}" font-family="Noto Sans CJK SC">{c}</text>'
    return svg(s,900,480)
def stars(n):
    s=''
    for i in range(5):
        x=110+i*170; pts=" ".join(f"{x+(80 if k%2==0 else 34)*math.sin(k*math.pi/5):.0f},{100-(80 if k%2==0 else 34)*math.cos(k*math.pi/5):.0f}" for k in range(10))
        s+=f'<polygon points="{pts}" fill="{"#ffd23f" if i<n else "#555a66"}" stroke="#1a1206" stroke-width="9"/>'
    return svg(s,900,200)
def bg_bridge():
    s='<defs>'+lg("a","#081a1c","#14434a","#2a5a50")+rg("g","#b8ffd8",.7)+'</defs><rect width="1080" height="1920" fill="url(#a)"/><circle cx="820" cy="360" r="300" fill="url(#g)"/><circle cx="820" cy="360" r="90" fill="#e8fff0"/>'
    s+='<path d="M-60 1250 Q540 760 1140 1250" fill="none" stroke="#3a2a2a" stroke-width="90"/><path d="M-60 1190 Q540 700 1140 1190" fill="none" stroke="#6a1a1a" stroke-width="20"/>'
    for x in range(60,1081,120): y=1190-(1-((x-540)/600)**2)*245; s+=f'<path d="M{x} {y} v70" stroke="#6a1a1a" stroke-width="18"/>'
    s+='<rect x="90" y="500" width="460" height="150" rx="14" fill="#1a0c06" stroke="#d9a63a" stroke-width="12"/><text x="320" y="610" font-size="100" text-anchor="middle" fill="#ffcf4d" font-weight="bold" font-family="Noto Sans CJK SC">孟婆汤</text><rect y="1300" width="1080" height="620" fill="#06151a"/>'
    for k in range(8): s+=f'<path d="M{k*150-40} {1360+k%3*90} q60 -30 120 0 t120 0" fill="none" stroke="#2f7a6a" stroke-width="8"/>'
    return svg(s)
def bg_court():
    s='<defs>'+lg("a","#1a0206","#4a0a14","#240308")+'</defs><rect width="1080" height="1920" fill="url(#a)"/>'
    for x in (40,940): s+=f'<rect x="{x}" y="200" width="100" height="1250" fill="#8a1a1a" stroke="#d9a63a" stroke-width="8"/>'
    s+='<rect x="270" y="260" width="540" height="170" rx="14" fill="#10040a" stroke="#d9a63a" stroke-width="14"/><text x="540" y="385" font-size="120" text-anchor="middle" fill="#ffcf4d" font-weight="bold" font-family="Noto Sans CJK SC">阎王殿</text><rect y="1400" width="1080" height="520" fill="#12040a"/>'
    return svg(s)
def bg_hosp():
    s='<rect width="1080" height="1920" fill="#dfeff2"/><rect x="120" y="300" width="380" height="460" rx="16" fill="#9fd6ff" stroke="#6a8a96" stroke-width="18"/><path d="M310 300 V760 M120 530 H500" stroke="#6a8a96" stroke-width="12"/><circle cx="220" cy="410" r="55" fill="#fff4a0"/><rect x="760" y="330" width="220" height="220" rx="24" fill="#fff" stroke="#6a8a96" stroke-width="12"/><path d="M845 370 h50 v45 h45 v50 h-45 v45 h-50 v-45 h-45 v-50 h45Z" fill="#e2334a"/><rect y="1350" width="1080" height="570" fill="#b9ccd4"/><rect x="60" y="1150" width="960" height="260" rx="40" fill="#fff" stroke="#6a8a96" stroke-width="16"/><rect x="60" y="1000" width="60" height="520" fill="#6a8a96"/>'
    return svg(s)

GRAN=[granny(0),granny(1)]; OX=[oxhead(0),oxhead(1)]; YAMA=[yama(0),yama(1)]
WOM={(m,f):woman(m,f) for m in (0,1) for f in ("back","none")}
BOWL=bowl(); BRIDGE=bg_bridge(); COURT=bg_court(); HOSP=bg_hosp()
NOTE=slip("冥币","一百亿","地府银行"); PRICE=slip("菜单 · 牛肉面","两百亿","概不赊账","#7a4a10"); BAD=slip("评价","差评","来自：无脸女士","#8a1020"); MASK=slip("面膜","美白","贴在脸上","#2f6fd0")
ST5=stars(5); ST1=stars(1); ORDERS={}; P4=order("地府路四号","我还在等你吃饭"); PH=order("新订单","请接单")
NAME.update({"P":("孟婆",(150,255,210)),"C":("牛头",(255,170,90)),"W":("无脸女士",(255,150,190)),"Y":("阎王",(255,100,100))})
from difu_eps import EPISODES
src_font=subprocess.check_output(["fc-match","-f","%{file}","Noto Sans CJK SC:bold"],text=True)
def scene(shot,t,p,mouth,who):
    bob=math.sin(t*3)*14; h=mouth if who=="H" else 0; o=mouth if who!="H" else 0; pop=min(1,.6+p*3)
    def man(im,x=540,y=1080,sc=.95,feet=False,m=None): put(im,RID[(h if m is None else m,feet,False)],x,y+bob*.4,sc)
    f=CUR>1   # 2-р ангиас Ван хөлгүй
    if shot=="street": im=STREET.copy(); put(im,RID[(0,True,True)],540,1080+math.sin(t*8)*4,1.0); im=zoom(im,1+.06*p)
    elif shot.startswith("order"):
        a,b=("地府路四号","距离：很远") if shot=="order" else shot[6:].split("|")
        if (a,b) not in ORDERS: ORDERS[(a,b)]=order(a,b)
        im=(STREET if CUR in(1,) else GATE).copy(); put(im,ORDERS[(a,b)],540,650+bob*.3,pop,math.sin(t*30)*3 if p<.2 else 0); man(im,540,1220,.55,not f,0)
    elif shot=="pay": im=STREET.copy(); put(im,PAY,540,650+bob*.3,pop); man(im,540,1220,.55,True,0)
    elif shot=="face": im=(STREET if CUR==1 else BRIDGE if CUR==3 else GATE).copy(); man(im,540,1150,1.5,not f); im=zoom(im,1+.08*p,540,900)
    elif shot=="ride":
        im=STREET.copy(); put(im,RID[(0,True,True)],-150+1350*p,1100+math.sin(t*20)*8,.9,-6)
        d=ImageDraw.Draw(im,"RGBA")
        for k in range(14):
            x=(1200-(t*1900+k*260)%1500); y=500+k*75; d.line((x,y,x+230,y),fill=(255,255,255,110),width=7)
    elif shot=="door": im=GATE.copy(); man(im,540,1080,.95,not f); particles(im,t,(255,150,90,130)); im=zoom(im,1+.05*p)
    elif shot in("ghost","ghostsmile"):
        sm=shot=="ghostsmile"; g=mouth if who=="G" else 0; im=GATE.copy(); put(im,GH[(g,sm)],540,880+bob*1.6,1.1+(.25*p if sm else 0)); particles(im,t,(200,160,255,130)); im=zoom(im,1+.1*p,540,780)
        if sm: im=Image.blend(im,Image.new("RGBA",(W,H),(70,0,60,255)),.3*p)
    elif shot=="nofeet": im=GATE.copy(); put(im,RID[(0,False,False)],540,1060+bob,1.1); im=zoom(im,1+.55*max(0,.8-abs(p-.6))*min(1,p*2),540,1300)
    elif shot=="nofeetface": im=GATE.copy(); put(im,RID[(h,False,False)],540,1120+bob,1.45); particles(im,t,(160,210,255,150)); im=zoom(im,1+.06*p,540,850)
    elif shot=="granny": im=BRIDGE.copy(); put(im,GRAN[o],540,940+bob*.4,1.1); im=zoom(im,1+.08*p,540,850)
    elif shot=="shop": im=BRIDGE.copy(); put(im,GRAN[0],800,900,.55); man(im,360,1120,.8); put(im,BOWL,760,1220,.45); im=zoom(im,1+.05*p)
    elif shot=="dizzy":
        im=BRIDGE.copy(); put(im,RID[(h,False,False)],540+math.sin(t*5)*40,1100+bob,1.25,math.sin(t*4)*9)
        d=ImageDraw.Draw(im,"RGBA")
        for k in range(5):
            a=t*3+k*1.257; x=540+math.cos(a)*260; y=640+math.sin(a)*80; d.text((x,y),"?",font=ImageFont.truetype(src_font,110),fill=(255,230,120,255),anchor="mm")
    elif shot=="note": im=GATE.copy(); put(im,NOTE,540,640,pop,-4); man(im,540,1220,.55,False,0); particles(im,t,(120,255,160,200))
    elif shot=="rich":
        im=GATE.copy(); man(im,540,1100,1.1)
        for k in range(14): put(im,NOTE,(k*197)%1080+math.sin(t*2+k)*40,(t*420+k*173)%1500-100,.2,math.sin(t*3+k)*35)
        im=zoom(im,1+.06*p)
    elif shot=="price": im=BRIDGE.copy(); put(im,PRICE,540,620,pop,3); put(im,GRAN[o],540,1200,.55); im=zoom(im,1+.05*p)
    elif shot=="dream":
        im=STREET.copy(); im=Image.blend(im,Image.new("RGBA",(W,H),(120,90,200,255)),.35)
        for k in range(20): put(im,NOTE,(k*149)%1080+math.sin(t*2+k)*40,(t*300+k*131)%1600-150,.24,math.sin(t*3+k)*35)
    elif shot in("ox","oxclose"):
        c=shot=="oxclose"; im=GATE.copy(); put(im,OX[o],540,900+bob*.5,1.2+(.3*p if c else 0)); im=zoom(im,1+.09*p,540,820)
        if c: im=Image.blend(im,Image.new("RGBA",(W,H),(150,20,10,255)),.28*p)
    elif shot=="bowl": im=GATE.copy(); man(im,540,900,.95); put(im,BOWL,760,1200,.6); im=zoom(im,1+.05*p)
    elif shot=="dishes":
        im=GATE.copy(); man(im,540,840,.85,False,0)
        for k in range(9): put(im,BOWL,200+(k%3)*340+math.sin(k)*30,1330-(k//3)*120+(math.sin(t*9+k)*5),.42,math.sin(k*2)*8)
    elif shot=="back": im=GATE.copy(); put(im,WOM[(0,"back")],540,880+bob,1.1); particles(im,t,(255,160,200,130)); im=zoom(im,1+.12*p,540,780)
    elif shot in("noface","nofaceclose"):
        c=shot=="nofaceclose"; im=GATE.copy(); put(im,WOM[(o,"none")],540,880+bob,1.15+(.35*p if c else 0)); im=zoom(im,1+.1*p,540,740)
        if c: im=Image.blend(im,Image.new("RGBA",(W,H),(80,0,40,255)),.3*p)
    elif shot=="bad": im=GATE.copy(); put(im,BAD,540,620,pop,-6); put(im,ST1,540,960,.8); man(im,540,1230,.5,False,0)
    elif shot=="yama": im=COURT.copy(); put(im,YAMA[o],540,950+bob*.4,1.15); im=zoom(im,1+.09*p,540,850)
    elif shot=="court": im=COURT.copy(); put(im,YAMA[0],760,800,.6); man(im,330,1130,.75); im=zoom(im,1+.05*p)
    elif shot=="mosquito":
        im=COURT.copy(); put(im,YAMA[o],540,1050,.8); d=ImageDraw.Draw(im,"RGBA"); x=540+math.sin(t*5)*300; y=560+math.sin(t*9)*90
        d.ellipse((x-90,y-75,x+5,y-10),fill=(210,235,255,190)); d.ellipse((x+5,y-75,x+100,y-10),fill=(210,235,255,190)); d.ellipse((x-45,y-28,x+45,y+28),fill=(40,40,48,255)); d.line((x+40,y,x+130,y+40),fill=(30,30,36,255),width=9)
        for k in (-20,10,35): d.line((x+k,y+20,x+k-25,y+90),fill=(30,30,36,255),width=7)
    elif shot=="bowlcourt": im=COURT.copy(); man(im,540,900,.9); put(im,BOWL,540,1220,.65); im=zoom(im,1+.05*p)
    elif shot=="stars": im=COURT.copy(); put(im,ST5,540,560,pop); man(im,540,1070,.9); particles(im,t,(255,215,80,220)); im=zoom(im,1+.05*p)
    elif shot=="hospital":
        im=HOSP.copy(); put(im,RID[(0,True,False)],560,1010,.85,78); im=zoom(im,1.15-.12*p)
        if p<.35: im=Image.blend(im,Image.new("RGBA",(W,H),(255,255,255,255)),1-p/.35)
    elif shot=="alive": im=HOSP.copy(); put(im,RID[(h,True,False)],540,1000+abs(math.sin(t*7))*-35*(p<.6),1.15); im=zoom(im,1+.05*p)
    elif shot in("phone","phone4"):
        im=HOSP.copy(); put(im,PH if shot=="phone" else P4,540,650,pop,math.sin(t*30)*3 if p<.25 else 0); put(im,RID[(0,True,False)],540,1220,.55)
        if shot=="phone4": im=Image.blend(im,Image.new("RGBA",(W,H),(50,0,40,255)),.45*p); im=zoom(im,1+.14*p,540,650)
    else: raise ValueError(shot)
    im.paste(BLACK,(0,0),VIG); return im

def pcm(f,pitch=1):
    pre="" if pitch==1 else f"aresample=24000,asetrate={int(24000*pitch)},aresample=24000,atempo={min(1.25,1/pitch*.97):.3f},"
    raw=subprocess.run(["ffmpeg","-v","error","-i",f,"-af",pre+"loudnorm=I=-16:TP=-1.5","-f","s16le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    return np.frombuffer(raw,"<i2").astype(float)
import sys, json
MARKS=json.load(open("marks.json")) if __import__("os").path.exists("marks.json") else {}
for ep,(zn,mn,L) in EPISODES.items():
    if len(sys.argv)>1 and str(ep) not in sys.argv[1:]: continue
    CUR=ep
    NX=(f"下集：{EPISODES[ep+1][0]}",f"Дараагийн анги: {EPISODES[ep+1][1]}") if ep<7 else ("全剧终","Төгсөв")
    enc=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-crf","27","-pix_fmt","yuv420p","v.mp4"],stdin=subprocess.PIPE)
    audio=[]; n=0; marks=[]; hits=[]
    for i,line in enumerate(L):
        v=pcm(f"voices/ep{ep}/{i+1:02d}.wav",{"C":.8,"P":.9,"Y":.88}.get(line[0],1)); talk=math.ceil(len(v)/SPF); total=talk+int(line[5]*FPS)
        a=np.zeros(total*SPF); a[:len(v)]=v; audio.append(a); sub=subtitles(line); marks.append((n/FPS,(n+total)/FPS))
        if line[4].startswith(("order","phone")) or line[4]=="nofeet": hits.append((line[4],n/FPS))
        for k in range(total):
            op=int(k<talk and np.abs(a[k*SPF:(k+1)*SPF]).max()>2500 and (k//3)%2==0)
            im=scene(line[4],n/FPS,k/total,op,line[0]); im.alpha_composite(sub)
            if n<80: title(im,min(1,(80-n)/20),"地府外卖",f"Тамын хүргэлт · {ep}")
            enc.stdin.write(im.convert("RGB").tobytes()); n+=1
    card=Image.blend(im,BLACK,.75)
    for k in range(75):
        im=card.copy(); title(im,min(1,k/10),*NX,850); title(im,min(1,k/10),"学中文","asta-13.github.io/Hsk5ji",1300)
        enc.stdin.write(im.convert("RGB").tobytes()); audio.append(np.zeros(SPF))
    enc.stdin.close(); enc.wait()
    x=np.concatenate(audio); t=np.arange(len(x))/SR
    x=x+sum(np.sin(2*np.pi*f*t) for f in (98,116.5,146.8))*260*(.7+.3*np.sin(2*np.pi*.12*t))
    for kind,at in hits:
        at0=int(at*SR); u=np.arange(int(.8*SR))/SR
        s=(np.sin(2*np.pi*1318*u)+np.sin(2*np.pi*1760*u))*3500*np.exp(-u*6) if kind!="nofeet" else np.sin(2*np.pi*50*u)*13000*np.exp(-u*5)
        x[at0:at0+len(u)]+=s[:len(x[at0:at0+len(u)])]
    with wave.open("a.wav","wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(x,-32000,32000).astype("<i2").tobytes())
    subprocess.run(["ffmpeg","-v","error","-y","-i","v.mp4","-i","a.wav","-c:v","copy","-c:a","aac","-shortest","-movflags","+faststart",f"difu-{ep}.mp4"],check=True)
    for k,(a,b) in enumerate(marks):
        subprocess.run(["ffmpeg","-v","error","-y","-ss",str(a+(b-a)*.6),"-i",f"difu-{ep}.mp4","-frames:v","1","-vf","scale=270:-1",f"c{ep}_{k:02d}.png"])
    subprocess.run(f"ffmpeg -v error -y -pattern_type glob -i 'c{ep}_*.png' -vf tile=10x1 -frames:v 1 check{ep}.jpg",shell=True)
    print(ep,marks[-1][1],flush=True); MARKS[str(ep)]=marks
json.dump(MARKS,open("marks.json","w"))
