NM={"N":("",(255,255,255)),"H":("勇者 阿乐",(255,226,60)),"K":("国王",(225,160,255)),"D":("恶龙",(255,110,80))}
L=[
("N","第二天，恶龙搬进了我家。","Dì èr tiān, èlóng bānjìnle wǒ jiā.","Маргааш нь луу манайд нүүгээд ирэв.",.5),
("D","我没有地方去了……对不起。","Wǒ méiyǒu dìfang qù le… duìbuqǐ.","Надад очих газар алга... уучлаарай.",.3),
("H","不不不！是我对不起你！","Bù bù bù! Shì wǒ duìbuqǐ nǐ!","Үгүй үгүй! Би л чамаас уучлалт гуйх ёстой!",.3),
("N","我们互相道歉，道了一整夜。","Wǒmen hùxiāng dàoqiàn, dàole yì zhěng yè.","Бид бие биенээсээ шөнөжин уучлалт гуйлаа.",.6),
("N","第三天，它想打喷嚏了。","Dì sān tiān, tā xiǎng dǎ pēntì le.","Гурав дахь өдөр нь тэр найтаах гэв.",.3),
("D","啊……啊……阿嚏！！！","Ā… ā… ātì!!!","А... а... АПЧХИ!!!",.8),
("N","我的房子，没了。","Wǒ de fángzi, méi le.","Миний байшин... алга болов.",.9),
("K","勇者！你为什么还没杀龙？！","Yǒngzhě! Nǐ wèishénme hái méi shā lóng?!","Баатар аа! Луугаа яагаад алаагүй байгаа юм?!",.2),
("H","陛下……对不起。","Bìxià… duìbuqǐ.","Эзэн хаан... уучлаарай.",.7),
("N","国王愣了一下，然后也哭了。","Guówáng lèngle yíxià, ránhòu yě kū le.","Хаан гөлрөн зогтусаад, бас уйлж эхлэв.",1.0),
]
TITLE="Хамгийн сул баатар · 2"; END=("下集：魔王来了","Дараагийн анги: чөтгөрийн хаан ирлээ","未完待续","Үргэлжлэл бий")
def myhouse(roof=True):
    M=T(0,0,-7); box(M,0,3,0,9,6,4,"#f2d39a",.15)
    if roof: box(M,0,6.4,0,10,.9,4.8,"#b3453a",.25); box(M,0,7.2,0,7.6,.8,3.8,"#b3453a",.25)
    box(M,0,1.6,2.02,2.2,3.2,.15,"#7a4a30",.1)
    for x in (-3,3): box(M,x,3.4,2.02,1.8,1.8,.12,"#bfe6ff",.05); box(M,x,3.4,2.1,.12,1.8,.06,"#7a4a30",.02)
def bow(u,sp=5.0,ph=0): return 1.4*sm(.5-.5*math.cos(u*sp+ph))*1.0
def flame(M,u,n=70):
    fire(M,u,n,16*eo(u*2))
