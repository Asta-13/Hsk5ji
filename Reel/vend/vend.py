import math, subprocess, wave, sys, json, os, glob, numpy as np
from PIL import Image, ImageDraw
# mogu.py-ийн туслах функц, хадмалыг дахин ашиглана
_m=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","mogu","mogu.py")
src=open(_m,encoding='utf8').read()
exec(src[:src.index('# ---------- 2–4')])
from vend_eps import EPISODES
NAME.update({"N":("",(255,255,255)),"S":("售货机",(130,240,255)),"H":("阿明",(120,220,255)),"B":("勇者",(255,190,90)),"L":("巨龙",(255,110,90)),"V":("村民",(215,170,255)),"K":("国王",(255,214,80))})
K='stroke="#141018" stroke-width="11"'
CJ='font-family="Noto Sans CJK SC" font-weight="bold" text-anchor="middle"'
def txt(x,y,s,size,fill): return f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" {CJ}>{s}</text>'

def machine(mouth=0,face="normal",crown=False):
    body={"dead":("#6a6f78","#3b3f47")}.get(face,("#ff5a4f","#b01e2e"))
    s='<defs>'+lg("b",*body)+'</defs>'
    s+=f'<rect x="90" y="130" width="520" height="800" rx="40" fill="url(#b)" {K}/><rect x="140" y="180" width="420" height="330" rx="20" fill="{"#20242c" if face=="dead" else "#cdeeff"}" {K}/>'
    cols=["#e8202c","#ffb000","#2fae5a","#2f6fd0"]
    if face!="dead":
        for r in range(3):
            for c in range(4):
                x=168+c*98; y=202+r*100
                s+=f'<rect x="{x}" y="{y}" width="56" height="78" rx="14" fill="{cols[(r+c)%4]}" stroke="#141018" stroke-width="6"/><rect x="{x}" y="{y+28}" width="56" height="20" fill="#fff"/>'
    s+=f'<rect x="140" y="540" width="420" height="190" rx="24" fill="#10151f" {K}/>'
    col={"low":"#ffd23f","dead":"#555"}.get(face,"#4dfcff")
    if face=="normal":
        for x in (260,440): s+=f'<rect x="{x-28}" y="575" width="56" height="62" rx="24" fill="{col}"/>'
    elif face=="shock":
        for x in (260,440): s+=f'<circle cx="{x}" cy="606" r="42" fill="{col}"/><circle cx="{x}" cy="606" r="16" fill="#10151f"/>'
    elif face=="greed":
        s+=txt(260,645,"￥",100,"#ffd23f")+txt(440,645,"￥",100,"#ffd23f")
    elif face=="low":
        for x in (260,440): s+=f'<path d="M{x-35} 610 H{x+35}" stroke="{col}" stroke-width="18"/>'
    else:
        for x in (260,440): s+=f'<path d="M{x-28} 578 l56 56 M{x+28} 578 l-56 56" stroke="#999" stroke-width="16"/>'
    s+=f'<ellipse cx="350" cy="688" rx="46" ry="30" fill="{col}"/>' if mouth else f'<path d="M300 685 Q350 {668 if face in("low","dead") else 710} 400 685" fill="none" stroke="{col}" stroke-width="13" stroke-linecap="round"/>'
    s+=f'<rect x="180" y="780" width="260" height="90" rx="16" fill="#1a1016" {K}/><rect x="485" y="770" width="70" height="110" rx="12" fill="#d9d9e0" {K}/><path d="M520 790 V860" stroke="#141018" stroke-width="12"/>'
    if crown: s+=f'<path d="M190 135 L170 20 L270 80 L350 0 L430 80 L530 20 L510 135Z" fill="#ffd23f" {K}/>'
    return svg(s,700,960)
def can():
    return svg(f'<rect x="30" y="20" width="140" height="260" rx="34" fill="#e8202c" {K}/><rect x="30" y="105" width="140" height="80" fill="#fff"/>'+txt(100,165,"可乐",52,"#c01020")+'<ellipse cx="100" cy="34" rx="55" ry="12" fill="#ddd"/>',200,300)
def coin():
    return svg(f'<circle cx="60" cy="60" r="52" fill="#ffd23f" stroke="#7a5200" stroke-width="9"/><rect x="45" y="45" width="30" height="30" fill="#7a5200"/>',120,120)
