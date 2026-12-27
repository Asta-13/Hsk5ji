# найруулагч: анги бүрийг товч өгөгдлөөр
from pypinyin import pinyin, Style
def PY(z):
    s=" ".join(p[0] for p in pinyin(z,style=Style.TONE))
    for a,b in (("，",","),("。","."),("！","!"),("？","?"),("：",":"),("、",",")): s=s.replace(" "+a,b)
    return s.replace(" …","…").replace("… …","……")
NM={"N":("",(255,255,255)),"H":("阿乐",(255,226,60)),"G":("",(255,160,200)),"S":("店员",(120,240,255)),"B":("老板",(215,130,255)),"R":("小白",(130,255,190))}
LOOK.update({"man":("#2fa66a","#2b3a52","#2a2030"),"girl":("#ff6f9c","#3b3454","#5a2d18"),"mom":("#9b63d6","#4b3466","#5a3018"),"granny":("#b98a55","#4a3a34","#d9d9d9"),
 "aunt":("#e8604a","#4a4a66","#2a1a14"),"child":("#ffd23f","#3f7ad0","#3a2012"),"reaper":("#1c1a26","#14121c","#1c1a26"),"seller":("#263a5c","#1c2234","#e8e8f0"),
 "rich":("#f2c230","#222230","#2a2030"),"imp":("#c23a34","#3a1c24","#2a0d12"),"devil":("#3a1030","#1c0818","#180818"),"angel":("#f8f8ff","#c8d4f0","#ffd66a")})
LONG={"girl","mom","granny","aunt","seller","angel"}
_person=person
def person(M,kind,t,mood="n",mouth=0,**k):
    if kind=="robot": return robot(M,t,mood,mouth,**k)
    _person(M,kind,t,mood,mouth,**k)
    br=math.sin(t*2.4)*.03; U=M@T(0,2,0)@Rot('x',k.get("lean",0)); h=k.get("head",(0,0,0))
    hd=U@T(0,2.04+br,0)@Rot('y',h[1])@Rot('x',h[0])@Rot('z',h[2])@T(0,.75,0); hair=LOOK[kind][2]
    if kind in LONG:
        for sx in (-.86,.86): box(hd,sx,-.35,-.25,.34,1.75,1.0,hair,.15)
        box(hd,0,-.45,-.72,1.7,2.0,.36,hair,.16)
    if kind=="granny": box(hd,0,1.05,-.2,.8,.6,.8,hair,.28)
    if kind=="reaper":
        box(hd,0,.82,-.12,1.98,.5,1.9,"#14121c",.22); box(hd,0,0,-.86,1.98,1.9,.32,"#14121c",.14)
        for sx in (-.98,.98): box(hd,sx,0,-.1,.28,1.9,1.8,"#14121c",.12)
    if kind in("imp","devil"):
        for sx in (-1,1): add(CONE,hd@T(sx*.55,.75,0)@Rot("z",-sx*.45)@S(.26,.9,.26),"#ffd9b0")
    if kind=="angel":
        for i in range(10): box(hd,math.cos(i*.628)*.75,1.55+math.sin(t*2)*.08,math.sin(i*.628)*.75,.34,.14,.34,"#ffe066",.06)
