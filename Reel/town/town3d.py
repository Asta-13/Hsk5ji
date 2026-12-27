import os, sys, math, subprocess, wave, numpy as np, moderngl
from PIL import Image, ImageDraw, ImageFont
src=open('town.py',encoding='utf8').read()
exec(src[:src.index('def head(')])   # мөрүүд L, pcm, mogu туслахууд
ctx=moderngl.create_standalone_context(backend='egl',require=330)
ctx.enable(moderngl.DEPTH_TEST)
SS=4
msaa=ctx.framebuffer([ctx.renderbuffer((W,H),4,samples=SS)],ctx.depth_renderbuffer((W,H),samples=SS))
out=ctx.framebuffer([ctx.renderbuffer((W,H),4)])
SM=2048; sdepth=ctx.depth_texture((SM,SM)); sfbo=ctx.framebuffer(depth_attachment=sdepth); sdepth.compare_func='<='; sdepth.repeat_x=sdepth.repeat_y=False
prog=ctx.program(vertex_shader='''#version 330
in vec3 p; in vec3 n; in vec2 uv; uniform mat4 M,VP,LVP; out vec3 wp,wn; out vec2 t; out vec4 lp;
void main(){ vec4 w=M*vec4(p,1); wp=w.xyz; wn=normalize(mat3(transpose(inverse(M)))*n); t=uv; lp=LVP*w; gl_Position=VP*w; }''',
fragment_shader='''#version 330
in vec3 wp,wn; in vec2 t; in vec4 lp; uniform vec3 col,eye,sun,sunc,skyc,fogc; uniform sampler2D tex; uniform sampler2DShadow sh; uniform int mode; out vec4 o;
void main(){
  vec3 c=col; vec3 N=normalize(wn); float a=1.0;
  if(mode==1||mode==2){ vec4 x=texture(tex,t); if(x.a<0.02) discard; if(mode==2){o=x;return;} c=mix(c,x.rgb,x.a); }
  if(mode==3){ vec2 g=fract(wp.xz)-0.5; float d=length(g); float rim=smoothstep(.34,.30,d)*smoothstep(.22,.28,d);
     c*=1.0+rim*dot(normalize(g+1e-4),-normalize(sun.xz))*0.22; if(d<.28) c*=1.06; }
  vec3 s=lp.xyz/lp.w*0.5+0.5; float lit=1.0;
  if(all(greaterThan(s.xy,vec2(0)))&&all(lessThan(s.xy,vec2(1)))){ lit=0.0; for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) lit+=texture(sh,vec3(s.xy+vec2(i,j)/2048.0,s.z-0.0025)); lit/=9.0; }
  float nl=max(dot(N,sun),0.0);
  vec3 amb=mix(vec3(.30,.27,.27),skyc,N.y*.5+.5);
  vec3 V=normalize(eye-wp); float spec=pow(max(dot(N,normalize(V+sun)),0.0),40.0)*.18*lit;
  float rimk=pow(1.0-max(dot(N,V),0.0),4.0)*.12;
  vec3 r=c*(amb+sunc*nl*lit)+spec+rimk*skyc;
  float f=clamp((length(wp-eye)-30.0)/80.0,0.0,1.0); r=mix(r,fogc,f);
  o=vec4(r,a); }''')
depth=ctx.program(vertex_shader='#version 330\nin vec3 p; uniform mat4 M,LVP; void main(){gl_Position=LVP*M*vec4(p,1);}',fragment_shader='#version 330\nvoid main(){}')
skyp=ctx.program(vertex_shader='#version 330\nin vec2 p; out float y; void main(){y=p.y*.5+.5; gl_Position=vec4(p,0.999,1);}',
  fragment_shader='#version 330\nin float y; uniform vec3 top,bot; out vec4 o; void main(){o=vec4(mix(bot,top,smoothstep(.45,1.0,y)),1);}')
skyv=ctx.vertex_array(skyp,[(ctx.buffer(np.array([-1,-1,3,-1,-1,3],'f4').tobytes()),'2f','p')])

