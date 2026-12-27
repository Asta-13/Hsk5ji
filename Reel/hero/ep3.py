NM={"N":("",(255,255,255)),"H":("勇者 阿乐",(255,226,60)),"M":("魔王",(205,130,255))}
L=[
("N","消息传到了魔王那里。","Xiāoxi chuándàole Mówáng nàlǐ.","Энэ сураг чөтгөрийн хаанд хүрэв.",.5),
("M","一个只会道歉的勇者？哈哈哈哈！","Yí ge zhǐ huì dàoqiàn de yǒngzhě? Hā hā hā hā!","Уучлалт гуйхаас өөр юу ч чаддаггүй баатар гэнэ ээ? Ха ха ха ха!",.4),
("N","那天半夜，他带着十万大军来了。","Nà tiān bànyè, tā dàizhe shí wàn dàjūn lái le.","Тэр шөнө дунд тэрээр зуун мянган цэрэгтэй ирлээ.",.5),
("M","勇者！出来受死！","Yǒngzhě! Chūlái shòusǐ!","Баатар аа! Гарч ирээд үхэл хүлээ!",.6),
("H","对不起，现在太晚了，邻居在睡觉。","Duìbuqǐ, xiànzài tài wǎn le, línjū zài shuìjiào.","Уучлаарай, одоо хэтэрхий орой болчхож, хөршүүд унтаж байна.",.3),
("N","魔王，沉默了。","Mówáng, chénmò le.","Чөтгөрийн хаан дуугүй болов.",.9),
("M","啊……对不起，打扰了。","Ā… duìbuqǐ, dǎrǎo le.","Аа... уучлаарай, саад боллоо.",.8),
("N","从那以后，世界和平了。","Cóng nà yǐhòu, shìjiè hépíng le.","Тэрнээс хойш дэлхийд энх тайван тогтжээ.",.6),
("N","只是每天早上，全世界要先道歉三个小时。","Zhǐshì měi tiān zǎoshang, quán shìjiè yào xiān dàoqiàn sān ge xiǎoshí.","Ганц гэм нь өглөө бүр дэлхий даяараа эхлээд гурван цаг уучлалт гуйх ёстой болсон.",1.2),
]
TITLE="Хамгийн сул баатар · 3"; END=("全剧终","Төгсөв","下个故事，马上来","Дараагийн түүх удахгүй")
def lair(t):
    box(I,0,-1,-10,80,2,80,"#2a2038",.01,3); box(I,0,13,-11,44,28,1,"#1d1230",.1)
    for x in (-8,-4.5,4.5,8):
        box(I,x,5,-8,1.4,10,1.4,"#3a2a52",.2); f=1+math.sin(t*12+x)*.2; add(CONE,T(x,10,-8)@S(.7,1.9*f,.7),"#b44cff"); add(CONE,T(x,10,-7.7)@S(.36,1.1*f,.36),"#f0c8ff")
    box(I,0,.5,-4,6,1,4,"#4a3560",.15); box(I,0,4,-5.6,3.8,7,.8,"#150c20",.4)
    for x in (-1.9,1.9): add(CONE,T(x,7,-5.6)@S(.6,3,.6),"#ff3b3b")
def village(t):
    field(t)
    myhouse(True)
    for x,c in ((-11,"#63c2bd"),(11,"#b99ae0")): house(x,-10,5,7,c,"#5e4590")
def army(t,n_rows=7,adv=0):
    for r_ in range(n_rows):
        for c in range(-6,7):
            x=c*1.8+rnd(c+9,r_)*.6; z_=-12-r_*2.4+adv; b=abs(math.sin(t*7+c+r_*2))*.3
            box(I,x,1.0+b,z_,1.0,1.4,.7,"#24123a",.2); box(I,x,2.15+b,z_,.9,.85,.8,"#3b1d5c",.3)
            for sx in (-.22,.22): box(I,x+sx,2.2+b,z_+.42,.16,.12,.05,"#ff3b3b",.02)
            if (c+r_)%3==0: box(I,x+.75,2.0+b,z_,.12,3.2,.12,"#8a8f9a",.03); box(I,x+1.1,3.2+b,z_,.6,.7,.06,"#c0243a",.02)
