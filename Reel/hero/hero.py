import os, sys, math, subprocess, wave, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageFilter, ImageEnhance
_d=os.path.dirname(os.path.abspath(__file__)); _t=os.path.join(_d,"..","town")
_cwd=os.getcwd(); os.chdir(_t); _s=open('town3d.py',encoding='utf8').read(); exec(_s[:_s.index('def scene3d(')]); exec(_s[_s.index('def persp('):_s.index('SUN=np.array')]); os.chdir(_cwd)

def mb(m): return m.T.astype("f4").tobytes()
# ---------- хөдөлгөөний туслахууд ----------
def cl(x): return max(0.0,min(1.0,x))
def sm(x): x=cl(x); return x*x*(3-2*x)
def eo(x): x=cl(x); return 1-(1-x)**3
def back_(x): x=cl(x); c=2.2; return 1+(c+1)*(x-1)**3+c*(x-1)**2
def mix(a,b,u): return np.array(a,float)*(1-u)+np.array(b,float)*u
def rnd(k,s=0): return (math.sin(k*127.1+s*311.7)*43758.5453)%1.0

# ---------- дүр ----------
LOOK.update({"demon":("#2b1038","#170a20","#4b1d6b"),"pj":("#8fd0ff","#5a8fd0","#23212e"),"hero":("#2f7df0","#283656","#23212e"),"fire":("#e8462c","#40242a","#ff9a1f"),"thunder":("#f4c21f","#2c2c3c","#fff27a"),"king":("#8c2fb0","#3a1e52","#dddddd")})
def person(M,kind,t,mood="n",mouth=0,aL=None,aR=None,lL=(0,0),lR=(0,0),lean=0,head=(0,0,0),sweat=False):
    """үе мөчтэй блок дүр. a=(хажуу, урагш, тохой), l=(ташаа, өвдөг)"""
    shirt,pants,hair=LOOK[kind]; br=math.sin(t*2.4)*.03
    aL=aL or (-.06,0,.12); aR=aR or (.06,0,.12)
    for sx,(h,k) in ((-.5,lL),(.5,lR)):
        H_=M@T(sx,2,0)@Rot('x',-h); box(H_,0,-.5,0,.94,1.05,.96,pants,.12)
        Kn=H_@T(0,-1,0)@Rot('x',k); box(Kn,0,-.42,0,.9,.95,.92,pants,.12); box(Kn,0,-.86,.1,1.0,.36,1.18,"#2b2730",.13)
    U=M@T(0,2,0)@Rot('x',lean)
    box(U,0,1+br,0,2.0,2.0,1.05,shirt,.16); box(U,0,.12,0,2.06,.3,1.11,"#2b2730",.08); box(U,0,.12,.56,.34,.3,.06,"#f4c542",.03)
    box(U,0,1.82+br,.5,.8,.22,.12,"#ffffff",.05)
    if kind in("hero","king","demon"):
        cape={"hero":"#d9262f","king":"#b81f3a","demon":"#5b1280"}[kind]; fl=.16+math.sin(t*5)*.07+abs(lL[0])*.5
        C=U@T(0,1.95,-.62)@Rot('x',fl); box(C,0,-.9,0,2.1,1.8,.12,cape,.05)
        C2=C@T(0,-1.75,0)@Rot('x',fl*.9+math.sin(t*6)*.08); box(C2,0,-.75,0,2.25,1.55,.1,cape,.04)
    for sx,(za,xa,el) in ((-1.48,aL),(1.48,aR)):
        A=U@T(sx,1.75+br,0)@Rot('z',za)@Rot('x',-xa)
        box(A,0,-.38,0,.92,1.05,.94,shirt,.16)
        E=A@T(0,-.86,0)@Rot('x',-el); box(E,0,-.34,0,.84,.82,.86,shirt,.14); box(E,0,-.66,0,.92,.2,.94,"#f4c542",.05); box(E,0,-.96,0,.8,.46,.8,SKIN,.18)
    hd=U@T(0,2.04+br,0)@Rot('y',head[1])@Rot('x',head[0])@Rot('z',head[2])@T(0,.75,0)
    box(hd,0,0,0,1.55,1.5,1.45,SKIN,.42)
    blink=(t+rnd(len(kind))*3)%3.1<.11 and mood in("n","shock")
    add(QUAD,hd@T(0,-.04,.736)@S(1.32,1.32,1),SKIN,1,face("sleep" if blink else mood,mouth))
    for sx in (-.82,.82): box(hd,sx*.98,-.08,0,.16,.42,.34,SKIN,.08)
    if kind=="demon":
        for sx in (-1,1): add(CONE,hd@T(sx*.6,.55,0)@Rot("z",-sx*.6)@S(.34,1.35,.34),"#ff3b3b")
    if mood=="angry":
        for sx in (-.32,.32): box(hd,sx,.34,.76,.52,.12,.06,"#2a0d12",.02)
    if kind=="king":
        box(hd,0,-.72,.55,1.35,.75,.55,"#e8e8e8",.25); box(hd,0,-1.15,.6,.8,.5,.4,"#e8e8e8",.2); box(hd,0,-.36,.76,.95,.2,.16,"#e8e8e8",.08)
        box(hd,0,.86,0,1.7,.35,1.6,"#f4c542",.08)
        for k in range(6):
            an=k*math.pi/3; add(CONE,hd@T(math.cos(an)*.65,1.0,math.sin(an)*.62)@S(.24,.6,.24),"#f4c542")
        box(hd,0,.88,.8,.32,.28,.14,"#e8204c",.07)
    else:
        box(hd,0,.68,-.06,1.72,.46,1.65,hair,.22); box(hd,0,.12,-.66,1.7,1.2,.42,hair,.18)
        sp=((-.55,.86,.45,.5),(.05,.98,.4,-.15),(.58,.84,.42,-.6),(-.2,.95,-.2,.25),(.4,.95,-.35,-.3))
        for x,y,z_,a in sp: add(CONE,hd@T(x,y-.15,z_)@Rot('z',a)@S(.42,.68,.42),hair)
        if kind=="hero": box(hd,0,.46,.02,1.62,.2,1.54,"#ffffff",.05); box(hd,0,.46,.8,.34,.3,.08,"#e8204c",.04)
    if sweat:
        for k in range(3):
            u=(t*1.6+k/3)%1; box(hd,(-.95,.98,-.8)[k],.5-u*1.3,.5,.17,.3,.17,"#7fd4ff",.08)