def robot(M,t,mood="n",mouth=0,aL=None,aR=None,lL=(0,0),lR=(0,0),lean=0,head=(0,0,0),sweat=False):
    w,g="#eef2f7","#8a95a8"
    for sx,(h,k) in ((-.5,lL),(.5,lR)):
        H_=M@T(sx,2,0)@Rot('x',-h); box(H_,0,-.55,0,.6,1.1,.65,g,.2); box(H_,0,-1.55,.12,.95,.8,1.2,w,.3)
    U=M@T(0,2,0)@Rot('x',lean); box(U,0,1,0,2.0,1.9,1.4,w,.55); box(U,0,1,.72,.8,.6,.08,"#2a3348",.04); box(U,0,1,.77,.34,.24,.04,"#4dffa6",.02)
    for sx,(za,xa,el) in ((-1.35,aL or (-.1,0,.2)),(1.35,aR or (.1,0,.2))):
        A=U@T(sx,1.65,0)@Rot('z',za)@Rot('x',-xa); box(A,0,-.45,0,.5,.95,.55,g,.2); E=A@T(0,-.9,0)@Rot('x',-el); box(E,0,-.45,0,.6,.95,.65,w,.25); box(E,0,-1.05,0,.72,.4,.75,g,.16)
    hd=U@T(0,2.1,0)@Rot('y',head[1])@Rot('x',head[0])@Rot('z',head[2])@T(0,.75,0)
    box(hd,0,0,0,2.1,1.55,1.55,w,.55); box(hd,0,0,.77,1.65,1.05,.08,"#161c2c",.04)
    ey={"happy":(.34,.12),"sleep":(.34,.06),"shock":(.34,.5),"sad":(.3,.14)}.get(mood,(.28,.34))
    for sx in (-.4,.4): box(hd,sx,.08,.83,ey[0],ey[1],.04,"#4dffa6",.02)
    if mouth: box(hd,0,-.3,.83,.4,.18,.04,"#4dffa6",.02)
    box(hd,0,1.0,0,.1,.5,.1,g,.03); box(hd,0,1.3,0,.28,.28,.28,"#ff5a5a" if int(t*2)%2 else "#ffd23f",.13)

# ---------- орчин ----------
def S_street(t): town()
def S_night(t):
    town(); add(rbox(2.4,2.4,2.4,1.2),T(-9,22,-40),"#fff4c8")
def S_room(t): room()
def S_bedroom(t):
    room(); box(I,0,.6,-3,7,1.2,3.4,"#5d6fc4",.4); box(I,-2.8,1.5,-3,1.6,.6,2.4,"#ffffff",.28)
    box(I,4.6,.9,-2,1.6,1.8,1.6,"#6a4030",.15); box(I,4.6,2.35,-2,1.1,1.0,.8,"#ff5a5a",.4)
def S_shop(t):
    box(I,0,-1,-10,80,2,80,"#7a5236",.01,3); box(I,0,9,-8,26,18,1,"#2a4a58",.1); board(I,0,9.6,-7.3,8,1.9,SIGN_M)
    for y in (3.4,5.4,7.4):
        box(I,0,y,-7,18,.25,1.2,"#c98a52",.08)
        for k in range(12):
            f=1+math.sin(t*3+k+y)*.12; box(I,-8.2+k*1.5,y+.75,-7,.75,1.1,.75,("#62e0ff","#ffd23f","#ff8ad0","#8fff9a")[(k+int(y))%4],.3*f)
def S_house(t):
    box(I,0,-1,-10,80,2,80,"#d8c8a8",.01,3); box(I,0,9,-8,30,18,1,"#f2e2c0",.1)
    for x in (-6,6): box(I,x,7,-7.4,3.6,4.2,.2,"#ffffff",.08); box(I,x,7,-7.3,3.1,3.7,.1,"#9fe0ff",.05)
    box(I,0,1.7,-1.6,5,.35,2.4,"#a8713f",.1)
    for x in (-2,2): box(I,x,.8,-1.6,.3,1.6,.3,"#6a4020",.05)
def S_ruin(t):
    box(I,0,-1,-20,160,2,160,"#8a7a6a",.01,3)
    for k in range(9): h=6+rnd(k)*12; box(I,-32+k*8,h/2,-30-rnd(k,1)*8,5,h,4,"#5a6070",.2); box(I,-32+k*8+1,h*.7,-27.8-rnd(k,1)*8,1.2,1.2,.2,"#2a2e3a",.05)
    box(I,-7,3,-9,7,6,4,"#c8b898",.2); box(I,-7,1.5,-6.9,2,3,.15,"#6a4030",.1)
    for k in range(30): box(I,rnd(k,3)*30-15,.3,rnd(k,4)*16-11,.2,.7,.2,"#6f8f45",.05)