def sword():
    return svg(f'<path d="M100 20 L135 80 V520 H65 V80Z" fill="#e8f4ff" {K}/><rect x="20" y="520" width="160" height="40" rx="16" fill="#ffd23f" {K}/><rect x="78" y="560" width="44" height="120" fill="#5a3a20" {K}/>',200,700)

def person(kind,mouth,mood="n"):
    skin="#f6cba6"
    body={"hero":("#4d8dff","#1d3f99"),"villager":("#8fbf6a","#47703a"),"king":("#d9283c","#7d0c1c"),"fat":("#4d8dff","#1d3f99"),"boy":("#eef2f8","#b9c4d8")}[kind]
    s='<defs>'+lg("c",*body)+'</defs>'
    w=330 if kind=="fat" else 200
    s+=f'<path d="M{350-w} 930 Q{350-w} 470 350 455 Q{350+w} 470 {350+w} 930Z" fill="url(#c)" {K}/>'
    if kind=="boy": s+='<path d="M320 470 L350 500 L380 470 L370 700 L350 740 L330 700Z" fill="#c0392b"/>'
    if kind=="king": s+='<path d="M150 930 Q160 560 260 500 L280 930Z M550 930 Q540 560 440 500 L420 930Z" fill="#fff" stroke="#141018" stroke-width="8"/>'
    rx=195 if kind=="fat" else 150
    s+=f'<ellipse cx="350" cy="300" rx="{rx}" ry="165" fill="{skin}" {K}/>'
    if kind in("hero","fat","boy"): s+=f'<path d="M190 290 Q170 90 360 100 Q530 90 510 290 L470 200 L440 250 L390 180 L330 240 L280 180 L240 260Z" fill="{"#f2b33d" if kind!="boy" else "#2a2230"}" {K}/>'
    if kind=="villager": s+=f'<path d="M180 330 Q160 100 350 100 Q540 100 520 330 Q470 190 350 195 Q230 190 180 330Z" fill="#8a4b2a" {K}/>'
    if kind=="king": s+=f'<path d="M225 170 L205 40 L285 100 L350 20 L415 100 L495 40 L475 170Z" fill="#ffd23f" {K}/><path d="M220 360 Q250 560 350 570 Q450 560 480 360 Q420 400 350 390 Q280 400 220 360Z" fill="#e8e4f0" {K}/>'
    for x in (295,405):
        if mood=="happy": s+=f'<path d="M{x-30} 300 Q{x} 265 {x+30} 300" fill="none" stroke="#141018" stroke-width="12" stroke-linecap="round"/><ellipse cx="{x}" cy="345" rx="30" ry="14" fill="#ff8a8a" opacity=".7"/>'
        elif mood=="sad": s+=f'<path d="M{x-28} 295 H{x+28}" stroke="#141018" stroke-width="13"/><path d="M{x-10} 305 q-10 45 10 45 q20 0 -10 -45Z" fill="#8fd8ff"/>'
        else:
            r=34 if mood=="shock" else 22
            s+=f'<circle cx="{x}" cy="295" r="{r}" fill="#fff" stroke="#141018" stroke-width="7"/><circle cx="{x}" cy="297" r="10" fill="#141018"/>'
    s+=f'<ellipse cx="350" cy="{405 if kind=="king" else 385}" rx="30" ry="28" fill="#5a1d20"/>' if mouth else f'<path d="M318 {395 if kind=="king" else 385} q32 {-22 if mood in("sad","shock") else 24} 64 0" fill="none" stroke="#141018" stroke-width="10" stroke-linecap="round"/>'
    return svg(s,700,940)