def eye_tex(kind):
    im=Image.new('RGBA',(200,200)); d=ImageDraw.Draw(im); K=(40,10,10,255)
    if kind=="angry": d.ellipse((20,50,180,175),fill=(255,226,60),outline=K,width=12); d.ellipse((86,60,114,165),fill=K); d.polygon([(0,10),(200,75),(200,30),(0,-10)],fill=K)
    elif kind=="wide": d.ellipse((15,15,185,185),fill=(255,255,255),outline=K,width=12); d.ellipse((82,82,118,118),fill=K)
    else: d.ellipse((15,15,185,185),fill=(255,226,120),outline=K,width=12); d.ellipse((55,55,150,150),fill=K); d.ellipse((75,68,112,100),fill=(255,255,255)); d.ellipse((115,115,135,135),fill=(255,255,255))
    return tex(im)
EY={k:eye_tex(k) for k in("angry","wide","sad")}
RED,DRED,BELLY,HORN="#d83a34","#9c2226","#ffd166","#fff1cf"
def dragon(M,t,jaw=0,mood="angry",flap=1.0,droop=0,tears=False):
    w=math.sin(t*4.2)*.42*flap+.18
    for sx in (-1,1):
        box(M,sx*1.9,1.1,.5,1.5,2.2,1.7,DRED,.3); box(M,sx*1.9,.25,1.3,1.7,.55,2.2,RED,.22)
        for k in (-.5,0,.5): add(CONE,M@T(sx*1.9+k,.2,2.35)@Rot('x',math.pi/2)@S(.2,.6,.2),HORN)
    box(M,0,3.4,-.4,4.4,4.0,3.6,RED,1.1); box(M,0,3.1,1.35,2.8,3.2,.5,BELLY,.22)
    for k in range(4): box(M,0,1.9+k*.75,1.63,2.6,.1,.08,"#d9972b",.03)
    for sx in (-1,1):
        W1=M@T(sx*1.9,4.6,-1.6)@Rot('z',sx*(w+.35*(1-droop)-droop*.6))@Rot('y',sx*.3)
        box(W1,sx*2.0,0,0,4.0,.45,.45,DRED,.18); box(W1,sx*2.0,-1.35,-.06,3.8,2.5,.14,"#f0703c",.06)
        W2=W1@T(sx*4.0,0,0)@Rot('z',sx*(w*.8-.55-droop*.5)); box(W2,sx*1.7,0,0,3.4,.36,.36,DRED,.15); box(W2,sx*1.5,-1.0,-.08,3.0,1.8,.12,"#f0703c",.05)
        add(CONE,W2@T(sx*3.4,0,0)@S(.25,.9,.25),HORN)
    P=M@T(0,1.6,-2.0)
    for k in range(6):
        P=P@Rot('y',math.sin(t*2.2-k*.7)*.22)@T(0,-.16,-1.0); s=2.0-k*.28; box(P,0,0,0,s,s*.8,1.35,RED,min(.4,s*.3)); add(CONE,P@T(0,s*.35,0)@S(.22,.55,.22),BELLY)
    N=M@T(0,4.8,.4)
    for k in range(3):
        N=N@Rot('x',.12+droop*.3+math.sin(t*2+k)*.02)@T(0,.8,.18); box(N,0,0,0,2.1-k*.18,1.35,1.9-k*.15,RED,.55); box(N,0,0,.9-k*.07,1.3,1.1,.3,BELLY,.14)
    Hd=N@Rot('x',-.36+droop*-.1)@T(0,1.35,.35)
    box(Hd,0,.25,0,3.1,2.0,2.5,RED,.6); box(Hd,0,-.02,1.85,2.3,1.15,1.7,RED,.38)
    for sx in (-1,1):
        box(Hd,sx*.6,.52,2.72,.34,.24,.16,"#3a0d10",.08)
        add(CONE,Hd@T(sx*1.0,1.0,-.5)@Rot('z',-sx*.35)@Rot('x',-.55)@S(.45,2.0,.45),HORN)
        add(CONE,Hd@T(sx*1.55,.1,-.7)@Rot('z',-sx*1.35)@S(.4,1.2,.4),BELLY)
        add(QUAD,Hd@T(sx*.78,.62,1.3)@S(1.0*sx if mood=="angry" else 1.0,1.0,1),RED,1,EY[mood])
    for k in range(5): add(CONE,Hd@T(-.85+k*.42,-.58,2.55)@Rot('x',math.pi)@S(.17,.45,.17),"#ffffff")
    J=Hd@T(0,-.75,.4)@Rot('x',jaw); box(J,0,-.3,1.25,2.1,.55,2.5,DRED,.24); box(J,0,-.02,1.2,1.6,.08,2.0,"#5a0f18",.03)
    box(J,0,.04,1.0,.8,.1,1.4,"#ff7a8a",.05)
    for k in range(4): add(CONE,J@T(-.65+k*.43,-.05,2.35)@S(.16,.4,.16),"#ffffff")
    if tears:
        for sx in (-1,1):
            for k in range(14):
                u=(t*1.5+k/14+(sx+1)*.03)%1; box(Hd,sx*(1.0+u*1.7),.4+u*1.2-u*u*7.5,1.5+u*.8,.3+u*.2,.42+u*.2,.3,"#62c8ff",.15)
    return Hd