# ---------- геометр ----------
def mesh(V):
    b=ctx.buffer(np.array(V,'f4').tobytes())
    return ctx.vertex_array(prog,[(b,'3f 3f 2f','p','n','uv')]), ctx.vertex_array(depth,[(b,'3f 20x','p')])
_B={}
def rbox(sx,sy,sz,r=.08,seg=4):
    """булан нь мөлгөр хайрцаг"""
    key=(sx,sy,sz,r)
    if key in _B: return _B[key]
    h=np.array([sx,sy,sz])/2; r=min(r,h.min()*.95); V=[]
    for ax in range(3):
        for sg in (1,-1):
            u,v=[(2,1),(0,2),(0,1)][ax]
            def axis(a):
                return [-h[a]+r*(1-math.cos(i/seg*math.pi/2)) for i in range(seg+1)][:-1]+[-h[a]+r,h[a]-r]+[h[a]-r*(1-math.cos(i/seg*math.pi/2)) for i in range(seg-1,-1,-1)]
            U=sorted(set(axis(u))); Vv=sorted(set(axis(v)))
            def pt(a,b):
                q=np.zeros(3); q[ax]=sg*h[ax]; q[u]=a; q[v]=b
                inner=np.clip(q,-h+r,h-r); d=q-inner; d/=np.linalg.norm(d); return [*(inner+d*r),*d,0,0]
            for i in range(len(U)-1):
                for j in range(len(Vv)-1):
                    a,b,c,d=pt(U[i],Vv[j]),pt(U[i+1],Vv[j]),pt(U[i+1],Vv[j+1]),pt(U[i],Vv[j+1]); V+= [a,b,c,a,c,d]
    _B[key]=mesh(V); return _B[key]
def quad():
    n=[0,0,1]; a,b,c,d=[-.5,-.5,0,*n,0,0],[.5,-.5,0,*n,1,0],[.5,.5,0,*n,1,1],[-.5,.5,0,*n,0,1]
    return mesh([a,b,c,a,c,d])
QUAD=quad()
def cyl(r0,r1,h,n=28):
    V=[]
    for i in range(n):
        a,b=2*math.pi*i/n,2*math.pi*(i+1)/n
        p=lambda an,r,y:[r*math.cos(an),y,r*math.sin(an),math.cos(an),(r0-r1)/h,math.sin(an),0,0]
        V+=[p(a,r0,0),p(b,r0,0),p(b,r1,h),p(a,r0,0),p(b,r1,h),p(a,r1,h)]
        for r,y,ny in ((r1,h,1),(r0,0,-1)):
            V+=[[0,y,0,0,ny,0,0,0],[r*math.cos(a),y,r*math.sin(a),0,ny,0,0,0],[r*math.cos(b),y,r*math.sin(b),0,ny,0,0,0]]
    return mesh(V)
CONE=cyl(1,0.01,1,4); BOWLM=cyl(.7,1.25,.9); DISC=cyl(1,1,.1); BALL={}
def T(x=0,y=0,z=0): m=np.eye(4); m[:3,3]=x,y,z; return m
def S(x,y,z): return np.diag([x,y,z,1.0])
def Rot(ax,a):
    c,s=math.cos(a),math.sin(a); m=np.eye(4); i,j={'x':(1,2),'y':(2,0),'z':(0,1)}[ax]; m[i,i]=m[j,j]=c; m[i,j]=-s; m[j,i]=s; return m
def rgb(h): return tuple(int(h[i:i+2],16)/255 for i in (1,3,5))
def tex(img):
    t=ctx.texture(img.size,4,img.transpose(Image.FLIP_TOP_BOTTOM).convert('RGBA').tobytes()); t.build_mipmaps(); t.filter=(moderngl.LINEAR_MIPMAP_LINEAR,moderngl.LINEAR); t.anisotropy=8; return t