def demon(M,t,**k): person(M@S(1.45,1.45,1.45),"demon",t,k.pop("mood","angry"),k.pop("mouth",0),**k)
NIGHT_=("#070b24","#232a5c"); DUSK=("#1a0a2a","#5a2468")
def shot_(i,u,d,t,mouth):
    fx={}; DRAW.clear(); sky=("#2f8fff","#cfeaff"); roll=0; fov=40; shake=0; s=sm(u/d)
    H=lambda M,kind="hero",**k: person(M,kind,t,k.pop("mood","shock"),k.pop("mouth",0),**k)
    if i==0:
        sky=DUSK; lair(t); demon(T(0,1,-3.6),t,mood="n",lL=(1.45,1.5),lR=(1.45,1.5),aL=(-.3,.5,.9),aR=(.3,.5,.9))
        e=mix((12,3,26),(0,6,16),eo(u/d)); a_=mix((0,3,-4),(0,6.5,-4),eo(u/d)); fov=44
        if u>1.2: fx["word"]=("魔王",(200,110,255),u-1.2,360)
    elif i==1:
        sky=DUSK; lair(t); lg_=u>2.0
        sh=math.sin(t*24)*.14 if lg_ else 0
        demon(T(sh*.3,1,-3),t,mouth=1 if (lg_ and int(t*9)%2) else mouth,mood="happy" if lg_ else "angry",head=(-.3 if lg_ else 0,0,sh*.4),aL=(-.9,.4,1.6) if lg_ else (-.2,1.3,1.5),aR=(.9,.4,1.6) if lg_ else (.2,.2,.3))
        if not lg_: e=mix((5,6,15),(3,6.4,13),eo(u/2)); a_=(0,6.2,-3)
        else: v=u-2.0; e=mix((-1,2.5,13),(1,2.0,17),eo(v)); a_=(0,6,-3); shake=.3; roll=.09*math.sin(v*5); fx["word"]=("哈哈哈！",(215,120,255),v,370); fx["speed"]=.6
    elif i==2:
        sky=NIGHT_; village(t); army(t,7,u*1.6-6)
        add(rbox(2.4,2.4,2.4,1.2),T(-9,20,-40),"#fff4c8",0)
        demon(T(0,2.2+math.sin(t*2)*.2,-3.5+u*.5),t,aL=(-1.3,0,.2),aR=(1.3,0,.2),lL=(.2,.3))
        e=mix((0,4,9),(9,17,27),eo(u/d)); a_=mix((0,6,-12),(0,3,-14),eo(u/d)); fov=50; shake=.12
        if u>1.8: fx["word"]=("十万大军",(255,80,80),u-1.8,360)
        fx["tint"]=((60,40,160),.10)
    elif i==3:
        sky=("#3a0c14","#8a2a40"); village(t); army(t,4,0)
        demon(T(0,0,0),t,mouth=mouth,aR=(.2,2.4,.1),aL=(-.9,.3,1.4),lean=-.08)
        for k,x in enumerate((-7,7)): bolt(x,20,-14,int(t*9)+k*11) if int(t*12+k)%3 else None
        e=mix((6,1.2,17),(2,1.8,13),eo(u/1.3)); a_=(0,6.0,0); fov=48; shake=.45*math.exp(-u*1.8)+.08
        fx["word"]=("出来受死！",(255,60,60),u-.5,330); fx["speed"]=max(0,1-u)
    elif i==4:
        sky=NIGHT_; village(t)
        door=eo(u/.4)
        H(T(0,0,-4.6+door*2.2),"pj",mood="sleep" if u<.9 else "n",mouth=mouth,aL=(-.1,.1,.2),aR=(.2,2.3 if u>1.6 else .3,1.9 if u>1.6 else .2),head=(.05,0,math.sin(t*2)*.08),lean=.5*sm((u-2.4)*3)*(1-sm((u-3)*3)))
        box(I,1.5,3.0,-4.2,.9,2.2,.5,"#ffffff",.3)
        e=mix((2,4,13),(-1.5,4.2,10.5),s); a_=(0,3.7,-3); fov=38; fx["tint"]=((60,60,190),.08)
        if u>1.7: fx["word"]=("嘘……",(160,210,255),u-1.7,370)
    elif i==5:
        sky=NIGHT_; village(t); army(t,3,0)
        blink=u>1.3
        demon(T(0,0,0),t,mood="n" if not blink else "shock",aL=(-.1,0,.1),aR=(.1,0,.1),head=(0,0,.12*sm((u-1.6)*3)))
        e=mix((0,6.5,12),(0,6.7,8.5),eo(u/d)); a_=(0,6.5,0); fov=36
        for k in range(min(3,int(u*2))): box(I,1.7+k*.55,8.3,0,.3,.3,.3,"#ffffff",.15)
        fx["tint"]=((60,60,190),.06)
    elif i==6:
        sky=NIGHT_; village(t); army(t,3,-u*3)
        b=back_((u-.9)*2.6) if u>.9 else 0
        demon(T(0,0,1),t,mood="sleep" if b>0 else "shock",mouth=mouth,lean=1.3*b,aL=(-.1,.2*(1-b),.5),aR=(.1,.2*(1-b),.5))
        H(T(-4.4,0,-2)@Rot('y',.9),"pj",mood="shock",lean=.6*b)
        e=mix((8,5,19),(10,8,25),s); a_=(0,3.5,0); fov=44
        if u>1.1: dust(T(0,0,1.5),(u-1.1)*1.6,16,"#cfc8ff",6,3); fx["word"]=("打扰了！",(205,150,255),u-1.1,360)
    elif i==7:
        village(t)
        demon(T(-3.6,0,-1)@Rot('y',.25),t,mood="happy",aR=(.4,1.8+math.sin(t*6)*.3,.8))
        dragon(T(5,0,-7)@Rot('y',-.3),t,jaw=.3,mood="sad",flap=.7)
        H(T(.3,0,2),mood="happy",aL=(-2.5,0,.3),aR=(2.5,0,.3))
        person(T(3.0,0,1),"king",t,"happy",0,aR=(.4,2.2,1.0))
        for k in range(70):
            v=(t*.28+rnd(k,1))%1; box(I,rnd(k,2)*22-11+math.sin(t*3+k)*.4,16-v*16,rnd(k,3)*10-5,.26,.14,.2,("#ff5a7a","#ffd23f","#5ac8ff","#8fe06a")[k%4],.05)
        e=mix((-9,6,24),(7,9,27),s); a_=(0,4.6,-2); fov=46
    else:
        sky=("#ff9a5a","#ffe8b8"); village(t)
        b=sm(.5-.5*math.cos(u*3.6))
        K_=dict(mood="sleep",lean=1.4*b)
        for r_,(n,z_) in enumerate(((3,4),(4,0),(5,-3))):
            for c in range(n):
                x=(c-(n-1)/2)*3.1; kind=("king","hero","demon","fire","thunder")[(c+r_*2)%5]
                if r_==0: kind=("king","hero","demon")[c]
                person(T(x,0,z_),kind,t,"sleep",0,lean=1.4*b)
        e=mix((3,5,19),(0,20,30),sm(u/d)); a_=mix((0,3,3),(0,1,-1),sm(u/d)); fov=44
        h_=int(min(2,u//1.7))+1; fx["word"]=(f"{h_}小时…",(255,255,255),u-.3 if u<1.7 else (u%1.7),340)
    e=np.array(e,float); a_=np.array(a_,float)
    if shake:
        o=np.array([math.sin(t*71)+math.sin(t*43),math.sin(t*59+2)+math.sin(t*89),0])*.5*shake; e=e+o; a_=a_+o*.6
    return e,a_,math.radians(fov),roll,sky,fx
_m=open("ep2.py",encoding="utf8").read(); exec(_m[_m.index("def myhouse"):_m.index("def bow(")])
SFX=[("b",0,.1,1.6,50),("w",1,2.0),("b",1,2.0,1.0,70),("w",2,0),("b",2,1.8,1.6,45),("b",3,.1,1.6,45),("b",3,.5,1.2,60),("w",4,0),("d",4,1.7,.5),("d",5,.5,.4),("d",5,1.0,.4),("d",5,1.5,.4),("w",6,.8),("b",6,1.1,.8,90),("d",7,0,1.0),("d",8,0,.5),("d",8,1.7,.5),("d",8,3.4,.5)]
MUS=[((0,0),(2,0),84,[220,262,208,247],900),((2,0),(4,0),150,C_,1200),((4,0),(5,0),70,D_,450),((6,.9),(7,0),100,[392,330,294,262],650),((7,0),None,132,E_,850)]
PICKS=[(0,.5),(0,2.5),(1,1.0),(1,2.6),(2,.4),(2,2.6),(3,.8),(3,1.8),(4,.6),(4,2.2),(5,1.8),(6,.5),(6,1.8),(7,1.0),(7,2.5),(8,.9),(8,2.7),(8,4.6)]