def S_hell(t):
    box(I,0,-1,-10,90,2,90,"#3a1a1c",.01,3); box(I,0,12,-12,44,28,1,"#4a1620",.1)
    for x in (-9,-5,5,9):
        box(I,x,4,-8,1.3,8,1.3,"#2a1014",.2); f=1+math.sin(t*11+x)*.2; add(CONE,T(x,8,-8)@S(.8,2.1*f,.8),"#ff8a1f"); add(CONE,T(x,8,-7.7)@S(.4,1.2*f,.4),"#ffe07a")
    for k in range(24): v=(t*.4+rnd(k))%1; box(I,rnd(k,1)*22-11,v*13,rnd(k,2)*10-7,.14,.14,.14,"#ffb02e",.05)
def S_office(t):
    S_hell(t)
    for x in (-5,0,5):
        box(I,x,1.5,-3.5,3.4,.3,1.8,"#6a4030",.1); box(I,x,.7,-3.5,.3,1.4,.3,"#3a2418",.05)
        box(I,x-.8,2.6,-3.8,1.4,1.1,.2,"#1c1c28",.08)
        for k in range(8): box(I,x+.9+rnd(k,x)*.15,1.75+k*.17,-3.4,1.0,.13,.8,"#f4f0e0",.03)
def S_heaven(t):
    box(I,0,-1,-10,90,2,90,"#eef2ff",.01,3)
    for k in range(9): cloud(-24+k*6+math.sin(t*.3+k),4+rnd(k)*12,-20-rnd(k,1)*6,1.0)
    for x in (-6,6): add(cylA,T(x,0,-6),"#ffffff"); box(I,x,10.2,-6,2.4,.7,2.4,"#f4c542",.15)
    box(I,0,1.3,-1.5,4.4,2.6,1.4,"#ffffff",.2); box(I,0,2.7,-1.5,4.8,.25,1.8,"#f4c542",.08)
SIGN_M=label("回忆当铺",1000,240,(255,236,170),(24,60,80,255),140)
SKY={"street":("#2f8fff","#cfeaff"),"night":("#070b24","#232a5c"),"room":("#3f9cff","#cdeeff"),"bedroom":("#ffb36a","#ffe6c0"),"shop":("#10202c","#2a4a58"),
     "house":("#6fc0ff","#fff0d0"),"ruin":("#c8906a","#f2d8b0"),"hell":("#2a060c","#7a1c14"),"office":("#2a060c","#7a1c14"),"heaven":("#8fcaff","#ffffff")}

# ---------- зүйлс ----------
def P_clock(x=0,y=8,z=-2,txt_="07:00"):
    def f(u,t):
        box(I,x,y,z,3.6,1.6,.5,"#1c1c28",.2); board(I,x,y,z+.27,3.3,1.35,_lbl(txt_,(120,255,170),(12,16,24,255)))
    return f
_LB={}
def _lbl(s,fg=(30,20,30),bg=(255,250,240,255),sz=110):
    k=(s,fg,bg)
    if k not in _LB: _LB[k]=label(s,520,220,fg,bg,sz)
    return _LB[k]
def P_sign(s,x,y,z=0,w=2.6,fg=(30,20,30)): return lambda u,t: board(I,x,y+math.sin(t*3)*.12,z,w,w*.42,_lbl(s,fg))
def P_cat(x,z):
    def f(u,t):
        box(I,x,.7,z,1.3,.8,.7,"#f0a040",.3); box(I,x+.7,1.35,z,.8,.7,.7,"#f0a040",.28)
        for k in (-.22,.22): add(CONE,T(x+.7+k,1.65,z)@S(.18,.4,.18),"#f0a040")
        box(I,x-.75,1.1+math.sin(t*5)*.15,z,.2,.9,.2,"#f0a040",.09)
    return f