# ---------- орчин ----------
def cloud(x,y,z_,s,col="#ffffff"):
    for dx,dy,w in ((0,0,4),(2.2,-.3,3),(-2.2,-.4,2.6),(.6,.9,2.4)): box(I,x+dx*s,y+dy*s,z_,w*s,1.6*s,2*s,col,.7*s)
def field(t,sky="day"):
    g={"day":"#63bd55","red":"#7a4436"}.get(sky,"#63bd55")
    box(I,0,-1,-20,160,2,160,g,.01,3)
    for x,z_,h in ((-30,-45,18),(-8,-55,24),(20,-48,20),(40,-52,15)):
        add(CONE,T(x,-.5,z_)@Rot('y',.78)@S(14,h,14),"#5f7fb0" if sky=="day" else "#4a2a35")
    for k in range(40):
        x=rnd(k,1)*40-20; z_=rnd(k,2)*30-22
        if abs(x)>3 or z_<-6: box(I,x,.2,z_,.16,.5,.16,"#2f8f35" if sky=="day" else "#4a2418",.05)
    for k in range(7):
        box(I,rnd(k,3)*30-15,.25,rnd(k,4)*20-16,.9+rnd(k,5),.6,.9,"#9aa0ab" if sky=="day" else "#5a3a3a",.25)
    if sky=="day":
        for k in range(5): cloud(-24+k*12+math.sin(t*.2+k)*1.5,17+rnd(k)*6,-34,.9)
def throne(t):
    box(I,0,-1,-10,80,2,80,"#8a8fa0",.01,3); box(I,0,12,-9,40,26,1,"#6d6488",.1)
    box(I,0,.04,2,5,.08,22,"#c0243a",.02)
    for x in (-7,7):
        for z_ in (-6,1):
            add(cylA,T(x,0,z_)@S(1,1,1),"#d8d2c4"); box(I,x,10.2,z_,2.4,.7,2.4,"#f4c542",.15)
            box(I,x*.86,6,z_+.2,.5,1.2,.5,"#6a4030",.1); f=1+math.sin(t*13+x+z_)*.18; add(CONE,T(x*.86,6.6,z_+.2)@S(.45,1.3*f,.45),"#ffb02e"); add(CONE,T(x*.86,6.6,z_+.35)@S(.24,.8*f,.24),"#fff07a")
    for x in (-3.6,0,3.6): box(I,x,9,-8.4,2.0,6,.15,"#c0243a",.05); box(I,x,9,-8.25,.8,.8,.1,"#f4c542",.2)
    box(I,0,.5,-4,6,1,4,"#b7b0c8",.15); box(I,0,3.4,-5.4,3.6,5.2,.8,"#f4c542",.3); box(I,0,4,-4.95,2.6,3.4,.15,"#c0243a",.1)
cylA=cyl(.9,.75,10)
def dust(M,u,n=16,col="#e8dcc0",spread=5.0,seed=0):
    if not 0<u<1: return
    for k in range(n):
        an=rnd(k,seed)*6.283; r=eo(u)*spread*(.5+rnd(k,seed+1)*.6); s=(.55+rnd(k,seed+2)*.6)*(1-u)
        box(M,math.cos(an)*r,.3+u*2*rnd(k,seed+3),math.sin(an)*r*.6,s,s,s,col,s*.45)
GLOW=tex(Image.new('RGBA',(4,4),(255,250,170,255)))
def bolt(x,y0,z_,seed):
    y=y0; px=x
    for k in range(9):
        nx=x+(rnd(k,seed)-.5)*2.6; ny=y-1.5
        an=math.atan2(nx-px,y-ny); L_=math.hypot(nx-px,y-ny)
        add(rbox(.34,L_+.2,.34,.1),T((px+nx)/2,(y+ny)/2,z_)@Rot('z',an),"#fff9a8",2,GLOW); px,y=nx,ny
def fire(M,t,n=46,length=9,seed=3):
    for k in range(n):
        u=(t*2.2+k/n)%1; a=rnd(k,seed)*6.283; r=u*1.5*rnd(k,seed+1); s=.35+u*1.0*(1-u*.4)
        add(rbox(.8,.8,.8,.3),M@T(math.cos(a)*r,math.sin(a)*r,u*length)@Rot('z',a+t*4)@S(s,s,s),("#fff4a0","#ffc22e","#ff7a1f","#e8341c")[min(3,int(u*4.3))])