DRAW=[]
def add(m,M,col="#ffffff",mode=0,t=None): DRAW.append((m,M,rgb(col),mode,t))
def box(M,x,y,z,sx,sy,sz,col,r=.08,mode=0): add(rbox(sx,sy,sz,r),M@T(x,y,z),col,mode)

_F={}
def face(mood,mouth):
    k=(mood,mouth)
    if k in _F: return _F[k]
    im=Image.new('RGBA',(400,400)); d=ImageDraw.Draw(im); K=(30,20,30,255)
    for x in (130,270):
        if mood=="sleep": d.arc((x-40,130,x+40,190),20,160,K,16)
        elif mood=="happy": d.arc((x-40,140,x+40,220),200,340,K,20)
        elif mood=="shock": d.ellipse((x-50,115,x+50,225),fill=(255,255,255,255),outline=K,width=10); d.ellipse((x-16,155,x+16,187),fill=K)
        else: d.ellipse((x-24,130,x+24,210),fill=K); d.ellipse((x-8,142,x+10,164),fill=(255,255,255,255))
    if mood=="shock": d.line((80,90,170,70),K,14); d.line((320,90,230,70),K,14)
    if mouth: d.ellipse((155,245,245,335),fill=(90,25,35,255),outline=K,width=8); d.ellipse((172,295,228,330),fill=(230,110,120,255))
    elif mood=="shock": d.arc((140,285,260,370),200,340,K,16)
    elif mood=="sleep": d.ellipse((180,270,220,305),fill=K)
    else: d.arc((120,200,280,320),25,155,K,18)
    _F[k]=tex(im); return _F[k]
LOOK={"hero":("#ff6a2b","#33477a","#2a2030"),"boss":("#f4f4f4","#3b3b48","#666666"),"mom":("#9b63d6","#4b3466","#5a3018"),"a":("#3fb98a","#3a3a44","#222222"),"b":("#e8527a","#32323c","#a0621f")}
SKIN="#ffc99a"
def avatar(M,kind,mood="n",mouth=0,arm=(0,0),walk=0):
    shirt,pants,hair=LOOK[kind]
    for sx,ph in ((-.5,1),(.5,-1)):
        L_=M@T(sx,2,0)@Rot('x',walk*ph); box(L_,0,-1,0,.96,2,.98,pants,.1); box(L_,0,-1.82,.08,1.0,.38,1.14,"#26232c",.12)
    box(M,0,3,0,2.0,2.0,1.05,shirt,.14)
    for sx,a in ((-1.5,arm[0]),(1.5,arm[1])):
        A=M@T(sx,3.75,0)@Rot('z',a); box(A,0,-.55,0,.96,1.6,.98,shirt,.14); box(A,0,-1.56,0,.9,.46,.92,SKIN,.14)
    hd=M@T(0,4.78,0)
    box(hd,0,0,0,1.55,1.5,1.45,SKIN,.42)
    add(QUAD,hd@T(0,-.04,.735)@S(1.32,1.32,1),SKIN,1,face(mood,mouth))
    if kind=="boss":
        add(rbox(1.3,.55,1.2,.2),hd@T(0,.95,0),"#ffffff"); box(hd,0,1.45,0,1.7,.75,1.55,"#ffffff",.34)
        box(M,0,2.75,.56,1.4,1.7,.1,"#d8392c",.04)
    else:
        box(hd,0,.68,-.06,1.72,.48,1.65,hair,.22); box(hd,0,.12,-.66,1.7,1.2,.42,hair,.18)
        if kind in("mom","b"):
            for sx in (-.82,.82): box(hd,sx,-.3,-.2,.3,1.7,1.0,hair,.14)
        else:
            box(hd,-.42,.62,.66,.75,.28,.34,hair,.12); box(hd,.35,.7,.66,.8,.2,.3,hair,.09)