def P_food(x,y,z,n=1):
    def f(u,t):
        for i in range(n):
            xx=x+(i-(n-1)/2)*1.6; add(DISC,T(xx,y,z)@S(.75,1.5,.75),"#ffffff"); box(I,xx,y+.3,z,.75,.3,.6,"#ffd23f",.14)
            for k in range(3): v=(t*.6+k/3+i*.2)%1; box(I,xx+math.sin(v*6+k)*.25,y+.6+v*1.5,z,.18*(1-v)+.04,.3*(1-v)+.04,.15,"#ffffff",.07)
    return f
def P_coins(x,z):
    def f(u,t):
        for k in range(36):
            v=eo((u-rnd(k)*1.2)*1.3); 
            if v>0: add(DISC,T(x+rnd(k,1)*3-1.5,9*(1-v)+.15+(k%5)*.12,z+rnd(k,2)*1.6-.8)@Rot('x',(1-v)*9)@S(.34,1.2,.34),"#ffcc22")
    return f
def P_orb(x0,y0,x1,y1,z=1,col="#62e0ff",at=0,dur=1.6):
    def f(u,t):
        v=sm((u-at)/dur)
        for k in range(12):
            w=max(0,v-k*.03); box(I,x0+(x1-x0)*w,y0+(y1-y0)*w+math.sin(w*math.pi)*2,z,.8-k*.055,.8-k*.055,.8-k*.055,col if k else "#ffffff",.38-k*.025)
    return f
def P_confetti():
    def f(u,t):
        for k in range(60):
            v=(t*.28+rnd(k,1))%1; box(I,rnd(k,2)*18-9,15-v*15,rnd(k,3)*8-3,.24,.13,.18,("#ff5a7a","#ffd23f","#5ac8ff","#8fe06a")[k%4],.04)
    return f
def P_scythe(x,z):
    def f(u,t):
        box(I,x,3.6,z,.22,6.4,.22,"#8a5a32",.08); box(I,x-1.0,6.7,z,2.2,.45,.12,"#c8d0e0",.05); add(CONE,T(x-2.0,6.7,z)@Rot('z',1.57)@S(.2,.9,.2),"#c8d0e0")
    return f
def P_pot(x,z): 
    def f(u,t):
        add(BOWLM,T(x,1.9,z)@S(1,1.2,1),"#5a6070")
        for k in range(6): v=(t*.7+k/6)%1; box(I,x+math.sin(k*2+v*4)*.7,3+v*2.6,z,.45*(1-v)+.1,.45*(1-v)+.1,.4,"#ffffff",.18)
    return f

# ---------- байрлал (pose) ----------
def pose(name,u,t,ph=0):
    sw=math.sin(t*8+ph); b=back_((u-.45)*3) if u>.45 else 0
    if name=="idle": return dict(aL=(-.08-math.sin(t*2+ph)*.04,0,.15),aR=(.08+math.sin(t*2+ph)*.04,0,.15))
    if name=="bow": return dict(lean=1.35*b,aL=(-.15,.3*(1-b),.3),aR=(.15,.3*(1-b),.3),head=(-.2*b,0,0))
    if name=="wave": return dict(aR=(2.5+sw*.35,0,.25),aL=(-.1,0,.2))
    if name=="panic": return dict(aL=(-1.2+sw*.3,1.2,1.5),aR=(1.2+sw*.3,1.2,1.5),lean=-.12,head=(0,math.sin(t*13)*.28,0),sweat=True)
    if name=="cheer": return dict(aL=(-2.5-sw*.2,0,.2),aR=(2.5+sw*.2,0,.2))
    if name=="point": return dict(aR=(.15,1.55+sw*.05,.05),aL=(-.7,.2,1.4),lean=.1)
    if name=="talk": return dict(aR=(.3,.9+math.sin(t*5+ph)*.35,1.0),aL=(-.3,.3+math.sin(t*4+ph)*.25,.7),head=(math.sin(t*3)*.05,0,math.sin(t*2.2)*.05))
    if name=="cry": return dict(aL=(-.5,2.3,1.9),aR=(.5,2.3,1.9),head=(.22,0,math.sin(t*11)*.07),lean=.18)
    if name=="think": return dict(aR=(.1,1.35,2.2),aL=(-.3,.5,1.4),head=(.1,0,.16))
    if name=="shrug": return dict(aL=(-.9,.5,1.9),aR=(.9,.5,1.9),head=(0,0,.14))
    if name=="hold": return dict(aL=(-.15,1.25,.4),aR=(.15,1.25,.4))
    if name=="hips": return dict(aL=(-.75,.1,1.5),aR=(.75,.1,1.5),lean=-.05)
    if name=="walk": return dict(lL=(sw*.55,max(0,-sw)*.7),lR=(-sw*.55,max(0,sw)*.7),aL=(-.1,-sw*.6,.3),aR=(.1,sw*.6,.3))
    if name=="flail": return dict(aL=(-1.5+sw,.5,1.0),aR=(1.5+sw,-.3,.6),lL=(sw*.9,1.0),lR=(-sw*.6,.6),lean=.35+sw*.2,sweat=True)
    if name=="sit": return dict(lL=(1.5,1.55),lR=(1.5,1.55),aL=(-.2,.6,.8),aR=(.2,.6,.8))
    return {}