# ---------- зураг авалт ----------
def shot_(i,u,d,t,mouth):
    """i=мөр, u=мөрийн эхнээс секунд, d=мөрийн урт. буцаах: eye,target,fov,roll,sky,shake,fx"""
    fx={}; DRAW.clear(); sky=("#2f8fff","#cfeaff"); roll=0; fov=38; shake=0
    if i==0:
        field(t)
        c1=u<1.9
        for k,(kind,x) in enumerate((("thunder",-4),("hero",0),("fire",4))):
            a=back_((u-1.9-k*.28)*3.2)
            pose={"thunder":dict(aR=(2.7*a,0,.1)),"fire":dict(aL=(-.5*a,1.6*a,1.4*a),aR=(1.2*a,0,1.6*a)),"hero":dict(aL=(-.5*a,0,1.7*a),aR=(.5*a,0,1.7*a))}[kind]
            person(T(x,0,0 if k==1 else -1)@Rot('y',-x*.06),kind,t+k,"happy",0,**(pose if a>0 else {}))
            if u>1.9+k*.28: dust(T(x,0,0),(u-1.9-k*.28)*1.8,10,"#f4ecd0",3,k)
        if c1: s=eo(u/1.9); e=mix((16,22,30),(7,3.0,21),s); a_=mix((0,9,-10),(0,4.2,0),s); fov=46-6*s
        else: s=sm((u-1.9)/(d-1.9)); e=mix((-11,2.2,20),(8,3.2,22),s); a_=(0,3.9,0); fov=40; roll=.05*(1-2*s)
    elif i==1:
        field(t)
        if u<1.5:
            p_=eo(u/.22); person(T(-2.2,0,0)@Rot('y',1.15),"fire",t,"shock",1,aR=(.1,1.6,.05),aL=(-.6,-.5,1.8),lL=(.6,.3),lR=(-.5,.2),lean=.18)
            fire(T(-.2,3.9,.6)@Rot('y',1.25),t,48,8.5*eo(u*2.2))
            e=mix((13,9,24),(3,4.6,21),p_); a_=(1.0,3.8,0); roll=-.14+.1*p_; shake=.22*math.exp(-u*1.5); fx["speed"]=max(0,.5-u)*2
            fx["word"]=("喷火！",(255,150,30),u-.15,430)
        else:
            v=u-1.5
            person(T(0,0,0),"thunder",t,"shock" if v<.2 else "happy",1,aR=(2.9,0,.0),aL=(-.7,.3,.9),lL=(.0,0),head=(-.25,0,0))
            if int(v*18)%3!=2: bolt(.4+(int(v*9)%3-1)*.3,19,-.4,int(v*9))
            if v>.3: bolt(-5.5,17,-6,int(v*7)+9); bolt(5.5,17,-6,int(v*8)+21)
            dust(I,v*1.6,22,"#fff27a",6,7)
            e=mix((-1.5,1.2,14),(1,2.0,23),eo(v/.5)); a_=(0,6.0,0); fov=46; shake=.5*math.exp(-v*2.4); roll=.1*math.exp(-v*4); sky=("#1a2358","#6a74b8")
            fx["flash"]=max(0,1-v*7); fx["word"]=("打雷！",(255,232,40),v-.12,400)
    elif i==2:
        sky=("#1a1c3a","#4a4a78"); box(I,0,-1,-10,80,2,80,"#4a4c66",.01,3)
        b=back_((u-2.15)*3.4) if u>2.15 else 0
        person(I,"hero",t,"happy" if u<1.7 else ("sleep" if u>2.15 else "n"),mouth if u<2.15 else 0,
               aL=(-.06,0,.12),aR=(.06+.25*sm((u-.4)*2)*(1-b),1.5*sm((u-.4)*2)*(1-b),2.1*sm((u-.4)*2)*(1-b)),lean=1.45*b,head=(-.3*b,0,0))
        if u<2.15: s=sm(u/2.15); e=mix((-9,2.0,20),(0,4.2,13),s); a_=mix((0,4.4,0),(0,4.8,0),s); fov=34
        else: v=u-2.15; e=mix((10,5,16),(8.5,4.6,19),eo(v)); a_=(0,3.2,1.0); fov=40; shake=.3*math.exp(-v*6); fx["speed"]=max(0,1-v*2.5); fx["word"]=("道歉。",(255,255,255),v-.1,420); sky=("#ffcf5a","#fff0c0"); dust(I,v*1.7,14,"#ffffff",4,2)
    elif i==3:
        throne(t)
        hit=eo((u-.12)/.12)
        person(T(0,1,-3),"king",t,"shock",mouth,aL=(-.3,.4,.3),aR=(.2,2.2-1.6*hit,.3),lean=.12*hit)
        box(I,2.0,3.4-0*hit,-1.6,.26,5.2,.26,"#f4c542",.08); box(I,2.0,6.2,-1.6,.8,.8,.8,"#e8204c",.35)
        dust(T(2,1,-1.6),(u-.22)*2,14,"#f4e8c0",3,5)
        if u<1.55: e=mix((-9,2.4,19),(-4,3.6,17),eo(u/1.55)); a_=(0,5.2,-3); fov=40; shake=.45*math.exp(-max(0,u-.2)*5) if u>.2 else 0; roll=-.06
        else:
            v=u-1.55; e=mix((1.2,6.2,9.5),(.4,6.2,7),back_(v*4)); a_=(0,5.6,-3); fov=38; roll=.12; shake=.14; fx["speed"]=.8; fx["word"]=("快去！",(255,70,50),v-.1,400)
        fx["tint"]=((255,40,30),.10+.08*math.sin(t*9))
    elif i==4:
        throne(t)
        sh=math.sin(t*38)*.05
        wave_=math.sin(t*17)*.5
        person(T(sh,0,3),"hero",t,"shock",mouth,aL=(-1.2+wave_*.3,1.2,1.5),aR=(1.2+wave_*.3,1.2,1.5),lean=-.14,head=(0,math.sin(t*14)*.28,0),lL=(.12,.25),lR=(.12,.25),sweat=True)
        s=eo(u/d); e=mix((3,4.4,19),(.5,4.8,14.5),s); a_=(0,4.1,3); roll=.13-.03*s; shake=.05; fov=38; fx["word"]=("我不行！",(140,220,255),u-.55,380)
    elif i==5:
        K_=1.0
        if u<1.5:
            throne(t)
            wind=sm((u-.25)/.45); kick=eo((u-.85)/.1); fly=max(0,u-.92)
            person(T(-2.3,0,3)@Rot('y',1.45),"king",t,"happy",0,lR=(-.8*wind*(1-kick)+1.75*kick,1.4*wind*(1-kick)),lean=-.3*kick,aL=(-.9,0,.3),aR=(.9,0,.3))
            H_=T(.8+fly*17,fly*13,3)@T(0,3,0)@Rot('z',-fly*13)@T(0,-3,0)
            person(H_@Rot('y',-.25),"hero",t,"shock",1 if fly>0 else 0,aL=(-2.2 if fly>0 else -.1,0,.3),aR=(2.2 if fly>0 else .1,0,.3),lL=(1.0 if fly>0 else 0,.8),lR=(.3,1.2 if fly>0 else 0),sweat=fly==0)
            if u>.92: dust(T(.3,3,3),(u-.92)*2.2,22,"#ffffff",5,8)
            e=mix((2,3.8,24),(0,3.4,20),sm(u/.9)); a_=(mix((0,3.6,3),(3.5,6,3),sm(fly*2.4))); fov=40
            if u>.92: shake=.7*math.exp(-(u-.92)*5); fx["word"]=("啪！",(255,220,40),u-.93,430); fx["speed"]=max(0,1-(u-.92)*1.6); fx["impact"]=.92<u<.99
        else:
            v=u-1.5; field(t)
            fall=cl(v/.75); land=v>.75
            if not land:
                H_=T(-11+11*fall,15*(1-fall*fall),0)@T(0,3,0)@Rot('z',-v*14)@T(0,-3,0)
                person(H_,"hero",t,"shock",1,aL=(-2.4,0,.4),aR=(2.4,0,.4),lL=(.9,.7),lR=(-.4,1.1))
            else:
                person(T(0,.55,-2)@Rot('x',1.57),"hero",t,"sleep",0,aL=(-2.6,0,.2),aR=(2.6,0,.2),lL=(0,.2),lR=(.1,.6)); dust(I,(v-.75)*1.3,30,"#d8c89a",7,11)
            e=(9,6,22) if not land else mix((8,8,19),(3,9,15),eo(v-.75)); a_=(-2,6,0) if not land else (0,1,0); shake=.8*math.exp(-(v-.75)*5) if land else 0; fov=42
            if not land: fx["speed"]=.7
    elif i==6:
        sky=("#3a0c14","#ff6a3a"); field(t,"red")
        rise=eo(u/1.7)
        dragon(T(0,-9+9*rise,-9),t,jaw=.55*sm((u-1.6)*4)*(.85+.15*math.sin(t*30)),mood="angry",flap=1.0)
        person(T(0,0,5)@Rot('y',math.pi),"hero",t,"shock",0,aL=(-.35,0,.2),aR=(.35,0,.2),lL=(.05,.15),lR=(.05,.15))
        for k in range(30):
            v_=(t*.45+rnd(k))%1; box(I,rnd(k,1)*24-12,v_*14,rnd(k,2)*16-11,.14,.14,.14,"#ffb02e",.05)
        dust(T(0,0,-6),u*.8,26,"#8a5a48",11,13)
        if u<2.1:
            s=sm(u/2.1); e=mix((2,6.5,22),(5,1.2,21),s); a_=mix((0,3.5,0),(0,9,-8),s); fov=48; shake=.35*(1-rise)+.1
        else:
            v=u-2.1; e=mix((-3,6,14),(-1.5,7.5,11),eo(v)); a_=(0,10,-6); fov=50; shake=.45; roll=-.1; fx["word"]=("受死吧！",(255,80,30),v-.05,360); fx["speed"]=.6
    elif i==7:
        sky=("#3a0c14","#ff6a3a"); field(t,"red")
        if u<.45:
            person(I,"hero",t,"shock",mouth,aL=(-.3,0,.2),aR=(.3,0,.2),sweat=True)
            e=mix((0,5,13),(0,5,6.5),eo(u/.45)); a_=(0,4.9,0); fov=36; shake=.1; fx["speed"]=1.0
        else:
            v=u-.45; b=eo(v/.14)
            person(I,"hero",t,"sleep",mouth,aL=(-.15,2.9*b,.1),aR=(.15,2.9*b,.1),lean=1.5*b,lL=(0,0),head=(-.2*b,0,0))
            dust(I,(v-.08)*1.2,36,"#fff1d0",9,17)
            r=eo((v-.08)*1.6)*11
            if .08<v<.75:
                for k in range(36): an=k*math.pi/18; box(I,math.cos(an)*r,.3,math.sin(an)*r,.9,.45*(1-v),.9,"#ffffff",.18)
            e=mix((9,3.4,15),(11,6,19),eo(v/1.4)); a_=(0,3.0,.8); fov=44; shake=.9*math.exp(-v*3.2); roll=.09*math.exp(-v*2)
            fx["impact"]=.02<v<.1; fx["word"]=("对不起！！！",(255,230,40),v-.05,390); fx["speed"]=max(0,.9-v)
    elif i==8:
        sky=("#59407a","#f0a888"); field(t,"red")
        dragon(T(0,0,-6),t*.15,jaw=.45*(1-sm((u-.8)*3)),mood="wide",flap=.1)
        e=mix((3,8,20),(0,10.4,11),sm(u/d)); a_=(0,10.2,-3); fov=40
        if u>.9: fx["word"]=("……？",(255,255,255),u-.9,330)
    elif i==9:
        sky=("#41508a","#a8c0e8"); field(t)
        droop=sm(u/1.0)
        dragon(T(0,0,-6),t*.7,jaw=.1+.3*mouth,mood="sad",flap=.12,droop=droop,tears=u>1.2)
        person(T(3.6,0,4)@Rot('y',math.pi+.5),"hero",t,"shock",0,head=(-.3,0,0))
        s=sm(u/d); e=mix((-10,9,20),(7,7,21),s); a_=(0,7.2,-4); fov=44
        fx["tint"]=((60,110,255),.10*droop)
        if u>2.6: fx["word"]=("呜呜呜…",(150,215,255),u-2.6,330)
    else:
        sky=("#3f9cff","#d8f0ff"); lvl=.4+7.4*sm(u/4.2)
        box(I,0,-1,-20,160,2,160,"#63bd55",.01,3)
        for x,z_,h,col,roof in ((-9,-8,8,"#f2a365","#b3453a"),(-3,-14,11,"#63c2bd","#2f6f6a"),(8,-9,7,"#f4cf5d","#a5702a"),(13,-16,10,"#b99ae0","#5e4590"),(-15,-17,9,"#8fd07a","#3f7a3a")): house(x,z_,5,h,col,roof)
        dragon(T(2.5,0,-15),t,jaw=.4+math.sin(t*9)*.15,mood="sad",flap=.3,droop=.3,tears=True)
        box(I,0,lvl/2-.3,-6,90,lvl,44,"#2f96e8",.05)
        for k in range(46): box(I,rnd(k,1)*36-18,lvl-.25+math.sin(t*3+k)*.16,rnd(k,2)*30-18,1.2+rnd(k,3),.14,.5,"#bfe8ff",.06)
        bob=math.sin(t*2.3)*.18
        Rf=T(-1.2,lvl+bob,5)@Rot('z',math.sin(t*1.7)*.07); box(Rf,0,0,0,4.6,.55,3.2,"#a8713f",.15)
        for x in (-1.5,0,1.5): box(Rf,x,.29,0,.08,.05,3.1,"#6a4020",.02)
        person(Rf@T(0,.28,0)@Rot('y',-.2),"hero",t,"sleep",0,aL=(-.1,0,.2),aR=(.1,0,.2),head=(.25,0,math.sin(t*2)*.08),sweat=True)
        s=sm(u/d); e=mix((-3,lvl+3,19),(8,lvl+13,33),s); a_=mix((-1,lvl+3.2,4),(0,lvl+2,-6),s); fov=44
    e=np.array(e,float); a_=np.array(a_,float)
    if shake:
        o=np.array([math.sin(t*71)+math.sin(t*43),math.sin(t*59+2)+math.sin(t*89),0])*.5*shake; e=e+o; a_=a_+o*.6
    return e,a_,math.radians(fov),roll,sky,fx