def dragon(mouth,teeth=True,mood="n"):
    s='<defs>'+lg("d","#ff6b4a","#8a1420")+'</defs>'
    s+=f'<path d="M260 480 Q20 250 30 90 Q150 220 200 180 Q230 300 330 300Z M640 480 Q880 250 870 90 Q750 220 700 180 Q670 300 570 300Z" fill="#7a1024" {K}/>'
    s+=f'<path d="M170 950 Q190 560 450 540 Q710 560 730 950Z" fill="url(#d)" {K}/><path d="M340 950 Q350 660 450 650 Q550 660 560 950Z" fill="#ffd08a"/>'
    s+=f'<path d="M300 180 L250 40 L370 140Z M600 180 L650 40 L530 140Z" fill="#efe3c4" {K}/><ellipse cx="450" cy="300" rx="200" ry="180" fill="url(#d)" {K}/><ellipse cx="450" cy="440" rx="170" ry="120" fill="#e85a40" {K}/>'
    for x,k in ((370,1),(530,-1)):
        s+=f'<circle cx="{x}" cy="280" r="42" fill="#ffd23f" stroke="#141018" stroke-width="8"/>'+(f'<circle cx="{x}" cy="282" r="26" fill="#141018"/><circle cx="{x-8}" cy="272" r="9" fill="#fff"/>' if mood=="want" else f'<ellipse cx="{x}" cy="282" rx="9" ry="30" fill="#141018"/><path d="M{x-60} 215 L{x+60} {215+40*k}" stroke="#141018" stroke-width="22" stroke-linecap="round"/>')
    s+='<circle cx="405" cy="390" r="13" fill="#3a0a10"/><circle cx="495" cy="390" r="13" fill="#3a0a10"/>'
    ry=62 if mouth else 16
    s+=f'<ellipse cx="450" cy="485" rx="110" ry="{ry}" fill="#3a0a10"/>'
    if teeth: s+=f'<path d="M355 {485-ry*.6} l20 35 l20 -35Z M505 {485-ry*.6} l20 35 l20 -35Z" fill="#fff"/>'
    return svg(s,900,960)

def sky(a,b,ground,extra=""):
    return svg('<defs>'+lg("a",a,b)+'</defs>'+f'<rect width="1080" height="1920" fill="url(#a)"/>{extra}<rect y="1330" width="1080" height="590" fill="{ground}"/>')