def A(kind,x=0,z=0,p="idle",mood="n",talk=None,yaw=0,y=0,mv=None,sc=1.0):
    """дүр. talk=аль мөрийн who ам нээх; mv=(x0,z0,эхлэх,үргэлжлэх) алхаж ирэх"""
    def f(u,t,mouth,who):
        xx,zz,po,yw=x,z,p,yaw
        if mv:
            v=cl((u-mv[2])/mv[3]); xx=mv[0]+(x-mv[0])*sm(v); zz=mv[1]+(z-mv[1])*sm(v)
            if 0<v<1: po="walk"; yw=math.atan2(x-mv[0],z-mv[1])
        yy=y+(1.0 if po=="sit" and y==0 else 0)-(.55 if po=="sit" else 0)
        lie=po=="lie"
        M=T(xx,yy,zz)@Rot('y',yw)
        if lie: M=M@T(2.6,0,0)@Rot('z',math.pi/2); po="x"
        if sc!=1: M=M@S(sc,sc,sc)
        md=mood if isinstance(mood,str) else (mood[1] if u>mood[2] else mood[0])
        person(M,kind,t+x,md,mouth if who==talk else 0,**pose(po,u,t,x))
    return f

# ---------- камер ----------
CAMS={ # eye0, eye1, look0, look1, fov
 "wide":((8,7,29),(3,6,25),(0,3.8,0),(0,3.8,0),42),
 "push":((2,6,26),(0,4.8,15),(0,3.8,0),(0,4.2,0),40),
 "close":((2.5,5,13),(.8,4.9,10.5),(0,4.6,0),(0,4.7,0),38),
 "low":((7,1.4,19),(3,1.8,17),(0,4.2,0),(0,4.5,0),44),
 "orbit":((-13,7,20),(12,6,21),(0,3.8,0),(0,3.8,0),42),
 "high":((3,15,23),(-3,19,27),(0,2,-1),(0,2,-1),44),
 "pull":((0,5,11),(7,11,33),(0,4.6,0),(0,4,-2),44),
 "side":((-11,5,17),(-5,4.5,16),(0,4,0),(0,4,0),40),
}
def cam_(spec,u,d):
    """'push' | 'wide|1.6:close@-2' (@x = анхаарах x)"""
    cuts=[]
    for j,c in enumerate(spec.split("|")):
        at=0.0
        if ":" in c: a,c=c.split(":"); at=float(a)
        fx_=0.0
        if "@" in c: c,v=c.split("@"); fx_=float(v)
        cuts.append((at,c,fx_))
    j=max(i for i,c in enumerate(cuts) if u>=c[0]); at,name,fx_=cuts[j]
    end=cuts[j+1][0] if j+1<len(cuts) else d
    s=cl((u-at)/max(.3,end-at)); s=1-(1-s)**2
    e0,e1,a0,a1,fov=CAMS[name]
    o=np.array((fx_,0,0),float)
    punch=max(0,1-(u-at)/.22) if j else 0
    return mix(e0,e1,s)+o, mix(a0,a1,s)+o, fov-7*punch, punch