SUN=np.array([.45,.78,.5]); SUN/=np.linalg.norm(SUN)
def render3d(e,a_,fov,roll,sky,night=False):
    c=np.array([a_[0],2.0,min(2,a_[2])-3]); LVP=ortho(22,1,110)@look(c+SUN*50,c)
    sfbo.use(); sfbo.clear(depth=1.0); depth['LVP'].write(mb(LVP))
    for m,M,col,mode,tx in DRAW:
        if m is not QUAD and mode!=2: depth['M'].write(mb(M)); m[1].render()
    msaa.use(); msaa.clear(0,0,0,1,depth=1.0)
    ctx.disable(moderngl.DEPTH_TEST); skyp['top'].value=rgb(sky[0]); skyp['bot'].value=rgb(sky[1]); skyv.render(); ctx.enable(moderngl.DEPTH_TEST)
    prog['VP'].write(mb(persp(fov,W/H)@Rot('z',roll)@look(e,a_))); prog['LVP'].write(mb(LVP)); prog['eye'].value=tuple(e); prog['sun'].value=tuple(SUN)
    dim=sum(rgb(sky[0]))<1.0
    prog['sunc'].value=(.74,.62,.62) if dim else (.82,.75,.63); prog['skyc'].value=(.46,.44,.62) if dim else (.55,.62,.75); prog['fogc'].value=rgb(sky[1])
    sdepth.use(1); prog['sh'].value=1; prog['tex'].value=0
    for m,M,col,mode,tx in DRAW:
        if tx: tx.use(0)
        if mode: 
            if mode!=3: ctx.enable(moderngl.BLEND)
        else: ctx.disable(moderngl.BLEND)
        prog['M'].write(mb(M)); prog['col'].value=col; prog['mode'].value=mode; m[0].render()
    ctx.copy_framebuffer(out,msaa)
    return Image.frombytes('RGB',(W,H),out.read(components=3)).transpose(Image.FLIP_TOP_BOTTOM)

