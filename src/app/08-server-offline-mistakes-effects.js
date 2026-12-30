  /* ---------- server mode (Supabase) ---------- */
  async function fetchAll(mk){var out=[],i=0,n=0;for(;;){var x=await mk().range(i,i+999);if(x.error)throw x.error;var d=x.data||[];out=out.concat(d);if(!d.length||++n>300)break;i+=d.length}return out}
  /* Бүх хүсэлтийг ЗЭРЭГ илгээнэ (өмнө нь ~14 дараалсан хүсэлт байсан → удаан) */
  async function refreshLoad(){
    if(!sb||!uid)return null;
    try{
      return await Promise.all([
        fetchAll(function(){return sb.from('profiles').select('*').order('id')}),
        sb.from('hsk_edits').select('*'),
        sb.from('gram_edits').select('*'),
        sb.from('classes').select('*'),
        sb.from('class_members').select('*'),
        sb.from('tasks').select('*').order('created_at'),
        sb.from('task_done').select('*'),
        sb.from('site').select('notice').eq('id','cfg').maybeSingle()
      ]);
    }catch(e){return null}
  }
  function refreshApply(r){
    if(!r)return;
    var rows=r[0],he=r[1],ge=r[2],c1=r[3],c2=r[4],c3=r[5],c4=r[6],s=r[7];
    if(!he.error){HSKED={};(he.data||[]).forEach(function(x){HSKED[x.h]={p:x.p,m:x.m}})}
    if(!ge.error){GRAMED={};(ge.data||[]).forEach(function(x){GRAMED[x.k]={l:x.l,m:x.m,z:x.z,t:x.t,deleted:!!x.deleted}})}
    if(!c1.error&&!c2.error&&!c3.error&&!c4.error)CL={classes:c1.data||[],members:c2.data||[],tasks:c3.data||[],done:c4.data||[]};
    P={};CFG.hidden={};
    rows.forEach(function(x){P[x.id]=Object.assign({},x.data||{},{nick:x.nick});if(x.hidden)CFG.hidden[x.id]=1});
    if(!s.error)CFG.notice=(s.data&&s.data.notice)||'';
  }
  async function refresh(){
    var r=await refreshLoad();if(!r)return;
    try{refreshApply(r);renderAll()}catch(e){}
  }
  /* ---- сүүлийн мэдээллийн хуулбар: дараагийн нээлт хүлээлгүй шууд гарна ---- */
  var SNAPK='hsk-snap-';
  function saveSnap(){
    if(mode!=='db'||!uid)return;
    try{localStorage.setItem(SNAPK+uid,JSON.stringify({v:1,S:S,owner:isOwner,P:P,CL:CL,CFG:CFG,HSKED:HSKED,GRAMED:GRAMED,login:loginName}))}catch(e){}
  }
  function readSnap(id){try{var j=JSON.parse(lget(SNAPK+id)||'null');return j&&j.v===1&&j.S?j:null}catch(e){return null}}
  function applySnap(user,j){
    uid=user.id;loginName=j.login||(user.email||'').split('@')[0];showEmail(user.email);mode='db';needAuth=false;
    S=j.S;isOwner=!!j.owner;
    if(j.P)P=j.P;if(j.CL)CL=j.CL;if(j.CFG)CFG=j.CFG;if(j.HSKED)HSKED=j.HSKED;if(j.GRAMED)GRAMED=j.GRAMED;
  }
  function peekUser(){
    try{var k='sb-'+SBCFG.url.split('//')[1].split('.')[0]+'-auth-token',j=JSON.parse(lget(k)||'null');
      return (j&&j.user&&j.user.id)?j.user:((j&&j.currentSession&&j.currentSession.user)||null)}catch(e){return null}
  }
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')saveSnap()});
  window.addEventListener('pagehide',saveSnap);

  /* ---------- Offline: интернэтгүй үед хийсэн өөрчлөлтийг сервер рүү буцааж илгээх ---------- */
  async function pushLocal(){
    if(!sb||!uid||mode!=='db'||lget('hsk-unsynced-'+uid)!=='1')return false;
    try{
      var r={id:uid,nick:S.profile.nick,data:Object.assign({},S.profile,{chk:S.chk,act:S.act}),updated_at:new Date().toISOString()};
      var x=await sb.from('profiles').upsert(r);if(x.error)throw x.error;
      var all=wordsArr().map(wRow);
      for(var k=0;k<all.length;k+=200){x=await sb.from('words').upsert(all.slice(k,k+200));if(x.error)throw x.error}
      lset('hsk-unsynced-'+uid,'0');return true;
    }catch(e){return false}
  }
  window.addEventListener('offline',function(){toast(T('netOff'),'sleep')});
  window.addEventListener('online',function(){pushLocal().then(function(ok){if(ok)toast(T('netOn'),'cheer')})});
  async function startSession(user,bg){
    uid=user.id;loginName=(user.email||'').split('@')[0];showEmail(user.email);mode='db';needAuth=false;
    var res=await Promise.all([
      sb.from('profiles').select('*').eq('id',uid).maybeSingle(),
      fetchAll(function(){return sb.from('words').select('*').eq('uid',uid).order('id')}),
      sb.from('admins').select('uid').eq('uid',uid).maybeSingle(),
      refreshLoad()
    ]);
    var pr=res[0],ws=res[1],a=res[2];
    if(pr.error)throw pr.error;
    if(pr.data){
      var d=Object.assign({},pr.data.data||{});
      S={profile:d,words:{},chk:d.chk||{},act:d.act||{}};delete d.chk;delete d.act;d.nick=pr.data.nick||d.nick;
      ws.forEach(function(w){S.words[w.id]={id:w.id,l:w.l,h:w.h,p:w.p||'',m:w.m,e:w.e||'',d:w.d,box:w.box||0,due:w.due}});
    }else if(S.profile.nick){
      createProfile();
      var all=wordsArr().map(wRow);
      for(var k=0;k<all.length;k+=200){(function(ch){q(async function(){var x=await sb.from('words').upsert(ch);if(x.error)throw x.error})})(all.slice(k,k+200))}
      lset('hsk-v3','');
    }else{S={profile:{},words:{},chk:{},act:{}}}
    isOwner=!!a.data;
    await premLoad();
    try{refreshApply(res[3])}catch(e){}
    renderTasks();renderAll();
    if(!bg){startDeck();showTab('today');hashTab()}
    saveSnap();
  }
  function emailOf(l){return l.toLowerCase()+'@hskapp.mn'}
  function showEmail(e){var el=$('acCur');if(!el)return;var fake=!e||/@hskapp\.mn$/i.test(e);el.textContent=fake?T('accNone',{n:(e||'').split('@')[0]}):T('accCur',{e:e});el.style.color=fake?'var(--bad)':''}
  function speak(t,cb){
    if(!window.speechSynthesis){toast(T('speakErr'),'oops');return}
    var vs=speechSynthesis.getVoices(),v=vs.filter(function(x){return /^zh/i.test(x.lang)})[0];
    if(!window.HSKVoice&&vs.length&&!v){toast(T('speakErr'),'oops');return}
    var u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';u.rate=spRate();if(v)u.voice=v;
    if(cb){u.onend=cb;u.onerror=cb}
    speechSynthesis.cancel();speechSynthesis.speak(u);
  }
  function spRate(){return lget('hsk-rate')==='slow'?.55:.85}
  function slowSync(){var on=lget('hsk-rate')==='slow';document.querySelectorAll('[data-slow]').forEach(function(b){b.setAttribute('aria-pressed',on?'true':'false')})}
  var PQ=null;
  function pqStop(){PQ=null;try{speechSynthesis.cancel()}catch(e){}document.querySelectorAll('[data-playq]').forEach(function(b){b.textContent=T('lsPlay')})}
  function pqPlay(sel,btn){
    if(PQ){pqStop();return}
    var list=Array.prototype.slice.call(document.querySelectorAll(sel+' [data-speak]')).slice(0,25).map(function(b){return b.dataset.speak});
    if(!list.length)return;
    var my=PQ={i:0};btn.textContent=T('lsStop');
    (function step(){if(PQ!==my)return;if(my.i>=list.length){pqStop();return}
      speak(list[my.i++],function(){setTimeout(step,700)})})();
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-slow]');if(b){lset('hsk-rate',lget('hsk-rate')==='slow'?'normal':'slow');slowSync();return}
    b=e.target.closest('[data-playq]');if(b)pqPlay(b.dataset.playq,b)
  });
  document.addEventListener('click',function(e){var b=e.target.closest('[data-speak]');if(b)speak(b.dataset.speak)});
  /* ---------- mistakes + favorites (saved in the profile) ---------- */
  var missDirty=false;
  function addD(n){var d=new Date();d.setDate(d.getDate()+n);return iso(d)}
  function missDue(){var m=(S.profile&&S.profile.miss)||{};return Object.keys(m).filter(function(h){return !m[h].nx||m[h].nx<=TODAY})}
  function missMap(){if(!S.profile.miss)S.profile.miss={};return S.profile.miss}
  function favMap(){if(!S.profile.fav)S.profile.fav={};return S.profile.fav}
  function isFav(h){return !!(S.profile.fav&&S.profile.fav[h])}
  function missAdd(w){
    if(!hasProfile()||!w||!w.h)return;var m=missMap(),o=m[w.h]||{n:0};
    m[w.h]={p:w.p||o.p||'',m:w.m||o.m||'',n:(o.n||0)+1,ok:0,t:TODAY,nx:addD(1)};missDirty=true;
    var ks=Object.keys(m);if(ks.length>300){ks.sort(function(a,b){return String(m[a].t).localeCompare(String(m[b].t))});delete m[ks[0]]}
  }
  function missOk(h){
    if(!hasProfile()||!S.profile.miss||!S.profile.miss[h])return;var o=S.profile.miss[h];o.ok=(o.ok||0)+1;
    if(o.ok>=2)delete S.profile.miss[h];else o.nx=addD(3);missDirty=true;
  }
  function missFlush(){if(missDirty){missDirty=false;pPatch({miss:S.profile.miss||{},fav:S.profile.fav||{},srs:S.profile.srs||{}})}}
  function favToggle(h){
    if(!hasProfile()){toast(T('lsNeedProfile'),'think');return}
    var f=favMap();if(f[h])delete f[h];else{var hit=hskLookup(h);f[h]={p:hP(h,hit&&hit.p),m:hM(h),t:TODAY}}
    pPatch({fav:f});renderHsk();renderLs();
  }
  var lsTab='miss';
  function renderLs(){
    if(!$('lsList'))return;
    var ms=missMap(),fs=favMap(),mk=Object.keys(ms),fk=Object.keys(fs);
    $('lsTabs').innerHTML='<button class="chip" type="button" data-lst="miss" aria-pressed="'+(lsTab==='miss')+'">'+esc(T('lsMiss'))+'<small>'+mk.length+'</small></button><button class="chip" type="button" data-lst="fav" aria-pressed="'+(lsTab==='fav')+'">'+esc(T('lsFav'))+'<small>'+fk.length+'</small></button>';
    var ks=lsTab==='miss'?mk:fk,mp=lsTab==='miss'?ms:fs;
    ks.sort(function(a,b){if(lsTab==='miss'&&(mp[b].n||0)!==(mp[a].n||0))return(mp[b].n||0)-(mp[a].n||0);return String(mp[b].t).localeCompare(String(mp[a].t))});
    $('lsList').innerHTML=ks.map(function(h){var x=mp[h],m=hM(h)||x.m;
      return '<div class="w wc'+(x.l?' lv'+x.l:'')+'"><span class="h" lang="zh">'+esc(h)+'</span><span><span class="p">'+tonePy(x.p||'')+'</span>'+(lsTab==='miss'&&x.n>1?' <span class="badge">'+(x.n>=4?'🔥 ':'')+'×'+x.n+'</span>':'')+'<br><span class="m">'+esc(m)+'</span>'+partsHint(h)+'</span><span class="wca">'+
        '<button class="btn small ghost" type="button" data-speak="'+esc(h)+'" aria-label="Audio">🔊</button> '+
        (lsTab==='fav'?'<button class="btn small ghost star" type="button" data-fav="'+esc(h)+'" aria-label="Favorite">★</button>':'<button class="btn small ghost" type="button" data-missdel="'+esc(h)+'" aria-label="Remove">✕</button>')+'</span></div>'
    }).join('')||'<div class="empty">'+esc(T(lsTab==='miss'?'lsEmptyMiss':'lsEmptyFav'))+'</div>';
    $('lsPractice').hidden=!ks.length;
    slowSync();
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-lst]');if(b){lsTab=b.dataset.lst;renderLs();return}
    b=e.target.closest('[data-missdel]');if(b){delete missMap()[b.dataset.missdel];missDirty=true;missFlush();renderLs();return}
    b=e.target.closest('[data-fav]');if(b){favToggle(b.dataset.fav);return}
    if(e.target.closest('#lsPractice')){
      var mp=lsTab==='miss'?missMap():favMap(),ks=Object.keys(mp);if(!ks.length)return;
      var src=ks.map(function(h){return {h:h,p:mp[h].p||'',m:hM(h)||mp[h].m||''}}).filter(function(x){return x.m});
      if(!src.length)return;showTab('play');startGame('mean',src,'list');
    }
  });
  /* ---------- games, XP, streak, word of the day ---------- */
  var GM=null,DAYL=null;
  function shuf(a){return a.slice().sort(function(){return Math.random()-.5})}
  function mn(m){return String(m).split(/[,;(]/)[0].trim()}
  function weekXp(d){var lim=iso(new Date(today.getTime()-6*864e5)),t=0;Object.keys(d||{}).forEach(function(k){if(k>=lim)t+=d[k]});return t}
  function streakNow(){var p=S.profile||{},y=iso(new Date(today.getTime()-864e5));return p.sd===TODAY||p.sd===y?(p.streak||0):0}
  /* ---------- Эффект: confetti + богино дуу (milestone үед) ---------- */
  var fxAC=null,fxRaf=0;
  function fxOn(){return lget('hsk-fx')!=='0'}
  function fxTone(notes){
    if(!fxOn())return;
    try{
      var C=window.AudioContext||window.webkitAudioContext;if(!C)return;
      fxAC=fxAC||new C();if(fxAC.state==='suspended')fxAC.resume();
      var t=fxAC.currentTime;
      notes.forEach(function(f,i){
        var o=fxAC.createOscillator(),g=fxAC.createGain(),s=t+i*.12;
        o.type='sine';o.frequency.value=f;
        g.gain.setValueAtTime(0.0001,s);g.gain.linearRampToValueAtTime(.12,s+.02);g.gain.exponentialRampToValueAtTime(.001,s+.26);
        o.connect(g);g.connect(fxAC.destination);o.start(s);o.stop(s+.3);
      });
    }catch(e){}
  }
  function fxConfetti(n){
    if(!fxOn())return;
    try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return}catch(e){}
    var old=document.getElementById('fxCv');if(old)old.remove();cancelAnimationFrame(fxRaf);
    var cv=document.createElement('canvas'),W=cv.width=innerWidth,H=cv.height=innerHeight,cx=cv.getContext('2d');
    cv.id='fxCv';cv.setAttribute('aria-hidden','true');
    cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    document.body.appendChild(cv);
    var cols=['#C23B22','#1F3F8F','#2E7D4F','#E0A526','#8FAAF0','#E5654C'],ps=[];
    for(var i=0;i<n;i++)ps.push({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*11,vy:-Math.random()*11-3,w:5+Math.random()*6,h:8+Math.random()*8,r:Math.random()*6.3,vr:(Math.random()-.5)*.4,c:cols[i%cols.length]});
    var t0=Date.now();
    (function step(){
      var el=Date.now()-t0;cx.clearRect(0,0,W,H);
      ps.forEach(function(q){q.vy+=.28;q.vx*=.99;q.x+=q.vx;q.y+=q.vy;q.r+=q.vr;
        cx.save();cx.globalAlpha=Math.max(0,1-el/2200);cx.translate(q.x,q.y);cx.rotate(q.r);cx.fillStyle=q.c;cx.fillRect(-q.w/2,-q.h/2,q.w,q.h);cx.restore()});
      if(el<2200)fxRaf=requestAnimationFrame(step);else cv.remove();
    })();
  }
  function fxWin(kind){
    if(kind==='big'){fxConfetti(150);fxTone([523,659,784,1047])}
    else{fxConfetti(60);fxTone([659,880])}
  }
  (function(){var b=document.getElementById('fxTog');if(!b)return;
    b.setAttribute('aria-pressed',fxOn()?'true':'false');
    b.addEventListener('click',function(){var on=!fxOn();lset('hsk-fx',on?'1':'0');b.setAttribute('aria-pressed',on?'true':'false');if(on)fxWin('small')});
  })();
  function addXp(n){
    var p=S.profile,y=iso(new Date(today.getTime()-864e5)),st=p.sd===TODAY?(p.streak||1):(p.sd===y?(p.streak||0)+1:1);
    var oldLv=Math.floor(Math.sqrt((p.xp||0)/20))+1;
    if(p.sd!==TODAY&&st>0&&st%7===0){n+=50;toast(T('streakBonus',{n:st}),'cheer');fxWin('big')}
    var xd=Object.assign({},p.xpd||{}),old=iso(new Date(today.getTime()-21*864e5));
    Object.keys(xd).forEach(function(k){if(k<old)delete xd[k]});xd[TODAY]=(xd[TODAY]||0)+n;
    var patch={xp:(p.xp||0)+n,xpd:xd,streak:st,sd:TODAY};Object.assign(p,patch);pPatch(patch);renderPlay();
    var newLv=Math.floor(Math.sqrt(patch.xp/20))+1;
    if(newLv>oldLv){fxWin('big');toast(T('lvUp',{n:newLv}),'cheer')}
  }
  function renderPlay(){
    if(!$('plLvl'))return;
    renderPlLv();
    var ok=hasProfile();$('dayCard').hidden=!ok;if(!ok)return;
    var p=S.profile||{},xp=p.xp||0,lv=Math.floor(Math.sqrt(xp/20))+1,b=20*(lv-1)*(lv-1),n=20*lv*lv;
    $('plLvl').textContent='Lv '+lv;$('plXp').textContent=xp+' / '+n+' XP';
    $('plXpBar').style.width=Math.round((xp-b)*100/(n-b))+'%';$('plStreak').textContent='🔥 '+streakNow()+' '+T('days');
    if(!DAYL){DAYL=[];LEVELS.forEach(function(l){(HR()[l]||'').split(',').forEach(function(it){var a=it.split('|');if(hM(a[0]))DAYL.push(a)})})}
    if(DAYL.length){var a=DAYL[(Math.floor(today.getTime()/864e5)*7919)%DAYL.length];
      $('dayBody').innerHTML='<div class="w" style="background:var(--surface)"><span class="h" lang="zh">'+esc(a[0])+'</span><span><span class="p">'+esc(hP(a[0],a[1]))+'</span><br><span class="m">'+esc(hM(a[0]))+'</span></span><span><button class="btn small ghost" type="button" data-speak="'+esc(a[0])+'">🔊</button> <button class="btn small ghost" type="button" data-write="'+esc(a[0])+'">✍</button></span></div>'}
  }
  function gPool(){
    var by={},mine=[];
    wordsArr().forEach(function(w){
      if(!w.h||!w.m||by[w.h])return;
      var x={h:w.h,p:w.p||'',m:w.m,l:w.l||((hskLookup(w.h)||{}).l)||0,mine:1};
      by[w.h]=x;mine.push(x);
    });
    gLevels().forEach(function(l){(HR()[l]||'').split(',').forEach(function(it){
      var a=it.split('|'),h=a[0],m=hM(h);if(h&&m&&!by[h])by[h]={h:h,p:hP(h,a[1]),m:m,l:l};
    })});
    return {all:Object.keys(by).map(function(h){return by[h]}),mine:mine};
  }
  /* Алдаа болон давтах хугацаа болсон үгсийг тоглоомын эхэнд илүү олон гаргана. */
  function gSelect(pool,limit){
    var miss=hasProfile()?(S.profile.miss||{}):{},due={},fav=hasProfile()?(S.profile.fav||{}):{},srs={};
    if(hasProfile()){
      missDue().forEach(function(h){due[h]=100+Math.min(20,(miss[h]&&miss[h].n)||0)});
      srsDue().forEach(function(h){due[h]=Math.max(due[h]||0,70)});
      Object.keys(fav).forEach(function(h){due[h]=Math.max(due[h]||0,35)});
    }
    return pool.filter(function(w,i,a){return w&&w.h&&w.m&&a.findIndex(function(x){return x&&x.h===w.h})===i})
      .map(function(w){return {w:w,rank:due[w.h]||0,noise:Math.random()}})
      .sort(function(a,b){return b.rank-a.rank||b.noise-a.noise})
      .slice(0,Math.max(0,limit==null?pool.length:limit)).map(function(x){return x.w});
  }
  /* тоглоомын түвшин: «Авто» = миний түвшин ба нэг түвшин доош, эсвэл гараар сонгосон HSK түвшин */
  function plLvSel(){var v=0;try{v=+lget('hsk-pl')||0}catch(e){}return v>=1&&v<=6?v:0}
  function gLevels(){var s=plLvSel();if(s)return [s];var lv=(S.profile&&S.profile.level)||2;return lv<=1?[1]:[lv-1,lv]}
  var SPT=null;
  function startGame(mode,custom,back){
    if(!custom&&(mode==='build'||mode==='cloze')&&!DATA.EXD&&window.ensureData){
      toast('Жишээ өгүүлбэр ачаалж байна…');
      window.ensureData('EXD').then(function(){startGame(mode,custom,back)}).catch(function(){toast('Дасгалын өгөгдөл ачаалж чадсангүй. Дахин оролдоно уу.','oops')});
      return;
    }
    var P=gPool(),src;
    if(custom)src=shuf(custom).slice(0,10);
    else if(mode==='scramble')src=gSelect(P.mine.length>=5?P.mine:P.all,40).filter(function(w){return Array.from(w.h||'').length>=2}).slice(0,10);
    else if(mode==='write'){
      var ms=hasProfile()?missMap():{},pool=(P.mine.length>=5?P.mine:P.all).filter(function(w){var n=Array.from(w.h).filter(function(c){return /[\u4e00-\u9fff]/.test(c)}).length;return n>=1&&n<=3});
      src=shuf(pool.filter(function(w){return ms[w.h]})).concat(shuf(pool.filter(function(w){return !ms[w.h]}))).slice(0,5);
    }
    else if(mode==='sprint')src=shuf(P.all).slice(0,300);
    else if(mode==='build')src=sbPool();
    else if(mode==='cloze')src=clPool();
    else if(mode==='tone')src=tnPool({all:gSelect(P.all,P.all.length),mine:P.mine});
    else if(mode==='match'){var mw=mcPool(P);src=mw.length>=12?[mw.slice(0,6),mw.slice(6,12)]:[]}
    else src=gSelect(P.mine.length>=5?P.mine:P.all,10);
    if(!src.length){toast(T('gEmpty'),'oops');return}
    $('plWrong')&&($('plWrong').hidden=true);
    GM={mode:mode,src:src,i:0,ok:0,earned:0,all:P.all,total:mode==='match'?src.reduce(function(n,r){return n+r.length},0):src.length,back:back||''};
    if(mode==='sprint'){GM.end=Date.now()+60000;clearInterval(SPT);SPT=setInterval(function(){if(!GM||GM.mode!=='sprint'){clearInterval(SPT);return}var l=Math.max(0,Math.ceil((GM.end-Date.now())/1000));$('plScore').textContent='⏱ '+l+' · ✓ '+GM.ok;$('plProg').style.width=Math.min(100,Math.round((60-l)*100/60))+'%';if(l<=0){clearInterval(SPT);endGame()}},250)}
    $('plMenu').hidden=true;$('plGame').hidden=false;nextQ();
  }
  function endGame(){
    if(GM.mode==='sprint'){
      clearInterval(SPT);var wr=GM.wrong,sc=GM.ok,pb=(S.profile&&S.profile.sb)||0,nb=sc>pb,xps=Math.min(sc*2,60);
      if(hasProfile()){if(nb)pPatch({sb:sc});if(S.profile)S.profile.sb=Math.max(pb,sc);addXp(xps)}
      if(nb&&sc>0)fxWin('big');$('plRes').textContent=T('sprintRes',{a:sc,b:Math.max(pb,sc),x:xps})+(nb&&sc>0?' 🏆':'');$('plGame').hidden=true;$('plMenu').hidden=false;GM=null;missFlush();showWrong(wr);return;
    }
    var total=GM.total||GM.src.length,complete=GM.ok===total;
    var xp=GM.mode==='type'?(GM.earned||0)+(complete?10:0):GM.ok*(GM.mode==='build'||GM.mode==='write'?15:10)+(complete?10:0);addXp(xp);if(complete&&total>=3)fxWin('small');if(GM.task)taskResult(GM.task,GM.ok,total);
    $('plRes').textContent=T('plRes',{a:GM.ok,b:total,x:xp});$('plGame').hidden=true;$('plMenu').hidden=false;var bk=GM.back,wr2=GM.wrong;GM=null;missFlush();showWrong(wr2);if(bk){showTab(bk);toast($('plRes').textContent)}
  }
  function nextQ(){
    if(GM.i>=GM.src.length){endGame();return}
    var q=GM.src[GM.i];$('plQ').textContent=(GM.i+1)+' / '+GM.src.length;$('plScore').textContent=scoreTxt();
    if(GM.mode!=='sprint'){
      $('plProg').style.width=Math.round(GM.i*100/GM.src.length)+'%';
      var gc=$('plGame');gc.classList.remove('qin');void gc.offsetWidth;gc.classList.add('qin');
    }
    $('plOpts').className='list m-'+GM.mode;
    $('plBuilt').textContent='';$('plBuilt').style.color='';
    if(GM.mode==='scramble'){scrambleStart(q);return}
    if(GM.mode==='build'){sbStart(q);return}
    if(GM.mode==='match'){mcStart(q);return}
    if(GM.mode==='tone'){tnStart(q);return}
    if(GM.mode==='cloze'){clStart(q);return}
    if(GM.mode==='write'){
      GM.q=q;GM.wi=0;GM.wm=0;GM.hinted=false;GM.chars=Array.from(q.h).filter(function(c){return /[\u4e00-\u9fff]/.test(c)});
      $('plPrompt').innerHTML='<div style="font-size:1.3rem;font-weight:800">'+esc(q.p||'')+'</div><div style="font-size:1rem;font-weight:500;margin-top:2px">'+esc(mn(q.m))+'</div>';
      $('plOpts').innerHTML='<div id="wBox" style="display:flex;justify-content:center;min-height:240px"></div><div class="row" style="justify-content:center"><button class="btn ghost" type="button" data-speak="'+esc(q.h)+'">🔊</button><button class="btn ghost" type="button" data-whint="1">💡</button><button class="btn ghost" type="button" data-wskip="1">'+esc(T('micSkip'))+'</button></div>';
      wrWrite();return;
    }
    if(GM.mode==='dictation'){
      GM.q=q;GM.lock=0;
      $('plPrompt').innerHTML='<div class="sb-tr">🎧 '+esc(T('dictListen'))+'</div>';
      $('plOpts').innerHTML='<div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn ghost" type="button" data-dictplay="1">🔊 '+esc(T('dictReplay'))+'</button><input id="plDictInput" type="text" lang="zh" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+esc(T('dictPlaceholder'))+'" aria-label="'+esc(T('dictPlaceholder'))+'" style="max-width:280px;text-align:center;font-family:var(--font-han);font-size:1.2rem"><button class="btn" type="button" data-dictcheck="1">'+esc(T('dictCheck'))+'</button></div>';
      try{speak(q.h)}catch(e){}
      try{$('plDictInput').focus({preventScroll:true})}catch(e){}
      return;
    }
    if(GM.mode==='type'){
      GM.q=q;GM.lock=0;
      $('plPrompt').innerHTML='<div class="sb-tr">'+esc(mn(q.m))+'</div>';
      $('plOpts').innerHTML='<div class="row" style="justify-content:center;gap:8px"><input id="plTypeInput" type="text" lang="zh" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+esc(T('typePlaceholder'))+'" aria-label="'+esc(T('typePlaceholder'))+'" style="max-width:280px;text-align:center;font-family:var(--font-han);font-size:1.2rem"><button class="btn" type="button" data-typecheck="1">'+esc(T('typeCheck'))+'</button></div>';
      try{$('plTypeInput').focus({preventScroll:true})}catch(e){}
      return;
    }
    if(GM.mode==='speak'){
      GM.q=q;GM.tries=0;
      $('plPrompt').innerHTML='<span lang="zh">'+esc(q.h)+'</span><div style="font-size:1rem;font-weight:600;margin-top:4px">'+esc(q.p||'')+'</div><div style="font-size:.95rem;font-weight:500;margin-top:2px">'+esc(mn(q.m))+'</div>';
      $('plBuilt').textContent=T('micTap');
      $('plOpts').innerHTML='<button class="btn" type="button" data-mic="1">🎤</button><button class="btn ghost" type="button" data-speak="'+esc(q.h)+'">🔊</button><button class="btn ghost" type="button" data-micskip="1">'+esc(T('micSkip'))+'</button>';
      return;
    }
    var opts=[q],qc=Array.from(q.h);
    function okOpt(r){return r&&!opts.some(function(o){return o.h===r.h||mn(o.m)===mn(r.m)})}
    /* төстэй сатаарлуулагч: ижил урттай эсвэл ижил иероглифтэй үгээс 2-г нь, үлдсэнийг санамсаргүй */
    for(var tr=0;opts.length<3&&tr<400;tr++){var r0=GM.all[Math.floor(Math.random()*GM.all.length)];
      if(okOpt(r0)&&(r0.h.length===q.h.length||qc.some(function(c){return r0.h.indexOf(c)>-1})))opts.push(r0)}
    for(var tr2=0;opts.length<4&&tr2<200;tr2++){var r=GM.all[Math.floor(Math.random()*GM.all.length)];if(okOpt(r))opts.push(r)}
    opts=shuf(opts);GM.q=q;
    $('plPrompt').innerHTML=GM.mode==='listen'?'<button class="btn" type="button" data-speak="'+esc(q.h)+'">🔊</button>':'<span lang="zh">'+esc(q.h)+'</span>';
    if(GM.mode==='listen')speak(q.h);
    $('plOpts').innerHTML=opts.map(function(o){return '<button class="btn ghost" type="button" data-opt="'+esc(o.h)+'"'+(GM.mode==='listen'?' lang="zh"':'')+'>'+esc(GM.mode==='listen'?o.h:mn(o.m))+'</button>'}).join('');
  }