def horse(M,mouth=0,t=0):
    c="#b8763f"; dk="#4a2a18"
    for x,z_ in ((-1.5,.55),(-1.5,-.55),(1.3,.55),(1.3,-.55)): box(M,x,1.0,z_,.55,2.0,.55,c,.12); box(M,x,.2,z_,.62,.4,.62,dk,.08)
    box(M,0,2.75,0,3.9,1.7,1.7,"#9b63d6",.35)
    N=M@T(1.7,3.2,0)@Rot('z',-.45); box(N,0,.9,0,.9,2.2,.95,c,.3); box(N,-.5,.9,0,.25,2.3,.6,dk,.1)
    Hd=M@T(2.75,5.0,0)@Rot('z',math.sin(t*2)*.05-.1)
    box(Hd,0,0,0,1.6,1.25,1.3,c,.38); box(Hd,.95,-.18,0,.95,.85,1.05,"#e0a874",.26)
    for z_ in (-.42,.42): box(Hd,-.35,.85,z_,.3,.65,.25,c,.1)
    add(QUAD,Hd@T(.15,.12,.66)@S(.62,.62,1),c,1,EYE); box(Hd,1.3,-.42-(.12 if mouth else 0),0,.4,.12,.9,"#5a1d20",.04)
    box(M,-2.05,2.6,0,.4,1.8,.45,dk,.18)
def eyetex():
    im=Image.new('RGBA',(200,200)); d=ImageDraw.Draw(im); d.ellipse((40,30,160,150),fill=(255,255,255),outline=(30,20,30),width=8); d.ellipse((80,70,125,115),fill=(30,20,30)); d.ellipse((60,125,95,195),fill=(120,200,255)); return tex(im)
EYE=eyetex()

def label(text,w,h,fg,bg,size):
    im=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(im); d.rounded_rectangle((0,0,w-1,h-1),40,fill=bg,outline=(30,20,30),width=10)
    d.text((w/2,h/2),text,font=F(CJK,size),fill=fg,anchor='mm'); return tex(im)
SHOPSIGN=label("阿明饺子店",1000,240,(255,226,138),(184,24,30,255),140)
def puff(text,size=150,col=(47,111,208)):
    im=Image.new('RGBA',(400,240)); ImageDraw.Draw(im).text((200,120),text,font=F(CJK,size),fill=col,anchor='mm',stroke_width=12,stroke_fill=(255,255,255)); return tex(im)
ZZZ=puff("Z"); DOTS=label("……",360,220,(40,30,50),(255,255,255,255),90); BZ=puff("z Z z",100); Q=puff("!?",170,(220,40,40))
def board(M,x,y,z,w,h,t): add(QUAD,M@T(x,y,z)@S(w,h,1),"#ffffff",2,t)

# ---------- орчин ----------
I=np.eye(4)
def ground(col="#8d9096"): box(I,0,-1,-10,120,2,120,col,.01,3)
def house(x,z_,w,h,col,roof):
    M=T(x,0,z_); box(M,0,h/2,0,w,h,4,col,.12); box(M,0,h+.35,0,w+.6,.7,4.6,roof,.2); box(M,0,h+1.0,0,w-.8,.7,3.6,roof,.2)
    for yy in np.arange(4.6,h-.8,2.6):
        for xx in (-w/4,w/4): box(M,xx,yy,2.02,1.3,1.5,.12,"#fff3c4",.05); box(M,xx,yy,2.1,.12,1.5,.06,roof,.02)
    box(M,0,1.6,2.02,1.6,3.2,.15,"#7a4a30",.1)
def tree(x,z_):
    M=T(x,0,z_); box(M,0,1.5,0,.8,3,.8,"#8a5a32"); box(M,0,4,0,3,2.4,3,"#3fa34d",.6); box(M,0,5.6,0,2,1.4,2,"#4cb85a",.45)
def town():
    ground(); box(I,0,.02,4,60,.1,6,"#5c5f68",.02)
    for x in range(-24,25,5): box(I,x,.09,4,2.4,.06,.35,"#f4d35e",.02)
    for x,w,h,c,r in ((-13,6,10,"#f2a365","#b3453a"),(-6,6,13,"#63c2bd","#2f6f6a"),(1,6,9,"#f4cf5d","#a5702a"),(8,6,12,"#b99ae0","#5e4590"),(15,6,10,"#8fd07a","#3f7a3a")): house(x,-13,w,h,c,r)
    for x in (-8.5,9.5): tree(x,-6)