clouds=''.join(f'<ellipse cx="{x}" cy="{y}" rx="170" ry="55" fill="#fff" opacity=".75"/>' for x,y in ((200,300),(820,520),(420,720)))
MEADOW=sky("#4aa8ff","#d6f2ff","#4f9a45",clouds+'<path d="M-50 1340 Q250 1050 560 1340 Q800 1120 1140 1340Z" fill="#6fb85a"/>')
OFFICE=sky("#070a1f","#2a2250","#14151d",''.join(f'<rect x="{x}" y="{y}" width="50" height="70" fill="#ffd66b" opacity=".7"/>' for x in range(80,1000,130) for y in range(200,900,140) if (x+y)%3==0))
pill=''.join(f'<rect x="{x}" y="420" width="90" height="920" fill="#e8d9a8" {K}/>' for x in (60,930))
TEMPLE=sky("#2a0d4a","#c56a3a","#3a2418",pill+f'<path d="M10 430 Q540 130 1070 430Z" fill="#a3222c" {K}/>'+f'<rect x="300" y="430" width="480" height="150" rx="14" fill="#1a0c06" stroke="#d9a63a" stroke-width="12"/>'+txt(540,540,"铁神殿",100,"#ffcf4d"))
CASTLE=sky("#31405f","#b8a0c8","#4a3a50",''.join(f'<rect x="{x}" y="{y}" width="200" height="{1340-y}" fill="#6d6a86" {K}/><path d="M{x-20} {y} L{x+100} {y-220} L{x+220} {y}Z" fill="#8a2a3a" {K}/>' for x,y in ((60,800),(440,600),(820,800))))
DARK=sky("#05040c","#1d1a30","#0d0b14")
def card(lines,w=860,h=620,color="#8a5a1a"):
    s=f'<rect x="20" y="20" width="{w-40}" height="{h-40}" rx="30" fill="#f6efd0" stroke="{color}" stroke-width="18"/>'
    for t,y,sz,c in lines: s+=txt(w//2,y,t,sz,c)
    return svg(s,w,h)
CONTRACT=card([("欠 款 单",130,80,"#222"),("可乐 一百瓶",250,62,"#222"),("到期不还",370,90,"#b3121f"),("王国归售货机",490,90,"#b3121f"),("签字：朕 ✓",565,44,"#2f6fd0")])
PAPER=card([("刷卡单",160,100,"#222"),("可乐 ×100",330,90,"#222"),("签字：______",490,70,"#2f6fd0")])
PRICE=card([("今日价格",150,90,"#222"),("可乐",290,80,"#222"),("十倍！",500,180,"#b3121f")],color="#b3121f")
def boba():
    s=f'<rect x="60" y="260" width="480" height="560" rx="24" fill="#ffd9e6" {K}/><path d="M30 280 L90 150 H510 L570 280Z" fill="#ff6fa0" {K}/><rect x="130" y="40" width="340" height="120" rx="20" fill="#fff" {K}/>'+txt(300,128,"奶茶店",84,"#c0246a")
    s+=f'<path d="M210 420 H390 L360 700 H240Z" fill="#e8c39a" {K}/><path d="M330 340 L300 450" stroke="#2a8a5a" stroke-width="26"/>'+''.join(f'<circle cx="{x}" cy="{y}" r="17" fill="#2a1a14"/>' for x,y in ((265,660),(300,670),(335,655),(285,625),(322,620)))
    return svg(s,600,840)

M={(m,f,c):machine(m,f,c) for m in (0,1) for f in ("normal","shock","greed","low","dead") for c in (False,True)}
P={}
def per(k,m,mood="n"):
    if (k,m,mood) not in P: P[(k,m,mood)]=person(k,m,mood)
    return P[(k,m,mood)]
DR={(m,t,md):dragon(m,t,md) for m in (0,1) for t in (True,False) for md in ("n","want")}
CAN=can(); COIN=coin(); SWORD=sword(); BOBA=boba()
GOLD=svg('<path d="M20 500 L450 40 L880 500Z" fill="#e8a400" stroke="#6a4600" stroke-width="12"/>'+''.join(f'<circle cx="{120+(i*97)%660}" cy="{470-(i*53)%230}" r="34" fill="#ffd23f" stroke="#6a4600" stroke-width="7"/>' for i in range(34)),900,520)
STONE=svg(f'<defs>{rg("g","#7dfcff",.9)}</defs><circle cx="200" cy="200" r="195" fill="url(#g)"/><path d="M200 70 L290 180 L200 340 L110 180Z" fill="#4df0ff" {K}/>',400,400)

def scene(shot,t,p,mouth,who,ep):
    bob=math.sin(t*3)*14; pop=min(1,.6+p*3)
    sm=mouth if who in("S","H") else 0          # автоматын ам
    om=mouth if who not in("S","H","N") else 0  # бусдын ам
    bg={4:TEMPLE,5:CASTLE,7:CASTLE}.get(ep,MEADOW)
    def mc(im,x=540,y=990,sc=.95,face="normal",crown=False,rot=0): put(im,M[(sm,face,crown)],x,y,sc,rot)
    def fall(im,sp,n,sc,speed):
        for k in range(n): put(im,sp,(k*197)%1000+40+math.sin(t*2+k)*30,(t*speed+k*173)%1500-80,sc,math.sin(t*3+k)*30)
    if shot=="office": im=OFFICE.copy(); put(im,M[(0,"normal",False)],700,980,.85); put(im,per("boy",0,"sad"),320,1130,.75,-18*min(1,p*2)); im=zoom(im,1+.07*p)
    elif shot=="machine": im=bg.copy(); mc(im,face="shock" if ep==1 else "normal",y=990+bob*.3); im=zoom(im,1+.05*p)
    elif shot=="talk": im=bg.copy(); mc(im,y=990-abs(math.sin(t*6))*20*(mouth)); particles(im,t,(255,255,255,110)); im=zoom(im,1+.07*p,540,900)
    elif shot=="close": im=bg.copy(); mc(im,y=960,sc=1.25,face="shock" if ep in(1,4) else "normal"); im=zoom(im,1+.1*p,540,1100)
    elif shot=="reveal": im=DARK.copy(); mc(im,sc=.5+.6*min(1,p*1.6),face="shock"); particles(im,t,(130,240,255,160))
    elif shot=="hero": im=bg.copy(); put(im,SWORD,820,800-60*min(1,p*4),1.0,-35); put(im,per("hero",om),460,1110,1.05); im=zoom(im,1+.12*min(1,p*3),480,1000)
    elif shot=="both": im=bg.copy(); mc(im,750,940,.72); put(im,per("hero",0,"shock"),280,1150,.72); im=zoom(im,1+.05*p)
    elif shot=="scared": im=bg.copy(); mc(im,760,940,.7); put(im,per("hero",om,"shock"),300+math.sin(t*40)*8,1100-abs(math.sin(t*9))*40,.9,8)
    elif shot=="thirsty": im=bg.copy(); im=Image.blend(im,Image.new("RGBA",(W,H),(255,150,40,255)),.3); put(im,per("hero",om,"sad"),540+math.sin(t*2)*30,1180,1.1,math.sin(t*1.5)*7)
    elif shot=="sword": im=bg.copy(); mc(im,780,930,.65); put(im,SWORD,520,700+bob,1.0,8); put(im,per("hero",om,"sad"),270,1180,.75); particles(im,t,(255,240,150,180))
    elif shot=="drink": im=bg.copy(); put(im,per("hero",om,"shock"),480,1090,1.15); put(im,CAN,780,1000+bob,1.0,35); im=zoom(im,1+.07*p)
    elif shot=="bliss": im=bg.copy(); put(im,per("hero",om,"happy"),540,1080+bob,1.2); fall(im,CAN,8,.4,260); particles(im,t,(255,215,80,220)); im=zoom(im,1+.06*p)
    elif shot=="cans":
        im=bg.copy(); mc(im,540,850,.7,face="greed"); put(im,per("hero",0,"happy"),250,1230,.55); put(im,per("villager",0,"happy"),830,1230,.55)
        for k in range(14): put(im,CAN,80+(k*149)%930,1330-(k%3)*45,.4,math.sin(k*2)*40)
        im=zoom(im,1+.05*p)
    elif shot=="sky": im=MEADOW.copy(); put(im,DR[(0,True,"n")],-200+750*min(1,p*1.3),600+math.sin(t*5)*60,.5+.3*p); mc(im,800,1180,.4)
    elif shot=="dragon": im=MEADOW.copy(); put(im,DR[(om,True,"n")],540,940+bob,1.15); im=zoom(im,1+.1*p,540,800)
    elif shot=="gold": im=MEADOW.copy(); put(im,DR[(om,True,"want")],600,640+bob*.4,.75); put(im,GOLD,540,1110,pop); mc(im,200,1150,.4,face="greed")
    elif shot=="addict": im=MEADOW.copy(); im=Image.blend(im,Image.new("RGBA",(W,H),(60,20,80,255)),.35); put(im,DR[(om,True,"want")],540+math.sin(t*25)*9,940,1.1); fall(im,CAN,6,.35,200); im=zoom(im,1+.08*p,540,800)
    elif shot=="rich": im=MEADOW.copy(); put(im,GOLD,540,1150,1.15); mc(im,540,760+bob,.6,face="greed",crown=True); fall(im,COIN,16,.8,420)
    elif shot in("temple","temple_talk"):
        im=TEMPLE.copy(); mc(im,540,980,.82 if shot=="temple" else 1.0,face="shock" if ep==4 else "normal"); particles(im,t,(255,215,120,170))
        if shot=="temple": put(im,per("villager",0,"happy"),170,1280,.45); put(im,per("villager",0,"happy"),910,1280,.45)
        im=zoom(im,1+.06*p)
    elif shot=="pray":
        im=(TEMPLE if ep!=7 else CASTLE).copy(); mc(im,540,770,.6,crown=ep==7)
        for x,d in ((230,0),(540,1),(850,2)): put(im,per("villager",om,"sad" if ep in(6,7) else "happy"),x,1200+abs(math.sin(t*3+d))*50,.55)
        im=zoom(im,1+.05*p)
    elif shot=="coins": im=TEMPLE.copy(); mc(im,700,940,.72,face="greed"); put(im,per("villager",om,"happy"),270,1150,.75); fall(im,COIN,18,.75,560)
    elif shot in("leak","rain"):
        im=TEMPLE.copy(); mc(im,540,920,.9,face="shock")
        d=ImageDraw.Draw(im,"RGBA")
        if shot=="leak":
            for k in range(26):
                u=(t*1.3+k/26)%1; x=470+(k%7)*22; y=1280+u*240; d.ellipse((x-8,y-16,x+8,y+16),fill=(120,200,255,230))
            d.ellipse((540-380*p,1490-40*p,540+380*p,1490+40*p),fill=(90,180,255,190))
        else:
            im=Image.blend(im,Image.new("RGBA",(W,H),(40,60,120,255)),.3); d=ImageDraw.Draw(im,"RGBA")
            for k in range(120):
                x=(k*137)%1100-10; y=(t*1500+k*311)%1900; d.line((x,y,x-10,y+55),fill=(180,220,255,200),width=5)
            put(im,per("villager",om,"happy"),230,1230-abs(math.sin(t*7))*70,.6); put(im,per("villager",om,"happy"),850,1230-abs(math.sin(t*7+1.5))*70,.6)
        im=zoom(im,1+.05*p)
    elif shot=="castle": im=CASTLE.copy(); put(im,per("king",0),540,1150,.8); put(im,COIN,800,760+bob,1.6); im=zoom(im,1.15-.12*p)
    elif shot=="king": im=CASTLE.copy(); put(im,per("king",om,"shock" if p>.5 and ep==5 else "n"),540,1090+bob*.4,1.15); im=zoom(im,1+.08*p,540,900)
    elif shot=="paper": im=CASTLE.copy(); put(im,PAPER,540,700+bob*.3,pop,-4); mc(im,820,1200,.4,face="greed"); put(im,per("king",0),260,1220,.5)
    elif shot=="kingcans":
        im=CASTLE.copy(); put(im,per("king",om,"happy"),540,1080,1.0); fall(im,CAN,14,.42,480); im=zoom(im,1+.07*p)
    elif shot=="contract": im=DARK.copy(); put(im,CONTRACT,540,760,pop,3); mc(im,540,1230,.38,face="greed"); im=zoom(im,1+.16*p,540,760)
    elif shot=="fat": im=CASTLE.copy(); put(im,per("fat",om,"sad"),540,1090,1.1); put(im,SWORD,930,1220,.6,75); fall(im,CAN,5,.3,220)
    elif shot=="toothless": im=CASTLE.copy(); put(im,DR[(om,False,"want")],540,920+bob*.3,1.15); im=zoom(im,1+.12*p,540,900)
    elif shot=="stone": im=DARK.copy(); mc(im,330,1050,.7,face="shock"); put(im,STONE,400+450*p,900+bob,.9); put(im,per("villager",0,"sad"),600+320*p,1200,.7,-10)
    elif shot=="dying":
        im=DARK.copy(); mc(im,540,980,1.0,face="low" if int(t*5)%4 else "dead"); im=zoom(im,1+.08*p,540,900)
    elif shot=="dead": im=DARK.copy(); mc(im,540,1010,.95,face="dead",rot=-7); particles(im,t,(120,120,150,90)); im=zoom(im,1+.06*p)
    elif shot=="crawl": im=CASTLE.copy(); im=Image.blend(im,Image.new("RGBA",(W,H),(30,20,40,255)),.4); put(im,per("king",om,"sad"),-80+650*min(1,p*1.4),1250+abs(math.sin(t*4))*20,.9,-35)
    elif shot=="return":
        im=DARK.copy(); mc(im,540,760,.65,face="normal" if p>.55 else "dead"); put(im,STONE,540,1150-260*p,.7)
        for x,k in ((200,"villager"),(540,"king"),(880,"hero")): put(im,per(k,0,"sad"),x,1340,.45)
        if p>.55: particles(im,t,(120,250,255,220))
    elif shot=="price": im=CASTLE.copy(); put(im,PRICE,540,620,pop,-3); mc(im,540,1210,.5,face="greed",crown=True)
    elif shot=="crown": im=CASTLE.copy(); mc(im,540,960+bob*.3,1.15,face="greed",crown=True); particles(im,t,(255,215,80,220)); im=zoom(im,1+.08*p,540,900)
    elif shot=="throne":
        im=CASTLE.copy(); put(im,GOLD,540,1210,1.2); mc(im,540,750,.72,face="greed",crown=True); put(im,per("king",0,"sad"),170,1280,.42); put(im,DR[(0,False,"want")],900,1270,.35); im=zoom(im,1.18-.16*p)
    elif shot=="boba":
        im=CASTLE.copy(); put(im,BOBA,720,-500+1400*min(1,p*2.5),.95); mc(im,250,1060,.5,face="shock",crown=True)
        put(im,per("villager",0,"happy"),-100+800*p,1270,.45)
    elif shot=="bobaclose": im=DARK.copy(); mc(im,540,960,1.2,face="shock",crown=True,rot=math.sin(t*22)*1.5); put(im,BOBA,900,560,.3); im=zoom(im,1+.1*p,540,1050)
    else: raise ValueError(shot)
    im.paste(BLACK,(0,0),VIG); return im

def pcm(f,pitch=1):
    pre="" if pitch==1 else f"aresample=24000,asetrate={int(24000*pitch)},aresample=24000,atempo={min(1.25,1/pitch*.97):.3f},"
    raw=subprocess.run(["ffmpeg","-v","error","-i",f,"-af",pre+"loudnorm=I=-16:TP=-1.5","-f","s16le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    return np.frombuffer(raw,"<i2").astype(float)
MARKS=json.load(open("marks.json")) if os.path.exists("marks.json") else {}
for ep,(zn,mn,L) in EPISODES.items():
    if len(sys.argv)>1 and str(ep) not in sys.argv[1:]: continue
    NX=(f"下集：{EPISODES[ep+1][0]}",f"Дараагийн анги: {EPISODES[ep+1][1]}") if ep<7 else ("全剧终","Төгсөв")
    enc=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-crf","27","-pix_fmt","yuv420p","v.mp4"],stdin=subprocess.PIPE)
    audio=[]; n=0; marks=[]; hits=[]
    for i,line in enumerate(L):
        v=pcm(f"voices/ep{ep}/{i+1:02d}.wav",.78 if line[0]=="L" else 1); talk=math.ceil(len(v)/SPF); total=talk+int(line[5]*FPS)
        a=np.zeros(total*SPF); a[:len(v)]=v; audio.append(a); sub=subtitles(line); marks.append((n/FPS,(n+total)/FPS))
        if line[0]=="S": hits.append(n/FPS)
        for k in range(total):
            op=int(k<talk and np.abs(a[k*SPF:(k+1)*SPF]).max()>2500 and (k//3)%2==0)
            im=scene(line[4],n/FPS,k/total,op,line[0],ep); im.alpha_composite(sub)
            if n<80: title(im,min(1,(80-n)/20),"转生成自动售货机",f"Би автомат машин болон төрлөө · {ep}")
            enc.stdin.write(im.convert("RGB").tobytes()); n+=1
    end=Image.blend(im,BLACK,.75)
    for k in range(75):
        im=end.copy(); title(im,min(1,k/10),*NX,850); title(im,min(1,k/10),"学中文","asta-13.github.io/Hsk5ji",1300)
        enc.stdin.write(im.convert("RGB").tobytes()); audio.append(np.zeros(SPF))
    enc.stdin.close(); enc.wait()
    x=np.concatenate(audio); t=np.arange(len(x))/SR
    x=x+sum(np.sin(2*np.pi*f*t) for f in (130.8,164.8,196))*220*(.7+.3*np.sin(2*np.pi*.16*t))
    for at in hits:  # зоосны дуу
        at0=int(max(0,at-.05)*SR); u=np.arange(int(.35*SR))/SR
        s=(np.sin(2*np.pi*1976*u)+np.sin(2*np.pi*2637*u))*1800*np.exp(-u*11); x[at0:at0+len(u)]+=s[:len(x[at0:at0+len(u)])]
    with wave.open("a.wav","wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(x,-32000,32000).astype("<i2").tobytes())
    subprocess.run(["ffmpeg","-v","error","-y","-i","v.mp4","-i","a.wav","-c:v","copy","-c:a","aac","-shortest","-movflags","+faststart",f"vend-{ep}.mp4"],check=True)
    for f in glob.glob(f"c{ep}_*.png"): os.remove(f)
    for k,(a,b) in enumerate(marks):
        subprocess.run(["ffmpeg","-v","error","-y","-ss",str(a+(b-a)*.6),"-i",f"vend-{ep}.mp4","-frames:v","1","-vf","scale=216:-1",f"c{ep}_{k:02d}.png"])
    subprocess.run(f"ffmpeg -v error -y -pattern_type glob -i 'c{ep}_*.png' -vf tile={len(marks)}x1 -frames:v 1 check{ep}.jpg",shell=True)
    print(ep,round(marks[-1][1],1),flush=True); MARKS[str(ep)]=marks
    json.dump(MARKS,open("marks.json","w"))