def shot_(i,u,d,t,mouth):
    fx={}; DRAW.clear(); sky=("#2f8fff","#cfeaff"); roll=0; fov=40; shake=0; s=sm(u/d)
    H=lambda M,**k: person(M,"hero",t,k.pop("mood","shock"),k.pop("mouth",0),**k)
    if i==0:
        field(t); myhouse(False)
        drop=eo((u-.5)/.35)
        dragon(T(0,-2+ (1-drop)*22,-8),t,mood="sad",flap=.4)
        H(T(3.6,0,3)@Rot('y',math.pi+.5),head=(-.35*drop,0,0))
        if u>.85: dust(T(0,0,-6),(u-.85)*1.4,34,"#d8c89a",10,4); shake=.8*math.exp(-(u-.85)*4)
        if u<1.5: e=mix((-14,5,26),(-9,7,25),eo(u/1.5)); a_=(0,6,-5); fov=46
        else: v=u-1.5; e=mix((8,3,17),(6,5,20),eo(v)); a_=(0,6.5,-4); fx["word"]=("咚！",(255,220,60),v,380)
    elif i==1:
        field(t); myhouse(False)
        dragon(T(0,-2,-8),t*.5,jaw=.3*mouth,mood="sad",flap=.15,droop=sm(u),tears=u>1.8)
        e=mix((5,9,18),(1,9,11),s); a_=(0,8,-4); fx["tint"]=((60,110,255),.08*sm(u))
    elif i==2:
        field(t); myhouse(False); dragon(T(0,-2,-8),t*.4,mood="wide",flap=.1)
        sh=math.sin(t*26)
        H(T(0,0,3),mouth=mouth,aL=(-1.0-sh*.4,1.3,1.4),aR=(1.0+sh*.4,1.3,1.4),head=(0,sh*.35,0),lean=1.3*eo((u-1.3)/.2),sweat=True)
        if u<1.3: e=mix((2,5,17),(0,4.8,12),back_(u*3)); a_=(0,4.3,3); roll=.1*math.sin(u*9); fx["word"]=("不不不！",(140,220,255),u-.05,400); fx["speed"]=.5
        else: v=u-1.3; e=mix((-10,4,13),(-7,4,16),eo(v)); a_=(0,3,3); shake=.4*math.exp(-v*6); fx["word"]=("对不起！",(255,230,40),v-.05,400)
    elif i==3:
        night=sm((u-.6)/.8)-sm((u-2.4)/.6)
        sky=("#0b1238","#2a3470") if night>.5 else (("#ff8a4a","#ffd9a0") if night>.1 else ("#2f8fff","#cfeaff"))
        field(t); myhouse(False)
        sp=6+u*2.5
        dragon(T(1.5,-2,-7),t,mood="sad",flap=.1,droop=.2+bow(u,sp,math.pi))
        H(T(-3.4,0,3)@Rot('y',1.0),mood="sleep",lean=bow(u,sp),head=(.1,0,0))
        an=u*2.2; board_pos=(math.cos(math.pi-an)*9,6+math.sin(math.pi-an)*9)
        add(CONE if False else rbox(1.6,1.6,1.6,.8),T(board_pos[0],board_pos[1]+2,-18),"#fff4b0" if night<.5 else "#e8ecff",0)
        e=mix((-13,7,22),(11,7,23),s); a_=(-.5,4.5,-2); fov=46
        n=int(1+u*u*14); fx["word"]=(f"×{n*7}",(255,255,255),u-.3,330)
    elif i==4:
        field(t); myhouse(True)
        g=sm(u/d); dragon(T(0,-1,0),t,jaw=.25*g,mood="wide",flap=.2+g)
        H(T(5,0,6)@Rot('y',math.pi+.7),head=(-.3,0,0),sweat=True)
        e=mix((-6,8,26),(-1,9,13),g); a_=mix((0,6,0),(0,9.5,1),g); fov=44; shake=.12*g
    elif i==5:
        field(t); myhouse(u<1.9)
        if u<1.9:
            g=eo(u/1.8); sh=math.sin(u*40)*.12*g
            dragon(T(sh,-1,4)@Rot('y',math.pi)@Rot('x',-.3*g),t,jaw=.2+.4*g,mood="wide",flap=1.5*g)
            e=mix((-13,7,20),(-10,10,18),g); a_=(0,8,2); fov=46; shake=.25*g
            fx["word"]=(("啊…" if u<.9 else "啊啊…"),(255,255,255),u-.1 if u<.9 else u-.9,370)
        else:
            v=u-1.9; rec=eo(v/.15)
            dragon(T(0,-1,4+rec*1.5)@Rot('y',math.pi)@Rot('x',.3*rec),t,jaw=.8,mood="angry",flap=2)
            flame(T(0,7.5,1)@Rot('y',math.pi),v); dust(T(0,0,-7),v*.9,44,"#ffb02e",14,8)
            e=mix((-16,8,16),(-21,10,22),eo(v)); a_=(0,5,-3); fov=50; shake=1.3*math.exp(-v*2.5); roll=.14*math.exp(-v*3)
            fx["flash"]=max(0,1-v*5); fx["impact"]=.1<v<.17; fx["word"]=("阿嚏！！！",(255,150,30),v-.15,360); sky=("#ff7a2a","#ffe08a"); fx["speed"]=max(0,1-v*.8)
    elif i==6:
        sky=("#6a6a80","#c8b8b0"); box(I,0,-1,-20,160,2,160,"#4a4040",.01,3)
        for k in range(46): box(I,rnd(k,1)*20-10,.3,rnd(k,2)*10-12,.5+rnd(k,3),.3+rnd(k,4)*.8,.6,("#2b2422","#3a2f2a","#14100e")[k%3],.15)
        box(I,-4,2,-7,.6,4,.6,"#1c1614",.1); box(I,4.4,1.3,-7,.6,2.6,.6,"#1c1614",.1)
        for k in range(16):
            v=(t*.35+rnd(k,7))%1; box(I,rnd(k,8)*14-7+v*2,v*11,-7,.5+v,.5+v,.5+v,"#8a8488",.3+v*.3)
        LOOK["soot"]=("#2b2b33","#201f26","#111111")
        person(I,"soot",t,"shock",0,aL=(-.3,0,.1),aR=(.3,0,.1),head=(0,math.sin(u*1.4)*.1,math.sin(u*3)*.05 if u>1.2 else 0))
        e=mix((0,5,9),(3,7,24),eo(u/d*1.2)); a_=(0,4,0)
        if u>1.4: fx["word"]=("……",(255,255,255),u-1.4,360)
    elif i==7:
        field(t)
        slide=eo(u/.35)
        person(T(-2.4-8*(1-slide),0,0)@Rot('y',.85),"king",t,"angry",mouth,aR=(.2,1.6+math.sin(t*14)*.2,.1),aL=(-.7,.2,1.4),lean=.15)
        H(T(2.8,0,0)@Rot('y',-.85),aL=(-.4,.2,.6),aR=(.4,.2,.6),lean=-.2,sweat=True)
        dust(T(-2.4,0,0),u*2,16,"#d8c89a",4,6)
        if u<1.4: e=mix((0,4,24),(0,4.5,19),eo(u)); a_=(0,4.5,0)
        else: v=u-1.4; e=mix((3,4,10),(2.4,4.6,8.5),back_(v*4)); a_=(-2,4.8,0); roll=-.13; shake=.2; fx["speed"]=.8; fx["word"]=("为什么？！",(255,80,60),v,390)
        fx["tint"]=((255,40,30),.06)
    elif i==8:
        field(t); person(T(-3.4,0,0)@Rot('y',.9),"king",t,"angry",0,aL=(-.7,.2,1.4),aR=(.7,.2,1.4))
        b=back_((u-.55)*3) if u>.55 else 0
        H(T(2.4,0,0)@Rot('y',-.9),mood="sleep",mouth=mouth,lean=1.45*b,aL=(-.2,.3*(1-b),.8*(1-b)),aR=(.2,.3*(1-b),.8*(1-b)))
        e=mix((6,4.5,17),(3,3.8,15),s); a_=(0,3.3,0)
        if u>.6: dust(T(2,0,0),(u-.6)*1.8,12,"#fff1d0",4,9)
    else:
        field(t)
        cry=u>1.5
        person(T(-1.8,0,2)@Rot('y',.35),"king",t,"sad" if cry else "shock",0,aL=(-.5,2.3 if cry else 0,1.9 if cry else .2),aR=(.5,2.3 if cry else 0,1.9 if cry else .2),head=(.2 if cry else 0,0,math.sin(t*9)*.08 if cry else 0))
        if cry:
            for sx in (-1,1):
                for k in range(12):
                    v=(t*1.7+k/12)%1; box(I,-1.8+sx*(.45+v*2.6),4.75+v*1.6-v*v*6.2,3,.22,.34,.22,"#62c8ff",.11)
        H(T(2.6,0,1)@Rot('y',-.6),lean=.2 if cry else 1.2*(1-sm(u)),aR=(.3,1.2 if cry else 0,.6))
        dragon(T(1,0,-9),t,jaw=.2,mood="sad",flap=.3,tears=cry)
        if u<1.5: e=mix((-1,5,9),(-1.6,4.8,8),eo(u)); a_=(-1.8,4.7,2); fx["word"]=("……",(255,255,255),u-.4,340)
        else: v=u-1.5; e=mix((-3,5,13),(7,11,33),eo(v/(d-1.5))); a_=mix((-1,4.5,1),(0,5.5,-4),eo(v)); fov=46; fx["word"]=("呜哇——！",(150,215,255),v,340)
    e=np.array(e,float); a_=np.array(a_,float)
    if shake:
        o=np.array([math.sin(t*71)+math.sin(t*43),math.sin(t*59+2)+math.sin(t*89),0])*.5*shake; e=e+o; a_=a_+o*.6
    return e,a_,math.radians(fov),roll,sky,fx
SFX=[("w",0,.4),("b",0,.85,1.6,45),("w",2,0),("w",2,1.3),("b",2,1.45,.7,100),("w",3,0),("d",3,1.5,.5),("d",3,2.2,.7),("w",5,1.75),("b",5,1.9,2.0,40),("b",5,2.05,1.6,60),("w",7,0),("w",7,1.4),("b",8,.75,.8,90),("d",9,.4,.6),("b",9,1.5,1.0,100)]
MUS=[((0,0),(1,0),120,C_,900),((1,0),(2,0),72,D_,600),((2,0),(3,0),168,B_,750),((3,0),(4,0),176,A_,700),((4,0),(5,1.9),140,[220,233,247,262,277,294,311,330],800),((6,0),(7,0),60,[330,262],500),((7,0),(8,0),170,C_,900),((9,1.5),None,80,D_,800)]
PICKS=[(0,.7),(0,2.0),(1,2.0),(2,.8),(2,2.0),(3,1.5),(4,2.0),(5,1.2),(5,2.2),(6,2.2),(7,.9),(7,2.0),(8,1.2),(9,.9),(9,2.4),(9,4.0),(3,2.8),(5,3.0)]