def shop():
    ground("#a36a43"); box(I,0,7,-7,24,14,1,"#d9633f",.1); board(I,0,8.3,-6.3,9,2.16,SHOPSIGN)
    for x in (-5.2,5.2):
        box(I,x,7.6,-6,.12,2.2,.12,"#333333"); box(I,x,6.2,-6,1.3,1.5,1.3,"#ff3b30",.55)
    box(I,0,1.1,-3.2,12,2.2,1.2,"#7a4526",.12); box(I,0,2.3,-3.2,12.4,.3,1.6,"#c98a52",.1)
    for x in (-4.5,4.3): 
        for k in range(3): add(DISC,T(x,2.5+k*.45,-3.2)@S(.75,3.6,.75),"#e8c98a")
def room(night=False):
    ground("#b07a4c"); box(I,0,8,-8,26,16,1,"#2c3763" if night else "#8fb4d6",.1)
    box(I,-4.5,8,-7.4,4.6,5,.2,"#ffffff"); box(I,-4.5,8,-7.25,4,4.4,.1,"#101a3a" if night else "#9fe0ff")
    add(DISC,T(-3.6,9.2,-7.15)@Rot('x',math.pi/2)@S(.7,1,.7),"#fff2b0")
    box(I,-4.5,8,-7.15,.15,4.4,.1,"#ffffff"); box(I,4.8,6.5,-7,5,.3,1.4,"#6a4030")
    for k,c in enumerate(("#e8554a","#3fb98a","#f4cf5d","#4a7bd0")): box(I,3.2+k*.75,7.6,-7,.55,1.9,1,c)
def bowl(M):
    add(BOWLM,M,"#ffffff"); add(DISC,M@T(0,.86,0)@S(1.17,1,1.17),"#34407a"); add(cyl(1.02,1.1,.18),M@T(0,.42,0),"#2f6fd0"); board(M,0,1.7,0,2.2,1.3,BZ)