def Q(cam,set_,items,word=None,sk=None,tint=None,flash=None):
    return (cam,set_,items,word,sk,tint,flash)
def shot_(i,u,d,t,mouth):
    cam,st,items,wd,sk,tint,flash=SHOTS[i]; DRAW.clear(); fx={}
    if isinstance(st,(list,tuple)): st=st[1][1] if u>st[1][0] else st[0]
    globals()["S_"+st](t)
    who=L[i][0]
    for f in items:
        if f.__code__.co_argcount==4: f(u,t,mouth,who)
        else: f(u,t)
    e,a_,fov,punch=cam_(cam,u,d); roll=0
    if punch: fx["speed"]=punch*.7
    if wd and u>wd[2]: fx["word"]=(wd[0],wd[1],u-wd[2],340)
    if sk and u>sk[0]:
        k=sk[1]*math.exp(-(u-sk[0])*4.5); o=np.array([math.sin(t*71)+math.sin(t*43),math.sin(t*59+2)+math.sin(t*89),0])*.5*k; e=e+o; a_=a_+o*.6; roll=k*.12*math.sin(t*30)
    if tint: fx["tint"]=tint
    if flash is not None and u>flash: fx["flash"]=max(0,1-(u-flash)*4)
    return e,a_,math.radians(fov),roll,SKY[st],fx

def build(zt,title_,end,lines):
    """lines: (who, zh, mn, pause, shot, name?)"""
    g=globals(); g["ZT"]=zt; g["TITLE"]=title_; g["END"]=end
    g["L"]=[(l[0],l[1],PY(l[1]),l[2],l[3]) for l in lines]; g["SHOTS"]=[l[4] for l in lines]
    sfx=[]
    for i,l in enumerate(lines):
        q=l[4]
        if i==0 or "|" in q[0]: sfx.append(("w",i,0 if i==0 else float(q[0].split("|")[1].split(":")[0])))
        if q[3]: sfx.append(("d",i,q[3][2],.8))
        if q[4]: sfx.append(("b",i,q[4][0],.9,80))
    g["SFX"]=sfx
    seqs=[D_,A_,[392,523,587,659,587,523,440,494],E_]
    n=len(lines); k=EP%4
    g["MUS"]=[((0,0),(n//2,0),112+k*8,seqs[k],750),((n//2,0),(n-1,0),132,seqs[(k+1)%4],750),((n-1,0),None,96,seqs[(k+2)%4],800)]
    g["PICKS"]=[(i,(len_*0+1.1)) for i,len_ in enumerate([0]*n)]+[(i,2.3) for i in range(n)]
def NAMES(**kw):
    for k,v in kw.items(): NM[k]=(v,NM[k][1])
G_=(255,160,200); CY=(130,220,255); YE=(255,226,60); RE=(255,80,70); WH=(255,255,255); PU=(215,130,255); GR=(140,255,170)
_face=face
def face(mood,mouth):
    if mood!="sad": return _face(mood,mouth)
    k=("sad",mouth)
    if k not in _F:
        im=Image.new('RGBA',(400,400)); d=ImageDraw.Draw(im); K=(30,20,30,255)
        for x,sg in ((130,1),(270,-1)): d.ellipse((x-22,150,x+22,220),fill=K); d.line((x-50,125+sg*20,x+50,125-sg*20),K,14); d.ellipse((x-6,160,x+10,180),fill=(255,255,255,255))
        if mouth: d.ellipse((160,260,240,330),fill=(90,25,35,255),outline=K,width=8)
        else: d.arc((140,280,260,370),200,340,K,18)
        _F[k]=tex(im)
    return _F[k]