# ---------- эффект ----------
_w={}
def word(text,col):
    if text not in _w:
        sz=min(230,int(960/max(1,len(text))*1.05)); im=Image.new("RGBA",(1180,380)); d=ImageDraw.Draw(im)
        d.text((600,200),text,font=F(CJK,sz),fill=(20,10,25),anchor="mm",stroke_width=20,stroke_fill=(20,10,25))
        d.text((590,186),text,font=F(CJK,sz),fill=col,anchor="mm",stroke_width=10,stroke_fill=(20,10,25)); _w[text]=im
    return _w[text]
def speedlines(im,a,n):
    ov=Image.new("RGBA",(W,H)); d=ImageDraw.Draw(ov)
    for k in range(70):
        an=rnd(k,n//2)*6.283; r0=620+rnd(k,n//2+1)*260; wdt=.006+rnd(k,5)*.012
        P=lambda r,x: (540+math.cos(x)*r,900+math.sin(x)*r*1.35)
        d.polygon([P(r0,an),P(1500,an-wdt),P(1500,an+wdt)],fill=(255,255,255,int(190*cl(a))))
    im.paste(ov,(0,0),ov)
VG=Image.merge("RGB",[VIG.point(lambda v:int(255-v*.75))]*3)
def post(im,fx,t,n):
    small=im.resize((270,480),Image.BILINEAR)
    glow=small.point(lambda v:max(0,v-190)*2).filter(ImageFilter.GaussianBlur(7)).resize((W,H),Image.BILINEAR)
    im=ImageChops.screen(im,glow)
    im=ImageEnhance.Color(im).enhance(1.12)
    if fx.get("tint"): col,a=fx["tint"]; im=Image.blend(im,Image.new("RGB",(W,H),col),cl(a))
    if fx.get("impact"): im=ImageChops.invert(im.convert("L").point(lambda v:255 if v>135 else 0)).convert("RGB")
    im=ImageChops.multiply(im,VG)
    if fx.get("speed"): speedlines(im,fx["speed"],n)
    if fx.get("word"):
        text,col,v,y=fx["word"]
        if v>0:
            s=.4+.6*back_(v*6); w=word(text,col); w=w.resize((int(w.width*s),int(w.height*s)),Image.BILINEAR)
            if v<.45: w=w.rotate(math.sin(v*40)*5*(1-v/.45),resample=Image.BILINEAR)
            im.paste(w,(int(540-w.width/2),int(y-w.height/2)),w)
    if fx.get("flash"): im=Image.blend(im,Image.new("RGB",(W,H),(255,255,255)),cl(fx["flash"]))
    return im

L=[
("N","在这个世界，每个勇者都有一种超能力。","Zài zhège shìjiè, měi ge yǒngzhě dōu yǒu yì zhǒng chāonénglì.","Энэ ертөнцөд баатар бүр нэг ид шидтэй.",.25),
("N","有人会喷火！有人会打雷！","Yǒu rén huì pēn huǒ! Yǒu rén huì dǎ léi!","Нэг нь гал цацна! Нөгөө нь аянга буулгана!",.35),
("N","而我的超能力是……道歉。","Ér wǒ de chāonénglì shì… dàoqiàn.","Харин миний ид шид бол... уучлалт гуйх.",.8),
("K","勇者！恶龙来了！快去！","Yǒngzhě! Èlóng lái le! Kuài qù!","Баатар аа! Муу луу ирлээ! Хурдал!",.3),
("H","我？我不行啊！","Wǒ? Wǒ bù xíng a!","Би юу? Би чадахгүй ээ!",.5),
("N","国王一脚就把我踢了出去。","Guówáng yì jiǎo jiù bǎ wǒ tīle chūqù.","Хаан ганц өшиглөөд л намайг гаргаж орхив.",.7),
("D","渺小的人类！准备受死吧！","Miǎoxiǎo de rénlèi! Zhǔnbèi shòusǐ ba!","Өчүүхэн хүн минь! Үхэхэд бэлтгэ!",.4),
("H","对不起！！！","Duìbuqǐ!!!","УУЧЛААРАЙ!!!",1.1),
("N","恶龙，愣住了。","Èlóng, lèngzhù le.","Луу гөлийн зогтуслаа.",.6),
("D","其实……是我对不起你们。呜呜呜。","Qíshí… shì wǒ duìbuqǐ nǐmen. Wūwūwū.","Үнэндээ... би л та нараас уучлалт гуйх ёстой. Уухайн...",.4),
("N","那天，恶龙哭了三个小时。整个王国都淹了。","Nà tiān, èlóng kūle sān ge xiǎoshí. Zhěnggè wángguó dōu yān le.","Тэр өдөр луу гурван цаг уйлав. Хаант улс тэр чигтээ усанд автлаа.",1.0),
]
NM={"N":("",(255,255,255)),"H":("勇者 阿乐",(255,226,60)),"K":("国王",(225,160,255)),"D":("恶龙",(255,110,80))}
def cap(line):
    who,zh,py,mn=line[:4]; ov=Image.new("RGBA",(W,H)); d=ImageDraw.Draw(ov); rows=[]
    name,zc=NM[who]
    if name: rows.append((F(CJK,40),name,zc,52,6))
    for font,text,c,sep,gap,sw in ((F(CJK,76),zh,zc,"",94,11),(F(LAT,36),py,(232,232,245)," ",48,6),(F("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",46),mn,(255,255,255)," ",60,8)):
        rows+=[(font,l,c,gap,sw) for l in wrap(d,text,font,940,sep)]
    y=1545-sum(r[3] for r in rows)/2
    for font,l,c,gap,sw in rows: d.text((540,y+gap/2),l,font=font,fill=c,anchor="mm",stroke_width=sw,stroke_fill=(20,14,24)); y+=gap
    return ov

EP=int(os.environ.get("EP","1")); VD="" if EP==1 else f"ep{EP}/"
ZT="最弱的勇者"; TITLE="Хамгийн сул баатар · 1"; END=("下集：龙住进我家","Дараагийн анги: луу манайд нүүж ирэв","未完待续","Үргэлжлэл бий")
SFX=[("w",0,0),("w",0,1.75),("w",1,0),("w",3,1.45),("w",4,0),("w",5,.7),("w",5,1.5),("w",7,0),("b",1,1.5,1.2,70),("b",3,.22,.9,90),("b",5,.92,.7,140),("b",5,2.25,.9,90),("b",6,.1,1.6,45),("b",6,1.6,1.4,60),("b",7,.53,1.2,80),("d",2,2.2,1),("d",8,.9,.6)]
A_=[523,659,784,1046,784,659,587,740]; B_=[440,523,440,659,415,494,415,622]; C_=[220,233,220,262,220,233,294,277]; D_=[440,523,659,523,392,494,587,494]; E_=[523,659,784,659,698,880,784,587]
MUS=[((0,0),(2,0),132,A_,800),((2,0),(2,2.1),70,[330,311],500),((3,0),(6,0),160,B_,750),((6,0),(7,0),150,C_,1100),((9,0),(10,0),72,D_,650),((10,0),None,120,E_,800)]
if EP>1: exec(open(f"ep{EP}.py",encoding="utf8").read())
def voices():
    res=[]; start=0
    for i,l in enumerate(L):
        v=pcm(f"voices/{VD}{i+1:02d}.wav"); talk=math.ceil(len(v)/SPF); total=talk+int(l[4]*FPS)
        res.append((v,talk,total,start)); start+=total
    return res,start
V,TOTAL=voices()
def frame(i,k,sub):
    v,talk,total,start=V[i]; n=start+k; t=n/FPS; u=k/FPS
    a=v[k*SPF:(k+1)*SPF]; op=int(k<talk and len(a)>0 and np.abs(a).max()>2500 and (k//3)%2==0)
    e,a_,fov,roll,sky,fx=shot_(i,u,total/FPS,t,op)
    im=post(render3d(e,a_,fov,roll,sky),fx,t,n)
    cs=back_(u*7) if u<.15 else 1
    s=sub
    if u<.15: z=.85+.15*cs; s=sub.resize((int(W*z),int(H*z)),Image.BILINEAR); im.paste(s,(int(540-540*z),int(1545-1545*z)),s)
    else: im.paste(s,(0,0),s)
    if n<75:
        ov=im.convert("RGBA"); title(ov,min(1,(75-n)/15),ZT,TITLE,150); im=ov.convert("RGB")
    return im
def enc_open(path):
    return subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-crf","23","-preset","veryfast","-pix_fmt","yuv420p",path],stdin=subprocess.PIPE)
def render_line(i):
    sub=cap(L[i]); enc=enc_open(f"tmp{EP}_{i:02d}.mp4")
    for k in range(V[i][2]): last=frame(i,k,sub); enc.stdin.write(last.tobytes())
    enc.stdin.close(); assert enc.wait()==0; os.replace(f"tmp{EP}_{i:02d}.mp4",f"seg{EP}_{i:02d}.mp4")
    if i==len(L)-1:
        enc=enc_open(f"tmp{EP}_end.mp4"); end=Image.blend(last,Image.new("RGB",(W,H)),.7).convert("RGBA")
        for k in range(75):
            im=end.copy(); a_=min(1,k/10); title(im,a_,END[0],END[1],800); title(im,a_,END[2],END[3],1250)
            enc.stdin.write(im.convert("RGB").tobytes())
        enc.stdin.close(); assert enc.wait()==0; os.replace(f"tmp{EP}_end.mp4",f"seg{EP}_end.mp4")
    print("done",i,flush=True)

def mixdown():
    n=(TOTAL+75)*SPF; x=np.zeros(n); t=np.arange(n)/SR; rng=np.random.default_rng(3)
    for v,talk,total,start in V: x[start*SPF:start*SPF+len(v)]+=v[:n-start*SPF]
    def put_(at,s):
        a0=int(at*SR); s=s[:max(0,n-a0)]; x[a0:a0+len(s)]+=s
    at=lambda i,u: V[i][3]/FPS+u
    def whoosh(d=.35):
        m=int(d*SR); e=np.sin(np.linspace(0,math.pi,m))**2; no=rng.standard_normal(m); no=np.convolve(no,np.ones(12)/12,'same'); return no*e*9000
    def boom(d=.9,f0=90):
        u=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*(f0*u-30*u*u))*9000+rng.standard_normal(len(u))*2500*np.exp(-u*9))*np.exp(-u*4.5)
    def ding(): u=np.arange(int(.6*SR))/SR; return (np.sin(2*np.pi*1046*u)+np.sin(2*np.pi*1568*u))*2200*np.exp(-u*7)
    for q in SFX:
        if q[0]=="w": put_(at(q[1],q[2]),whoosh())
        elif q[0]=="b": put_(at(q[1],q[2]),boom(q[3],q[4]))
        else: put_(at(q[1],q[2]),ding()*q[3])
    # хөгжим: бас + арпежио; аймшигтай хэсэгт хурдасна, чимээгүй хэсэгт зогсоно
    def note(f,d,a): u=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*f*u)+.35*np.sin(4*np.pi*f*u))*a*np.exp(-u*(3.2/d))
    end=n/SR
    def music(a0,a1,bpm,seq,amp):
        step=60/bpm/2; k=0; tt=a0
        while tt<a1:
            put_(tt,note(seq[k%len(seq)],step*1.6,amp))
            if k%4==0: put_(tt,note(seq[k%len(seq)]/4,step*3.5,amp*2.1))
            tt+=step; k+=1
    for st,en,bpm,seq,amp in MUS: music(at(*st),at(*en) if en else end,bpm,seq,amp)
    x=np.tanh(x/30000)*31000
    with wave.open(f"a{EP}.wav","wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.astype("<i2").tobytes())
    open(f"list{EP}.txt","w").write("".join(f"file 'seg{EP}_{i:02d}.mp4'\n" for i in range(len(L)))+f"file 'seg{EP}_end.mp4'\n")
    subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",f"list{EP}.txt","-i",f"a{EP}.wav","-c:v","copy","-c:a","aac","-b:a","160k","-shortest","-movflags","+faststart",f"hero-{EP}.mp4"],check=True)
    print("total",round(n/SR,1))

if __name__=="__main__":
    if sys.argv[1]=="stills":
        os.makedirs(f"pv{EP}",exist_ok=True); picks=PICKS if EP>1 else [(0,1.0),(0,3.6),(1,.8),(1,2.2),(2,3.0),(3,1.0),(3,2.2),(4,1.2),(5,1.0),(5,2.0),(6,1.5),(6,3.0),(7,.2),(7,1.0),(8,1.5),(9,2.8),(10,1.0),(10,4.8)]
        for j,(i,u) in enumerate(picks): frame(i,min(int(u*FPS),V[i][2]-1),cap(L[i])).save(f"pv{EP}/{j:02d}.png")
        subprocess.run(f"ffmpeg -v error -y -pattern_type glob -i 'pv{EP}/*.png' -vf scale=360:-1,tile=6x3 -frames:v 1 stills{EP}.jpg",shell=True,check=True); print(TOTAL/FPS)
    elif sys.argv[1]=="render":
        for i in range(len(L)):
            if len(sys.argv)<3 or str(i) in sys.argv[2:]: render_line(i)
        mixdown()