def lerp(a,b,u): u=u*u*(3-2*u); return np.array(a,float)*(1-u)+np.array(b,float)*u
def scene3d(shot,t,p,mouth,who):
    DRAW.clear(); hm=mouth if who=="H" else 0; bm=mouth if who=="B" else 0
    idle=math.sin(t*2.6); arm=(-.08-idle*.04,.08+idle*.04); sky=("#3f9cff","#cdeeff")
    cam=lambda e0,a0,e1=None,a1=None,u=p: (lerp(e0,e1 or e0,u),lerp(a0,a1 or a0,u))
    def av(x,z_,kind,yaw=0,y=0,**k):
        k.setdefault("arm",arm); avatar(T(x,y,z_)@Rot('y',yaw),kind,**k)
    if shot=="rule":
        town(); av(0,0,"hero",mood="happy"); av(-3.4,-3,"a",.3); av(3.4,-3,"b",-.3)
        e,a=cam((10,13,30),(0,4.4,0),(0,6.5,26),(0,3.6,0))
    elif shot=="quiet":
        town()
        for k,(x,kd) in enumerate(((-3.1,"a"),(0,"hero"),(3.1,"b"))):
            av(x,-1 if k!=1 else 0,kd,mood="happy" if k==1 else "shock",arm=(-.1,2.6+math.sin(t*9)*.3) if k==1 else arm)
            if k!=1: board(I,x,7.0+math.sin(t*3+k)*.15,0,2.4,1.45,DOTS)
        e,a=cam((-5,7,29),(0,3.6,0),(2,6,26),(0,3.6,0))
    elif shot=="study":
        room(); av(0,0,"hero",mood="happy",arm=(-.1,.1+min(1,p*3)*2.3))
        e,a=cam((4,6.5,19),(0,4.2,0),(0,5.6,15),(0,4.2,0))
    elif shot=="hungry":
        town(); sw=math.sin(t*7)*.5; av(0,lerp(-6,0,min(1,p*1.4)),"hero",mood="happy",walk=sw if p<.7 else 0,arm=(-sw*.6-.1,sw*.6+.1) if p<.7 else arm)
        e,a=cam((6,6.5,18),(0,4.2,0),(1,5.4,15),(0,4.2,0))
    elif shot=="order":
        shop(); av(-2.3,0,"hero",.5,mood="happy",mouth=hm,arm=(-.1,1.5+math.sin(t*8)*.2)); av(2.6,-1,"boss",-.45,mood="shock" if p>.6 else "n")
        e,a=cam((-6,7.5,27),(0,4.2,0),(-1,6.4,24.5),(0,4.2,0))
    elif shot=="serve":
        shop(); u=min(1,p*2.5); av(0,-1.2,"boss",mood="sleep" if p>.4 else "n",mouth=bm,arm=(.45,-.45))
        bowl(T(0,lerp(1.5,2.5,u),lerp(-1,1.6,u)))
        e,a=cam((0,7,19),(0,3.6,0),(2.5,5.5,14),(0,3.5,0))
    elif shot=="sleep":
        room(True); box(I,0,.55,0,9,1.1,3.6,"#5d6fc4",.4); box(I,-3.4,1.4,0,1.8,.6,2.6,"#ffffff",.28)
        avatar(T(2.9,2.55,.6)@Rot('z',math.pi/2)@Rot('y',0),"hero",mood="sleep",arm=(-.05,.05))
        box(I,1.6,2.35,.5,5.2,2.6,3.4,"#ff7a9c",.8); box(I,-.9,2.35,.5,.4,2.7,3.5,"#ffffff",.15)
        for k in range(3):
            u=(t*.5+k/3)%1; board(I,-2.6+u*2.6,3.2+u*4,1,1.2+u*1.6,.75+u,ZZZ)
        e,a=cam((-5,9,24),(-.2,2.8,0),(-2,7.5,19),(-.8,2.8,0))
        sky=("#0b1238","#24306a")
    elif shot=="wake":
        room(); j=abs(math.sin(t*9))*.35*(p<.5); av(0,0,"hero",y=j,mood="shock",arm=(-2.3,2.3))
        e,a=cam((0,5.5,17),(0,4.3,0),(0,5,11.5),(0,4.5,0),min(1,p*1.6))
    elif shot=="callmom":
        room(); av(-2.4,0,"hero",.55,mood="happy",mouth=hm,arm=(-.1,1.7+math.sin(t*10)*.3))
        if p<.78: av(2.4,0,"mom",-.55,mood="happy" if p<.5 else "shock")
        else:
            for k in range(22):
                an=k*2.39; r=(p-.78)*16+ (k%3)*.4; box(I,2.4+math.cos(an)*r*.8,3+math.sin(an)*r,(k%5)*.3,1.2,1.2,1.2,("#ffffff","#ffe27a","#d8c4ff")[k%3],.5)
        e,a=cam((5,7.5,27),(0,3.8,0),(0,6.2,24),(0.2,3.8,0))
    elif shot=="horse":
        town(); box(I,0,.1,0,26,.2,12,"#62b84a",.02,3)
        for k in range(18): box(I,(k*3.7)%14-7,.5,(k*2.3)%5-1,.18,.7,.18,"#2f8f35",.05)
        av(-3.6,1,"hero",.6,mood="shock",arm=(-.3,.3)); horse(T(.6,0,-.3)@Rot('y',-.35)@S(.95,.95,.95),0,t)
        e,a=cam((3.5,6,16),(2.4,4.2,0),(-1,7.5,28),(.4,3.8,0),min(1,p*1.3))
    return e,a,sky

def persp(f,asp,n=1,fa=200):
    k=1/math.tan(f/2); return np.array([[k/asp,0,0,0],[0,k,0,0],[0,0,(fa+n)/(n-fa),2*fa*n/(n-fa)],[0,0,-1,0]])
def look(e,a):
    f=a-e; f/=np.linalg.norm(f); s=np.cross(f,(0,1,0)); s/=np.linalg.norm(s); u=np.cross(s,f)
    m=np.eye(4); m[0,:3]=s; m[1,:3]=u; m[2,:3]=-f; return m@T(*(-e))
def ortho(r,n,f): return np.array([[1/r,0,0,0],[0,1/r,0,0],[0,0,-2/(f-n),-(f+n)/(f-n)],[0,0,0,1]])
SUN=np.array([.45,.75,.55]); SUN/=np.linalg.norm(SUN)
LVP=ortho(17,1,90)@look(SUN*40+np.array([0,3,-3]),np.array([0,3.0,-3]))
def mb(m): return m.T.astype('f4').tobytes()
def render(shot,t,p,mouth,who):
    e,a,sky=scene3d(shot,t,p,mouth,who); night=shot=="sleep"
    sfbo.use(); sfbo.clear(depth=1.0); depth['LVP'].write(mb(LVP))
    for m,M,c,mode,tx in DRAW:
        if mode!=2 and m is not QUAD: depth['M'].write(mb(M)); m[1].render()
    msaa.use(); msaa.clear(0,0,0,1,depth=1.0)
    ctx.disable(moderngl.DEPTH_TEST); skyp['top'].value=rgb(sky[0]); skyp['bot'].value=rgb(sky[1]); skyv.render(); ctx.enable(moderngl.DEPTH_TEST)
    prog['VP'].write(mb(persp(math.radians(38),W/H)@look(e,a))); prog['LVP'].write(mb(LVP)); prog['eye'].value=tuple(e); prog['sun'].value=tuple(SUN)
    prog['sunc'].value=(.42,.48,.75) if night else (.80,.74,.64); prog['skyc'].value=(.34,.38,.62) if night else (.55,.62,.74); prog['fogc'].value=rgb(sky[1])
    sdepth.use(1); prog['sh'].value=1; prog['tex'].value=0
    for m,M,c,mode,tx in sorted(DRAW,key=lambda d:d[3]==2):
        if tx: tx.use(0)
        if mode in(1,2): ctx.enable(moderngl.BLEND)
        else: ctx.disable(moderngl.BLEND)
        prog['M'].write(mb(M)); prog['col'].value=c; prog['mode'].value=mode; m[0].render()
    ctx.copy_framebuffer(out,msaa)
    return Image.frombytes('RGBA',(W,H),out.read(components=4)).transpose(Image.FLIP_TOP_BOTTOM)

# ---------- 2D давхарга ----------
def cap(line):
    who,zh,py,mn=line[:4]; ov=Image.new("RGBA",(W,H)); d=ImageDraw.Draw(ov); rows=[]
    zc={"H":(255,226,60),"B":(120,240,255),"N":(255,255,255)}[who]
    for font,text,c,sep,gap,sw in ((F(CJK,82),zh,zc,"",102,11),(F(LAT,38),py,(235,235,245)," ",52,6),(F("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",46),mn,(255,255,255)," ",62,8)):
        rows+=[(font,l,c,gap,sw) for l in wrap(d,text,font,940,sep)]
    y=1530-sum(r[3] for r in rows)/2
    for font,l,c,gap,sw in rows: d.text((540,y+gap/2),l,font=font,fill=c,anchor="mm",stroke_width=sw,stroke_fill=(20,14,24)); y+=gap
    return ov
def overlay(im,shot,t,p):
    pop=min(1,.6+p*4)
    def c(img,y,a=0,s=1.0,u=0): put(im,img,540,y,s*min(1,.55+(p-u)*5),a)
    if shot=="rule": c(RULE,500,math.sin(t*2)*1.5,.9)
    elif shot=="study": c(card(620,220,[("汉语 第 3 天",142,84,"#b3121f")]),430)
    elif shot=="hungry" and p>.35: c(WANT,500,0,.9,.35)
    elif shot=="order" and p>.35: c(SAID,265,0,.9,.35)
    elif shot=="sleep" and p>.55: c(YEARS,470,0,1,.55)
    elif shot=="wake": c(card(600,240,[("饿！！！",165,120,"#b3121f")]),430,math.sin(t*30)*3)
    elif shot=="callmom" and p>.3 and p<.8: c(SAID2,400,0,.95,.3)
    if shot in("callmom","horse"):
        k=max(0,(p-.78)*4.5) if shot=="callmom" else max(0,1-p/.22)
        if k>0: im.alpha_composite(Image.new("RGBA",(W,H),(255,255,255,int(255*min(1,k)))))
def frame(i,t,p,mouth,sub,n):
    l=L[i]; im=render(l[4],t,p,mouth,l[0]); overlay(im,l[4],t,p); im.alpha_composite(sub)
    if n<80: title(im,min(1,(80-n)/20),"在这个镇上","Энэ хотод · 1",150)
    return im
def main():
    if "preview" in sys.argv:
        os.makedirs("pv3",exist_ok=True)
        for i,l in enumerate(L): frame(i,3+i,.65,0,cap(l),0 if i==0 else 99).convert("RGB").save(f"pv3/{i:02d}.png")
        subprocess.run("ffmpeg -v error -y -pattern_type glob -i 'pv3/*.png' -vf scale=360:-1,tile=5x2 -frames:v 1 preview3.jpg",shell=True,check=True); return
    enc=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-crf","23","-preset","veryfast","-pix_fmt","yuv420p","v.mp4"],stdin=subprocess.PIPE)
    audio=[]; n=0; hits=[]
    for i,line in enumerate(L):
        v=pcm(f"voices/ep1/{i+1:02d}.wav"); talk=math.ceil(len(v)/SPF); total=talk+int(line[5]*FPS)
        a=np.zeros(total*SPF); a[:len(v)]=v; audio.append(a); sub=cap(line)
        if line[4] in("order","callmom","horse"): hits.append(n/FPS)
        for k in range(total):
            op=int(k<talk and np.abs(a[k*SPF:(k+1)*SPF]).max()>2500 and (k//3)%2==0)
            im=frame(i,n/FPS,k/total,op,sub,n); enc.stdin.write(im.convert("RGB").tobytes()); n+=1
    end=Image.blend(im,BLACK,.75)
    for k in range(75):
        im=end.copy(); a_=min(1,k/10); title(im,a_,"下集：变回来！","Ээжийг яаж буцааж хүн болгох вэ?",800); title(im,a_,"学中文","asta-13.github.io/Hsk5ji",1300)
        enc.stdin.write(im.convert("RGB").tobytes()); audio.append(np.zeros(SPF))
    enc.stdin.close(); assert enc.wait()==0
    x=np.concatenate(audio); t=np.arange(len(x))/SR
    for c,fs in enumerate(((261.6,329.6,392),(220,261.6,329.6),(174.6,220,261.6),(196,246.9,293.7))):
        env=np.clip(1-np.abs(((t/2.4-c)%4)-.5)*1.6,0,1); x=x+sum(np.sin(2*np.pi*f*t) for f in fs)*220*env
    for at in hits:
        at0=int(at*SR); u=np.arange(int(.6*SR))/SR; s=(np.sin(2*np.pi*880*u)+np.sin(2*np.pi*1320*u))*2400*np.exp(-u*7); x[at0:at0+len(u)]+=s[:len(x[at0:at0+len(u)])]
    with wave.open("a.wav","wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(x,-32000,32000).astype("<i2").tobytes())
    subprocess.run(["ffmpeg","-v","error","-y","-i","v.mp4","-i","a.wav","-c:v","copy","-c:a","aac","-shortest","-movflags","+faststart","town-1.mp4"],check=True)
    os.remove("v.mp4"); os.remove("a.wav"); print(round(len(x)/SR,1))
main()
