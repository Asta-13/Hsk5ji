  /* ---------- sentence patterns / connectors ---------- */
  var GRAM_RAW=DATA.GRAM_RAW;
  var GRAM=null,gLv=0,gQ='',gConn=false,GRAMED={};
  var CONNW=',而且,或者,还是,并且,而是,不过,否则,于是,由于,何况,反而,毕竟,以及,固然,从而,以至于,总之,所以,但是,可是,然后,因此,因而,另外,此外,比如,例如,也就是说,同时,只是,不然,要不然,以便,免得,再说,然而,况且,结果,与此同时,相反,反之,接着,因为,以致,可见,乃至,以免,诸如,';
  var NONCONN=',对……来说,从……到……,是……的,跟……一样,已经……了,连……也/都……,别说……连……也……,非……不可,当……时,太……了,在……呢,还没……呢,没有……那么……,都……了,要……了,快……了,每……都……,比……还……,对……感兴趣,以……为……,一直……到……,以……而言,是不是……,不是……吗？,一点儿也不……,';
  function isConn(k){return NONCONN.indexOf(','+k+',')<0&&(k.indexOf('……')>-1||CONNW.indexOf(','+k+',')>-1)}
  function gLoc(g,f){var o=GRAMI18N[g.k];if(lang!=='mn'&&o&&o[f]&&!(GRAMED[g.k]&&GRAMED[g.k][f]))return o[f][{en:0,ru:1,ja:2}[lang]]||g[f];return g[f]}
  function gramList(){
    if(!GRAM)GRAM=GRAM_RAW.split('\n').map(function(r){var a=r.split('|');return {l:+a[0],k:a[1],m:a[2],z:a[3],t:a[4],c:isConn(a[1])}});
    var seen={},out=[];
    GRAM.forEach(function(g){seen[g.k]=1;var o=GRAMED[g.k];if(o&&o.deleted)return;out.push(o?{l:o.l||g.l,k:g.k,m:o.m||g.m,z:o.z||g.z,t:o.t||g.t,c:g.c}:g)});
    Object.keys(GRAMED).forEach(function(k){var o=GRAMED[k];if(!seen[k]&&!o.deleted)out.push({l:o.l,k:k,m:o.m,z:o.z,t:o.t,c:isConn(k)})});
    return out.map(function(g,i){g.i=i;return g}).sort(function(x,y){return x.l-y.l||x.i-y.i});
  }
  /* admin-only: edit / add / delete patterns, saved to Supabase table gram_edits */
  function saveGram(k,rec){
    if(!isOwner||!sb)return;
    q(async function(){
      var x=await sb.from('gram_edits').upsert(Object.assign({k:k,updated_at:new Date().toISOString()},rec));
      if(x.error)throw x.error;
      GRAMED[k]=Object.assign({},GRAMED[k],rec);renderGram();toast('✓','cheer');
    });
  }
  function askGram(g,isNew){
    var k=isNew?prompt('Хэллэг / бүтэц (жиш: 难道)'):g.k;if(!k)return;k=k.trim();
    var l=prompt('HSK түвшин (1-6)',g.l||4);if(l===null)return;
    var m=prompt('Монгол утга',g.m||'');if(m===null)return;
    var z=prompt('Жишээ өгүүлбэр (хятад)',g.z||'');if(z===null)return;
    var t=prompt('Жишээ өгүүлбэр (монгол орчуулга)',g.t||'');if(t===null)return;
    saveGram(k,{l:Math.min(6,Math.max(1,+l||4)),m:m.trim(),z:z.trim(),t:t.trim(),deleted:false});
  }
  document.addEventListener('click',function(e){
    if(!isOwner)return;
    var b=e.target.closest('[data-gedit]');
    if(b){var g=gramList().filter(function(x){return x.k===b.dataset.gedit})[0];if(g)askGram(g,false);return}
    b=e.target.closest('[data-gdel]');
    if(b){if(confirm(b.dataset.gdel+' ?'))saveGram(b.dataset.gdel,{deleted:true});return}
    if(e.target.closest('#gmAdd'))askGram({},true);
  });
  function renderGram(){
    if(!$('gmList'))return;
    var GL=gramList(),c={0:GL.length};GL.forEach(function(g){c[g.l]=(c[g.l]||0)+1});
    lvChips('gmLv',gLv,true,c);
    var out=GL.filter(function(g){return (!gLv||g.l===gLv)&&(!gConn||g.c)&&mq(g.k+' '+g.m+' '+g.z+' '+g.t+' '+gLoc(g,'m')+' '+gLoc(g,'t'),gQ)});
    $('gmAdd').hidden=!isOwner;$('gmCnt').textContent=out.length+' / '+GL.length;
    $('gmList').innerHTML=out.map(function(g){
      return '<div class="gm"><div class="between"><span><b lang="zh" style="font-size:1.2rem">'+hl(g.k,gQ)+'</b> <span class="badge">HSK '+g.l+'</span></span>'+
        (isOwner?'<span><button class="btn small ghost" type="button" data-gedit="'+esc(g.k)+'">✎</button> <button class="btn small ghost" type="button" data-gdel="'+esc(g.k)+'">✕</button></span>':'')+'</div>'+
        '<span class="m">'+hl(gLoc(g,'m'),gQ)+'</span><span class="z" lang="zh">'+hl(g.z,gQ)+' <button class="btn small ghost" type="button" data-speak="'+esc(g.z)+'" aria-label="Audio">🔊</button></span><span class="hint">'+hl(gLoc(g,'t'),gQ)+'</span></div>';
    }).join('')||emptyRes(gQ,'gmQ');
  }
  document.addEventListener('click',function(e){var b=e.target.closest('#gmLv [data-l]');if(b){gLv=+b.dataset.l;renderGram()}});
  var gT=null;
  $('gmConn').addEventListener('click',function(){gConn=!gConn;this.setAttribute('aria-pressed',gConn?'true':'false');renderGram()});
  $('gmQ').addEventListener('input',function(){var v=this.value.trim();clearTimeout(gT);gT=setTimeout(function(){gQ=v;renderGram()},120)});
  function renderAll(){
    renderOnb();renderToday();renderProg();renderAnalytics();renderList();renderHsk();renderGram();if($('p-book')&&!$('p-book').hidden&&BK.idx)renderBook();renderPlay();renderLs();renderCls();renderClasses();renderLearn();renderMe();
    $('storeNote').textContent=T(mode==='db'?'storeDb':'storeLocal');
    fillSelect('fL',false,+($('fL').value||lvOf()));fillSelect('cLv',true,F.lv);
    tabs.forEach(function(b){if(b.dataset.t==='admin')b.hidden=!isOwner;else b.disabled=!hasProfile()&&!isGuest()&&b.dataset.t!=='today'});$('menuBtn').disabled=!hasProfile()&&!isGuest();
    var t=curTab();
    if(t==='cards')renderModes();if(t==='group')renderGroup();if(t==='admin')renderAdmin();
  }
  window.__applyI18N=function(){CI18N=DATA.CI18N||null;HSKI=null};
  function setLang(l){
    if(l!=='mn'&&!window.__i18nReady&&window.loadI18N){toast('Ачаалж байна…');window.loadI18N(function(){setLang(l)});return}
    lang=l;lset('hsk-lang',l);$('lang').value=l;
    applyStatic();fillMin('obMin');fillMin('meMin');
    renderTasks();renderAll();renderModes();renderDeck();
  }
  $('lang').addEventListener('change',function(){setLang(this.value)});

  $('fD').value=TODAY;
  var saved=lget('hsk-lang');lang=(saved&&LI[saved]!=null)?saved:'mn';$('lang').value=lang;
  localLoad();
  needAuth=!!(SBCFG.url&&SBCFG.key&&window.supabase);
  if(S.profile.nick&&!S.profile.start)S.profile.start=TODAY;
  applyStatic();fillMin('obMin');fillMin('meMin');$('obMin').value='180';
  fillSelect('fL',false,lvOf());fillSelect('cLv',true,0);
  renderTasks();renderAll();startDeck();
  /* зочдод зориулсан шууд холбоос: …/#hsk эсвэл …/#gram (#guest = HSK үгийн сан) */
  function hashTab(){var h=(location.hash||'').replace('#','');if(h==='hsk'||h==='gram'||h==='cards'||h==='play'||h==='media'||h==='words'||h==='book'||h==='today'||h==='group'||h==='me')showTab(h);else if(h==='guest')showTab('hsk')}
  hashTab();window.addEventListener('hashchange',hashTab);

  /* ---------- Бичлэг · Дуу (media): хадмал дээрх үгийг товшиж сурах ---------- */
  var MED={items:null,loading:null,remoteLoading:null,remoteLoaded:false,kind:'feed',cur:null,sel:'',quiz:null,t:-1,muted:true,pin:true,obs:null};
  function mediaLoad(force){
    if(force){MED.items=null;MED.loading=null;MED.remoteLoading=null;MED.remoteLoaded=false}
    if(MED.items&&!force)return Promise.resolve(MED.items);
    if(MED.loading&&!force)return MED.loading;
    var fl=['data/media.json','data/media-auto.json','data/stories.json'];
    MED.loading=Promise.all(fl.map(function(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.json()}).catch(function(){return {items:[]}})})).then(function(data){
      var out=[];data.forEach(function(j){(j.items||[]).forEach(function(x){x.local=1;out.push(x)})});
      MED.items=out;
      /* Cloud media is non-blocking: show local content first, merge remote rows in background. */
      if(sb&&!MED.remoteLoaded&&!MED.remoteLoading){
        MED.remoteLoading=sb.from('media').select('*').order('created_at',{ascending:false}).then(function(x){
          if(!x.error){var byId={};(MED.items||[]).forEach(function(v){byId[v.id]=v});(x.data||[]).forEach(function(d){byId[d.id]={id:d.id,kind:d.kind,level:d.level,title:d.title,titleZh:d.title_zh,srcType:d.src_type,src:d.src,lines:d.lines||[]}});MED.items=Object.keys(byId).map(function(k){return byId[k]})}
          MED.remoteLoaded=true;return MED.items;
        }).catch(function(){MED.remoteLoaded=true;return MED.items}).then(function(items){MED.remoteLoading=null;if($('mBody')&&!$('mBody').hidden){if(MED.cur){var it=items.filter(function(v){return v.id===MED.cur})[0];if(it)renderMediaItem(it);else renderMediaList(items)}else renderMediaList(items)}return items});
      }
      return out;
    });
    return MED.loading;
  }
  /* Хятад текстийг HSK үгсэд хуваана (хамгийн урт таарсан үг) */
  function segZh(s){
    if(!HSKD)HSKD=buildD(HSKRAW);
    var out=[],i=0,a=Array.from(String(s||''));
    while(i<a.length){
      var done=false;
      if(/[一-鿿]/.test(a[i])){
        for(var n=Math.min(6,a.length-i);n>=1;n--){
          var w=a.slice(i,i+n).join('');
          if(HSKD[w]){out.push({h:w});i+=n;done=true;break}
        }
      }
      if(!done){out.push({t:a[i]});i++}
    }
    return out;
  }
  function mediaWords(it){
    var seen={},o=[];
    (it.lines||[]).forEach(function(ln){segZh(ln.zh).forEach(function(x){
      if(!x.h||seen[x.h])return;seen[x.h]=1;
      var hit=hskLookup(x.h);o.push({h:x.h,l:hit.l,p:hP(x.h,hit.p),m:hM(x.h)});
    })});
    return o.sort(function(a,b){return a.l-b.l});
  }
  function haveSet(){var s={};wordsArr().forEach(function(w){s[w.h]=1});return s}
  function ytId(u){var m=/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(u||'');return m?m[1]:(/^[\w-]{11}$/.test(u||'')?u:'')}
  function mediaPlayer(it){
    if(it.srcType==='youtube'&&ytId(it.src))return '<div class="mplay"><iframe src="https://www.youtube-nocookie.com/embed/'+esc(ytId(it.src))+'" title="'+esc(it.title)+'" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>';
    if(it.srcType==='file'){
      var raw=String(it.src||''),src='';
      if(/^(media|video)\/[^\/\\<>"'?#]+$/.test(raw))src=encodeURI(raw);
      else{
        try{
          var u=new URL(raw);
          var r2=u.protocol==='https:'&&u.hostname==='pub-1ae429bce1a042c0bd81524ad2671773.r2.dev'&&/^\/(media|video)\/[^\/\\<>"'?#]+$/.test(u.pathname)&&!u.search&&!u.hash;
          var gh=u.protocol==='https:'&&u.hostname==='raw.githubusercontent.com'&&/^\/Asta-13\/Hsk5ji\/reels\/days\/\d{4}-\d{2}-\d{2}\/(words5|reel|grammar|scene|story)-[A-Za-z0-9_.-]+\.mp4$/.test(u.pathname)&&!u.search&&!u.hash;
          if(r2||gh)src=u.href;
        }catch(e){}
      }
      if(src){
        var au=/\.(mp3|m4a|wav|ogg)$/i.test(src);
        return au
          ? '<div class="mplayer-pro audio-player" id="mPlayer"><audio class="maud" id="mVid" preload="metadata" src="'+esc(src)+'"></audio><div class="mp-controls"><button type="button" class="mp-btn" data-mp-play aria-label="Play">▶</button><span class="mp-time" data-mp-time>0:00 / 0:00</span><input class="mp-seek" data-mp-seek type="range" min="0" max="1000" value="0" aria-label="Seek"><button type="button" class="mp-btn" data-mp-speed>1×</button></div></div>'
          : '<div class="mplayer-pro" id="mPlayer"><video class="mvid" id="mVid" playsinline preload="metadata" src="'+esc(src)+'"></video><div class="mp-controls"><button type="button" class="mp-btn" data-mp-play aria-label="Play">▶</button><button type="button" class="mp-btn" data-mp-back aria-label="Back 10 seconds">−10</button><button type="button" class="mp-btn" data-mp-forward aria-label="Forward 10 seconds">+10</button><span class="mp-time" data-mp-time>0:00 / 0:00</span><input class="mp-seek" data-mp-seek type="range" min="0" max="1000" value="0" aria-label="Seek"><button type="button" class="mp-btn" data-mp-speed>1×</button><button type="button" class="mp-btn" data-mp-full aria-label="Fullscreen">⛶</button></div></div>';
      }
    }
    return '<div class="media-source-error"><b>Энэ бичлэгийн холбоос танигдсангүй.</b><span>Видео эх сурвалжийг шинэчлэх шаардлагатай.</span></div>';
  }
  function renderMedia(){
    var box=$('mBody');if(!box)return;
    mediaLoad().then(function(items){
      var it=MED.cur&&items.filter(function(x){return x.id===MED.cur})[0];
      $('mKinds').hidden=!!it;
      if(!it){MED.cur=null;renderMediaList(items);return}
      renderMediaItem(it);
    });
  }
  function renderMediaList(items){
    var k=MED.kind;
    if(k==='feed'&&!MED.userK&&!feedItems(items).length)k=MED.kind='world';
    $('mKinds').innerHTML=['feed','news','world','video','text'].map(function(x){return '<button class="chip" type="button" data-mk="'+x+'" aria-pressed="'+(k===x)+'">'+T(x==='feed'?'mFeed':x==='news'?'mNews':x==='world'?'mWorld':x==='video'?'mVideo':x==='text'?'mText':'mSong')+'</button>'}).join('');
    if(k==='feed'){renderMediaFeed(items);return}
    if(k==='song')k=MED.kind='feed';
    if(k==='world'||k==='news'){renderWorldFeed();return}
    mediaStop();
    if(k==='text'){renderTextReader();return}
    var L=items.filter(function(x){return x.kind===k}),hv=haveSet();
    if(!L.length&&MED.remoteLoading){$('mBody').innerHTML='<div class="card"><div class="hint">⏳ '+esc(T('loading'))+'</div></div>';return}
    $('mBody').innerHTML=L.length?'<div class="list">'+L.map(function(x){
      var ws=mediaWords(x),nw=ws.filter(function(w){return !hv[w.h]&&w.m}).length;
      return '<button class="card mcard" type="button" data-mi="'+esc(x.id)+'"><div class="between"><b>'+esc(x.title)+'</b>'+(x.level?'<span class="badge">HSK '+x.level+'</span>':'')+'</div>'+
        (x.titleZh?'<span class="m" lang="zh">'+esc(x.titleZh)+'</span>':'')+(x.auto?'<span class="hint">🤖 '+esc(T('mAuto'))+'</span>':'')+(x.story?'<span class="hint">🎬</span>':'')+'<span class="hint">'+esc(T('mMeta',{n:(x.lines||[]).length,w:nw}))+'</span></button>';
    }).join('')+'</div>':'<div class="empty">'+T('mEmpty')+'</div>';
  }
  /* ---- Өөрийн текст уншигч: хуулсан хятад текстийн үг бүрийг дарж утга харна ---- */
  /* ---- 🔔 Өдрийн сануулга (Web Push) ---- */
  var VAPID_PUB='BADT9Ve7dvTVMXKVfX1_JzJL_eP-xDNTzcJTbWa_toaXtrFRpW9S64b_J5zNcLNt-Kkf0oJ3BlsrLf1kOYl04ZA';   /* GitHub Pages дээр ажиллуулахдаа: npx web-push generate-vapid-keys → public key-г энд тавина */
  function pushOk(){return !!(VAPID_PUB&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&sb&&uid)}
  function b64u(b){var p='='.repeat((4-b.length%4)%4),r=(b+p).replace(/-/g,'+').replace(/_/g,'/'),raw=atob(r),o=new Uint8Array(raw.length);for(var i=0;i<raw.length;i++)o[i]=raw.charCodeAt(i);return o}
  function pushTime(){var v=(($('pushHour')&&$('pushHour').value)||'20:00').split(':'),h=parseInt(v[0],10),m=parseInt(v[1],10);return {h:isNaN(h)?20:h,m:isNaN(m)?0:m}}
  function pushHour(){return pushTime().h}
  function pushFreq(){if(!isPrem())return 1;var v=parseInt($('pushFreq')&&$('pushFreq').value,10);return isNaN(v)?1:Math.max(1,Math.min(6,v))}
  function pushTxt(){var t=pushTime();return (t.h<10?'0':'')+t.h+':'+(t.m<10?'0':'')+t.m}
  function pushRow(sub){var j=sub.toJSON(),k=j.keys||{};return {endpoint:sub.endpoint,uid:uid,p256dh:k.p256dh,auth:k.auth,hour:pushHour(),minute:pushTime().m,freq:pushFreq(),tzo:-new Date().getTimezoneOffset(),lang:lang}}
  function pushRender(){
    var box=$('pushBox');if(!box)return;
    var ios=/iPhone|iPad|iPod/.test(navigator.userAgent)&&!window.matchMedia('(display-mode: standalone)').matches&&!navigator.standalone;
    if(!VAPID_PUB||!uid||!('serviceWorker' in navigator)){box.hidden=true;return}
    box.hidden=false;
    var fs=$('pushFreq');if(fs&&!fs.options.length){[1,2,3,4,6].forEach(function(n){var o=document.createElement('option');o.value=n;o.textContent=T('pushFreqN',{n:n})+(PREM.cfg.on&&n>1?' 💎':'');fs.appendChild(o)});try{fs.value=localStorage.getItem('hsk-push-f')||'1'}catch(e){}}
    var hs=$('pushHour');if(hs&&!hs.dataset.init){hs.dataset.init='1';var sv='20:00';try{sv=localStorage.getItem('hsk-push-h')||sv}catch(e){}if(/^\d+$/.test(sv))sv=(sv.length<2?'0':'')+sv+':00';hs.value=sv}
    var btn=$('pushBtn'),hint=$('pushHint');
    if(!('PushManager' in window)||!('Notification' in window)){hint.textContent=ios?T('pushHintIos'):T('pushErr');btn.hidden=true;return}
    btn.hidden=false;
    if(Notification.permission==='denied'){hint.textContent=T('pushHintDenied');btn.hidden=true;return}
    navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription()}).then(function(sub){
      btn.dataset.on=sub?'1':'';btn.textContent=T(sub?'pushOff':'pushOn');
      hint.textContent=sub?T('pushHintOn',{h:pushTxt()}):T('pushHintOff');
    }).catch(function(){hint.textContent=T('pushHintOff')});
  }
  function pushToggle(){
    var btn=$('pushBtn');if(!pushOk()){toast(T('pushErr')+' [ok:'+(!!VAPID_PUB)+(('serviceWorker' in navigator)?'':' nosw')+(('PushManager' in window)?'':' nopush')+(('Notification' in window)?'':' nonotif')+(sb?'':' nosb')+(uid?'':' nouid')+']');return}
    navigator.serviceWorker.ready.then(function(reg){
      return reg.pushManager.getSubscription().then(function(sub){
        if(sub){ /* унтраах */
          var ep=sub.endpoint;return sub.unsubscribe().then(function(){return sb.from('push_subs').delete().eq('endpoint',ep)});
        }
        return Notification.requestPermission().then(function(p){
          if(p!=='granted')throw new Error('denied');
          return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID_PUB)});
        }).then(function(ns){
          try{localStorage.setItem('hsk-push-h',pushTxt());localStorage.setItem('hsk-push-f',String(pushFreq()))}catch(e){}
          return sb.from('push_subs').upsert(pushRow(ns)).then(function(r){if(r.error)throw r.error});
        });
      });
    }).then(pushRender).catch(function(e){var m=e&&(e.name==='Error'?e.message:(e.name||'')+(e.message?': '+e.message:''))||String(e);toast(T('pushErr')+' ['+String(m).slice(0,90)+']');pushRender()});
  }
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#pushBtn'))pushToggle()});
  document.addEventListener('change',function(e){
    if(!e.target||(e.target.id!=='pushHour'&&e.target.id!=='pushFreq'))return;
    if(e.target.id==='pushFreq'&&!isPrem()&&+e.target.value>1){e.target.value='1';toast(T('prNeed'),'think');return}
    try{localStorage.setItem('hsk-push-h',pushTxt());localStorage.setItem('hsk-push-f',String(pushFreq()))}catch(x){}
    if(!pushOk())return;
    navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription()}).then(function(sub){
      if(sub)return sb.from('push_subs').update({hour:pushHour(),minute:pushTime().m,freq:pushFreq(),tzo:-new Date().getTimezoneOffset(),lang:lang}).eq('endpoint',sub.endpoint)}).then(pushRender).catch(function(){});
  });
  /* ---------- Premium: эрх · хүсэлт · админ ---------- */
  function premiumDateActive(until,todayISO){
    if(typeof until!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(until))return false;
    var d=new Date(until+'T00:00:00Z');
    return !isNaN(d.getTime())&&d.toISOString().slice(0,10)===until&&until>=todayISO;
  }
  function isPrem(){return !PREM.cfg.on||isOwner||premiumDateActive(PREM.until,TODAY)}
  async function premLoad(){
    if(!sb||!uid)return;
    try{
      var r=await Promise.all([sb.from('premium').select('until').eq('uid',uid).maybeSingle(),
        sb.from('premium_requests').select('*').eq('uid',uid).order('id',{ascending:false}).limit(5),
        sb.from('site').select('notice').eq('id','prem').maybeSingle(),sb.from('premium_trials').select('uid').eq('uid',uid).maybeSingle()]);
      PREM.trial=!(r[3]&&r[3].data)&&!(r[0].data);
      PREM.until=(r[0].data&&r[0].data.until)||'';PREM.reqs=r[1].data||[];
      var c={};try{c=JSON.parse((r[2].data&&r[2].data.notice)||'{}')}catch(e){}
      PREM.cfg={on:!!c.on,info:String(c.info||''),terms:String(c.terms||''),prices:Object.assign({'30':'','90':'','365':''},c.prices||{})};
    }catch(e){}
    try{
      var mx=0;PREM.reqs.forEach(function(x){if(x.status==='approved'&&x.id>mx)mx=x.id});
      var seen=+(lget('hsk-prseen-'+uid)||0);
      if(mx>seen){if(seen||PREM.until)setTimeout(function(){toast(T('prThanks'),'cheer')},900);lset('hsk-prseen-'+uid,String(mx))}
      var dl=PREM.cfg.on&&premiumDateActive(PREM.until,TODAY)?Math.round((parseIso(PREM.until)-parseIso(TODAY))/864e5):-1;
      if(dl>=0&&dl<=5&&lget('hsk-prwarn')!==TODAY){lset('hsk-prwarn',TODAY);setTimeout(function(){toast(T('prSoon',{n:dl}),'think')},3500)}
    }catch(e){}
  }
  function premLock(){return '<div class="card prlock"><div class="prgem" aria-hidden="true">💎</div><h2>'+esc(T('prLockT'))+'</h2><p>'+esc(T('prLockD'))+'</p>'+(PREM.trial?'<button class="btn prtrialbtn" type="button" data-prtrial="1">'+esc(T('prTrial'))+'</button><div class="hint">'+esc(T('prTrialNote'))+'</div>':'')+'<button class="btn'+(PREM.trial?' ghost':'')+'" type="button" data-prgo="1">'+esc(T('prOpen'))+'</button></div>'}
  var premPlan='90';
  function premRender(){
    var c=$('premCard');if(!c)return;
    if(!uid||(!PREM.cfg.on&&!isOwner)){c.hidden=true;return}
    c.hidden=false;
    var has=premiumDateActive(PREM.until,TODAY),pr=PREM.cfg.prices;
    var h='<div class="prhead"><span class="prmas" id="prMas" aria-hidden="true"></span><div class="prht"><h2>'+esc(T('prTitle'))+'</h2><div class="hint">'+esc(T('prSub'))+'</div></div><span class="badge prb'+(has?' on':'')+'">'+(has?esc(T('prUntil',{d:PREM.until})):'Free')+'</span></div>';
    if(has){var dl2=Math.round((parseIso(PREM.until)-parseIso(TODAY))/864e5);h+='<div class="hint">'+esc(T('prLeft',{n:dl2}))+(dl2<=5?' · '+esc(T('prSoon',{n:dl2})):'')+'</div>'}
    if(!PREM.cfg.on)h+='<div class="hint">'+esc(T('prOffNote'))+'</div>';
    if(!has&&PREM.trial&&PREM.cfg.on)h+='<div class="prtrial"><button class="btn prtrialbtn" type="button" data-prtrial="1">'+esc(T('prTrial'))+'</button><div class="hint">'+esc(T('prTrialNote'))+'</div></div>';
    h+='<ul class="prlist">'+T('prPerks').split('|').map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul><div class="prplans">'+
      ['30','90','365'].map(function(n){return '<button type="button" class="chip prp" data-prplan="'+n+'" aria-pressed="'+(premPlan===n?'true':'false')+'">'+(n==='90'?'<i class="prtag">'+esc(T('prPop'))+'</i>':n==='365'?'<i class="prtag best">'+esc(T('prBest'))+'</i>':'')+'<b>'+esc(T('prPlan'+n))+'</b>'+(pr[n]?'<span class="prpr">'+esc(pr[n])+'</span>':'')+'</button>'}).join('')+'</div>';
    if(PREM.cfg.info)h+='<div class="label">'+esc(T('prPayHdr'))+'</div><div class="prpay">'+esc(PREM.cfg.info)+'</div>';
    h+='<details class="prterms"><summary>'+esc(T('prTermsH'))+'</summary><div class="prpay">'+esc(PREM.cfg.terms||T('prTermsDef'))+'</div></details>';
    h+='<label class="row" style="gap:8px"><input type="checkbox" id="prAgree"> <span>'+esc(T('prAgree'))+'</span></label>';
    h+='<div class="row"><input type="text" id="prRef" maxlength="160" placeholder="'+esc(T('prRefPh'))+'" style="flex:1;min-width:140px"><button class="btn" type="button" data-prsend="1">'+esc(T('prSend'))+'</button></div>';
    if(PREM.reqs.length)h+='<div class="hint">'+PREM.reqs.map(function(r){return esc(T('prPlan'+r.plan))+' · '+esc(String(r.created_at).slice(0,10))+' · '+esc(T(r.status==='pending'?'prPend':r.status==='approved'?'prOk':'prNo'))}).join('<br>')+'</div>';
    var keep=$('prRef')&&$('prRef').value,ag=$('prAgree')&&$('prAgree').checked,op=c.querySelector('.prterms')&&c.querySelector('.prterms').open;c.innerHTML=h;try{Hanzi.mount($('prMas'),has?'cheer':'hi')}catch(e){}if(keep)$('prRef').value=keep;if(ag)$('prAgree').checked=true;if(op)c.querySelector('.prterms').open=true;
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('[data-prplan],[data-prsend],[data-prgo],[data-prtrial]');if(!t)return;
    if(t.dataset.prtrial){if(!sb||!uid)return;t.disabled=true;sb.rpc('claim_premium_trial').then(function(x){if(x.error){toast(T('tSaveErr'),'oops');t.disabled=false;return}toast(T('prTrialOk'),'cheer');return premLoad().then(function(){premRender();renderAll();showTab(document.querySelector('.pane:not([hidden])')&&document.querySelector('.pane:not([hidden])').id.slice(2)||'today')})});return}
    if(t.dataset.prplan){premPlan=t.dataset.prplan;premRender();return}
    if(t.dataset.prgo){toast(T('prLockD'),'think');showTab('me');setTimeout(function(){var c=$('premCard');if(c&&!c.hidden)c.scrollIntoView({behavior:'smooth',block:'start'})},60);return}
    var ref=($('prRef').value||'').trim();if(!ref){toast(T('prNeedRef'),'oops');return}
    if(!$('prAgree').checked){toast(T('prNeedAgree'),'oops');return}
    if(!sb||!uid)return;t.disabled=true;
    sb.from('premium_requests').insert({uid:uid,plan:premPlan,ref:ref.slice(0,160)}).then(function(x){
      if(x.error){toast(T('tSaveErr'),'oops');t.disabled=false;return}
      $('prRef').value='';toast(T('prSent'),'cheer');return premLoad().then(premRender)});
  });
  function addDaysIso(s,n){var d=parseIso(s);d.setDate(d.getDate()+n);return iso(d)}
  async function premAdminLoad(){
    if(!isOwner||!sb)return;var box=$('premAdmin');if(!box)return;
    try{
      var r=await Promise.all([sb.from('premium_requests').select('*').eq('status','pending').order('id'),sb.from('premium').select('*')]);
      PREM.pend=r[0].data||[];PREM.act={};(r[1].data||[]).forEach(function(x){PREM.act[x.uid]=x.until});
    }catch(e){}
    premAdminRender();
  }
  function nickOf(id){return (P[id]&&P[id].nick)||id.slice(0,8)}
  function premAdminRender(){
    var box=$('premAdmin');if(!box||!isOwner)return;
    var cf=PREM.cfg,pr=cf.prices,focus=document.activeElement&&box.contains(document.activeElement);
    if(focus&&document.activeElement.id!=='paGrantBtn')return; // бичиж байхад дарж бичихгүй
    var users=Object.keys(P).sort(function(a,b){return nickOf(a).localeCompare(nickOf(b))});
    var act=Object.keys(PREM.act).filter(function(k){return PREM.act[k]>=TODAY});
    box.innerHTML='<h2>💎 Premium удирдлага</h2>'+
      '<label class="row" style="gap:8px"><input type="checkbox" id="paOn"'+(cf.on?' checked':'')+'> <span>Хаалт идэвхтэй (унтраалттай бол бүгд үнэгүй ашиглана)</span></label>'+
      '<textarea id="paInfo" rows="4" maxlength="600" placeholder="Төлбөрийн заавар: банк, дансны дугаар, нэр, гүйлгээний утга...">'+esc(cf.info)+'</textarea>'+
      '<textarea id="paTerms" rows="5" maxlength="900" placeholder="Нөхцөл · баталгаа (хоосон бол стандарт нөхцөл харагдана: автоматаар сунгагдахгүй, 7 хоногт буцаалт гэх мэт)">'+esc(cf.terms)+'</textarea>'+
      '<div class="row"><input type="text" id="pa30" maxlength="24" placeholder="30 хоног: үнэ" value="'+esc(pr['30'])+'"><input type="text" id="pa90" maxlength="24" placeholder="90 хоног: үнэ" value="'+esc(pr['90'])+'"><input type="text" id="pa365" maxlength="24" placeholder="1 жил: үнэ" value="'+esc(pr['365'])+'"></div>'+
      '<button class="btn" type="button" id="paSave">Хадгалах</button>'+
      '<div class="label" style="margin-top:14px">Хүлээгдэж буй хүсэлт ('+PREM.pend.length+')</div>'+
      (PREM.pend.length?PREM.pend.map(function(r){return '<div class="adm"><div class="between"><b>'+esc(nickOf(r.uid))+'</b><span class="badge">'+esc(T('prPlan'+r.plan))+'</span></div><div class="hint">'+esc(r.ref)+' · '+esc(String(r.created_at).slice(0,10))+(function(){var hr=Math.round((Date.now()-new Date(r.created_at))/36e5);return hr>=24?' · <b style="color:var(--bad)">⚠ '+hr+' цаг хүлээсэн</b>':' · '+hr+' цаг'})()+'</div><div class="row"><button class="btn small" type="button" data-paok="'+r.id+'">Зөвшөөрөх</button><button class="btn ghost small" type="button" data-pano="'+r.id+'">Татгалзах</button></div></div>'}).join(''):'<div class="empty">Хүсэлт алга</div>')+
      '<div class="label" style="margin-top:14px">Гараар олгох</div><div class="row"><select id="paUser">'+users.map(function(k){return '<option value="'+esc(k)+'">'+esc(nickOf(k))+'</option>'}).join('')+'</select><select id="paDays"><option value="30">30 хоног</option><option value="90">90 хоног</option><option value="365">1 жил</option></select><button class="btn small" type="button" id="paGrantBtn">Олгох</button></div>'+
      '<div class="label" style="margin-top:14px">Идэвхтэй Premium ('+act.length+')</div>'+(act.length?act.map(function(k){return '<div class="between"><span>'+esc(nickOf(k))+' → '+esc(PREM.act[k])+'</span><button class="btn ghost small" type="button" data-padel="'+esc(k)+'">Цуцлах / буцаалт</button></div>'}).join(''):'<div class="hint">—</div>')+'<div class="hint">Буцаалт хийхдээ эхлээд мөнгийг буцааж шилжүүлээд, дараа нь "Цуцлах" дарна.</div>';
  }
  async function premGrant(id,days,reqId){
    var base=PREM.act[id]&&PREM.act[id]>=TODAY?PREM.act[id]:TODAY,until=addDaysIso(base,+days);
    var x=await sb.from('premium').upsert({uid:id,until:until,plan:String(days),updated_at:new Date().toISOString()});if(x.error)throw x.error;
    if(reqId){x=await sb.from('premium_requests').update({status:'approved'}).eq('id',reqId);if(x.error)throw x.error}
    PREM.act[id]=until;
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('#premAdmin button');if(!b||!isOwner||!sb)return;
    var done=function(m){toast(m||'✓','cheer');premAdminLoad()},fail=function(){toast(T('tSaveErr'),'oops')};
    if(b.id==='paSave'){
      PREM.cfg={on:$('paOn').checked,info:$('paInfo').value.trim(),terms:$('paTerms').value.trim(),prices:{'30':$('pa30').value.trim(),'90':$('pa90').value.trim(),'365':$('pa365').value.trim()}};
      sb.from('site').upsert({id:'prem',notice:JSON.stringify(PREM.cfg)}).then(function(x){x.error?fail():done()});
    }else if(b.dataset.paok){
      var r=PREM.pend.filter(function(x){return String(x.id)===b.dataset.paok})[0];if(!r)return;
      premGrant(r.uid,r.plan,r.id).then(function(){done()}).catch(fail);
    }else if(b.dataset.pano){
      sb.from('premium_requests').update({status:'rejected'}).eq('id',b.dataset.pano).then(function(x){x.error?fail():done()});
    }else if(b.dataset.padel){
      if(!confirm('Premium эрхийг цуцлах уу?'))return;
      sb.from('premium').delete().eq('uid',b.dataset.padel).then(function(x){if(x.error)fail();else{delete PREM.act[b.dataset.padel];done()}});
    }else if(b.id==='paGrantBtn'){
      var u=$('paUser').value;if(u)premGrant(u,$('paDays').value,null).then(function(){done()}).catch(fail);
    }
  });
  var TXF={c:300,n:3};
  function txUse(inc){var k='hsk-txq',d=TODAY,c=0;try{var v=(localStorage.getItem(k)||'').split('|');if(v[0]===d)c=+v[1]||0;if(inc){c++;localStorage.setItem(k,d+'|'+c)}}catch(e){}return c}
  function txGet(){if(MED.tx==null){try{MED.tx=localStorage.getItem('hsk-text')||''}catch(e){MED.tx=''}}return MED.tx}
  function txSet(v){MED.tx=v;try{localStorage.setItem('hsk-text',v)}catch(e){}}
  var TXV={py:1,sz:1};try{var _tv=JSON.parse(localStorage.getItem('hsk-txv')||'null');if(_tv)TXV=Object.assign(TXV,_tv)}catch(e){}
  function txSave(){try{localStorage.setItem('hsk-txv',JSON.stringify(TXV))}catch(e){}}
  function renderTextReader(){
    var box=$('mBody');if(!box)return;
    box.innerHTML='<div class="card txcard"><div class="hint">'+esc(T('txHint'))+'</div>'+
      '<textarea id="txIn" class="txin" lang="zh" maxlength="2000" placeholder="'+esc(T('txPh'))+'" spellcheck="false"></textarea>'+
      '<div class="row"><button class="btn small" type="button" data-txgo>'+esc(T('txGo'))+'</button> <button class="btn small ghost" type="button" data-txclr>'+esc(T('txClr'))+'</button></div></div>'+
      '<div id="txOut"></div>';
    $('txIn').value=txGet();
    if(txGet().trim())renderTextOut();
  }
  document.addEventListener('input',function(e){if(e.target&&e.target.id==='txIn')txSet(e.target.value)});
  /* ---------- Текстийн бүх үгийн жагсаалт (пиньинь + утга) ---------- */
  var GLV=[];
  function glossFor(text){
    var firsts={};Array.from(text).forEach(function(c){if(/[一-鿿]/.test(c))firsts[c.codePointAt(0)%64]=1});
    return Promise.all([hzLoad()].concat(Object.keys(firsts).map(function(k){return cdShard(+k)}))).then(function(r){
      var hz=r[0],sh={};r.slice(1).forEach(function(o){Object.assign(sh,o)});
      var out=[],seen={},buf='';
      function push(w,py,m,en,l){if(seen[w])return;seen[w]=1;out.push({h:w,p:py,m:m,en:en,l:l})}
      function flush(){
        var cs=Array.from(buf);buf='';var k=0;
        while(k<cs.length){var done=false;
          for(var n=Math.min(5,cs.length-k);n>=1&&!done;n--){var w=cs.slice(k,k+n).join('');
            if(n>=2&&sh[w]){push(w,sh[w][0],'',sh[w][1],0);k+=n;done=true}
            else if(n===1&&hz[w]){push(w,hz[w][0],(HZMN&&HZMN[w])||'',enShort(hz[w][1],40),0);k++;done=true}}
          if(!done)k++}
      }
      segW(text).forEach(function(x){
        if(x.h){flush();var hit=hskLookup(x.h),m=hM(x.h);push(x.h,hP(x.h,hit.p),m,m?'':(sh[x.h]?sh[x.h][1]:''),hit.l)}
        else if(x.d){flush();push(x.d,WDICT[x.d][0],WDICT[x.d][1]||'','',0)}
        else if(x.t&&/[一-鿿]/.test(x.t))buf+=x.t;
        else flush();
      });flush();
      GLV=out;var hv=haveSet();
      if(!out.length)return '<div class="hint">—</div>';
      return out.slice(0,120).map(function(w,i){var mean=w.m||w.en;
        return '<div class="w wc"><span class="h" lang="zh">'+esc(w.h)+'</span><span><span class="p">'+esc(w.p)+'</span> '+(w.l?'<span class="badge">HSK '+w.l+'</span>':'')+'<br>'+(w.m?'':'<span class="badge en">EN</span> ')+'<small>'+esc(mean)+'</small></span><span class="row"><button class="btn small ghost" type="button" data-speak="'+esc(w.h)+'" aria-label="Audio">🔊</button><button class="btn small ghost" type="button" data-glad="'+i+'"'+(hv[w.h]?' disabled>✓':'>+')+'</button></span></div>'}).join('');
    });
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-glad]');if(!b)return;
    var w=GLV[+b.dataset.glad];if(!w||haveSet()[w.h])return;var m=w.m||w.en;if(!m)return;
    addWord(w.h,w.p,String(m).slice(0,120),'',TODAY,w.l||((+$('fL').value)||1));syncSummary(TODAY);toast(T('tAdded'),'cheer');b.disabled=true;b.textContent='✓';renderAll();
  });
  function txTools(){
    return '<div class="txtools" role="toolbar">'+
      '<button type="button" class="chip'+(TXV.py?' on':'')+'" data-txpy aria-pressed="'+(TXV.py?'true':'false')+'">'+esc(T('txPy'))+'</button>'+
      '<span class="txsz"><button type="button" class="chip" data-txsz="-1" aria-label="A-">A−</button><button type="button" class="chip" data-txsz="1" aria-label="A+">A+</button></span>'+
      '<button type="button" class="chip" data-txread>'+esc(T('txRead'))+'</button></div>';
  }
  function txStats(t,ws,hv){
    var n=Array.from(t).filter(function(c){return /[一-鿿]/.test(c)}).length,tot=ws.length||1,kn=0,nw=0,L={};
    ws.forEach(function(w){if(hv[w.h])kn++;else if(w.m)nw++;L[w.l]=(L[w.l]||0)+1});
    var a=Math.round(kn/tot*100),b=Math.round(nw/tot*100),c=Math.max(0,100-a-b);
    var lv=[1,2,3,4,5,6].filter(function(l){return L[l]}).map(function(l){return '<span class="txlv l'+l+'" style="flex:'+L[l]+'"><b>'+l+'</b></span>'}).join('');
    return '<div class="txstat"><div class="hint">'+esc(T('txChars',{n:n,w:ws.length}))+'</div>'+
      '<div class="txbar" role="img" aria-label="'+esc(T('txCov',{a:a,b:b,c:c}))+'"><i class="k" style="width:'+a+'%"></i><i class="n" style="width:'+b+'%"></i><i class="o" style="width:'+c+'%"></i></div>'+
      '<div class="hint">'+esc(T('txCov',{a:a,b:b,c:c}))+'</div>'+
      (lv?'<div class="txlvs" title="'+esc(T('txLv'))+'">'+lv+'</div>':'')+'</div>';
  }
  function renderTextOut(){
    var out=$('txOut');if(!out)return;
    var t=txGet().trim();
    if(!t){out.innerHTML='';return}
    var cut=false;if(!isPrem()&&t.length>TXF.c){t=t.slice(0,TXF.c);cut=true}
    var hv=haveSet(),all=mediaWords({lines:[{zh:t}]}),nw=all.filter(function(w){return !hv[w.h]&&w.m});
    var body=t.split(/\n+/).map(function(l){return '<p>'+zhRuby(l,hv,'mfw')+'</p>'}).join('');
    out.innerHTML='<div class="card txres">'+txStats(t,all,hv)+txTools()+
      '<div class="wzh txbody'+(TXV.py?'':' nopy')+'" lang="zh" style="font-size:'+(1.15*TXV.sz).toFixed(2)+'rem">'+body+'</div>'+(isPrem()?'':'<div class="hint">'+esc(T('prTxLim',{c:TXF.c,n:TXF.n}))+'</div>')+'</div><div class="card mfcard" id="wfCard" hidden></div>'+
      '<div class="card txflow"><h3>'+esc(T('txFlow'))+'</h3><div class="row">'+
      (nw.length?'<button class="btn small" type="button" data-txadd>'+esc(T('txAdd'))+' ('+nw.length+')</button>':'<span class="hint">'+esc(T('txNone'))+'</span>')+
      (all.filter(function(w){return w.m}).length>=4?'<button class="btn small ghost" type="button" data-txquiz>'+esc(T('txQuiz'))+'</button>':'')+
      '<button class="btn small ghost" type="button" data-txcards>'+esc(T('txCards'))+'</button></div><div id="mQuiz"></div></div>'+
      '<div class="card"><h3>📖 '+esc(T('glTitle'))+'</h3><div class="list" id="txGl"><div class="hint">…</div></div></div>';
    var gt=++GLT;glossFor(t).then(function(h){var g=$('txGl');if(g&&gt===GLT)g.innerHTML=h})
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('[data-txpy],[data-txsz],[data-txread],[data-txquiz],[data-txcards]');if(!t)return;
    if(t.hasAttribute('data-txpy')){TXV.py=TXV.py?0:1;txSave();var b=document.querySelector('.txbody');if(b)b.classList.toggle('nopy',!TXV.py);t.classList.toggle('on',!!TXV.py);t.setAttribute('aria-pressed',TXV.py?'true':'false')}
    else if(t.hasAttribute('data-txsz')){TXV.sz=Math.max(.8,Math.min(1.8,TXV.sz+(+t.dataset.txsz)*.15));txSave();var b2=document.querySelector('.txbody');if(b2)b2.style.fontSize=(1.15*TXV.sz).toFixed(2)+'rem'}
    else if(t.hasAttribute('data-txread')){
      if(window.speechSynthesis&&speechSynthesis.speaking){speechSynthesis.cancel();t.textContent=T('txRead');return}
      var tx=txGet().trim().slice(0,isPrem()?2000:TXF.c);if(!tx)return;t.textContent=T('txStop');speak(tx,function(){t.textContent=T('txRead')})}
    else if(t.hasAttribute('data-txquiz')){var tq=txGet().trim().slice(0,isPrem()?2000:TXF.c);mediaQuiz({lines:[{zh:tq}]});var q=$('mQuiz');if(q)q.scrollIntoView({block:'nearest',behavior:'smooth'})}
    else if(t.hasAttribute('data-txcards')){showTab('cards')}
  });
  var GLT=0;
  function renderMediaItem(it){
    var hv=haveSet(),ws=mediaWords(it),nw=ws.filter(function(w){return !hv[w.h]&&w.m});
    var lines=(it.lines||[]).map(function(ln,i){
      var z=segZh(ln.zh).map(function(x){return x.h?'<button type="button" class="mw'+(hv[x.h]?' has':'')+'" data-h="'+esc(x.h)+'" lang="zh">'+esc(x.h)+'</button>':esc(x.t)}).join('');
      return '<div class="mline" data-li="'+i+'"'+(ln.t!=null?' data-t="'+ln.t+'"':'')+'><div class="zh" lang="zh">'+z+'</div>'+(ln.mn?'<div class="m">'+esc(ln.mn)+'</div>':'')+'</div>';
    }).join('');
    $('mBody').innerHTML='<div class="card"><div class="between"><button class="btn ghost small" type="button" id="mBack">←</button><span class="badge">'+(it.level?'HSK '+it.level:'')+'</span></div>'+
      '<h2>'+esc(it.title)+'</h2>'+(it.titleZh?'<div class="m" lang="zh">'+esc(it.titleZh)+'</div>':'')+mediaPlayer(it)+'<div class="hint">'+esc(T('mTapHint'))+'</div></div>'+
      '<div class="card" id="mWord" hidden></div>'+
      '<div class="card"><div class="mlines">'+(lines||'<div class="empty">'+T('mNoLines')+'</div>')+'</div></div>'+
      '<div class="card"><div class="between"><h3>'+esc(T('mNew',{n:nw.length}))+'</h3>'+(nw.length?'<button class="btn small" type="button" id="mAddAll">'+esc(T('mAddAll'))+'</button>':'')+'</div>'+
      (nw.length?'<div class="list">'+nw.map(function(w){return '<div class="w"><span class="h" lang="zh">'+esc(w.h)+'</span><span><span class="p">'+esc(w.p)+'</span><br><span class="m">'+esc(w.m)+'</span></span><span class="badge">HSK '+w.l+'</span><button class="btn small ghost" type="button" data-ma="'+esc(w.h)+'">+</button></div>'}).join('')+'</div>':'<div class="empty">'+T('mAllKnown')+'</div>')+
      (ws.length>=4?'<button class="btn" type="button" id="mQuizBtn">'+esc(T('mQuiz'))+'</button>':'')+'<div id="mQuiz"></div></div>';
    var gz=(it.lines||[]).map(function(l){return l.zh}).join('\n');
    if(gz.trim()){$('mBody').insertAdjacentHTML('beforeend','<div class="card"><h3>📖 '+esc(T('glTitle'))+'</h3><div class="list" id="mGl"><div class="hint">…</div></div></div>');glossFor(gz).then(function(h){var g=$('mGl');if(g)g.innerHTML=h})}
    var v=$('mVid'), player=$('mPlayer');
    if(v&&player){
      var play=player.querySelector('[data-mp-play]'), seek=player.querySelector('[data-mp-seek]'), time=player.querySelector('[data-mp-time]'), speed=player.querySelector('[data-mp-speed]');
      var speeds=[1,1.25,1.5,2,0.75], speedIndex=0, fmt=function(n){if(!isFinite(n))return '0:00';var m=Math.floor(n/60),ss=Math.floor(n%60);return m+':'+(ss<10?'0':'')+ss};
      function syncPlayer(){if(time)time.textContent=fmt(v.currentTime)+' / '+fmt(v.duration);if(seek&&isFinite(v.duration)&&v.duration>0)seek.value=Math.round(v.currentTime/v.duration*1000);if(play)play.textContent=v.paused?'▶':'Ⅱ'}
      if(play)play.addEventListener('click',function(){if(v.paused)v.play().catch(function(){toast('Видео тоглуулах боломжгүй байна')});else v.pause()});
      if(seek)seek.addEventListener('input',function(){if(isFinite(v.duration))v.currentTime=(+seek.value/1000)*v.duration});
      if(speed)speed.addEventListener('click',function(){speedIndex=(speedIndex+1)%speeds.length;v.playbackRate=speeds[speedIndex];speed.textContent=speeds[speedIndex]+'×'});
      var back=player.querySelector('[data-mp-back]'),forward=player.querySelector('[data-mp-forward]'),full=player.querySelector('[data-mp-full]');
      if(back)back.addEventListener('click',function(){v.currentTime=Math.max(0,v.currentTime-10)});
      if(forward)forward.addEventListener('click',function(){v.currentTime=Math.min(v.duration||v.currentTime+10,v.currentTime+10)});
      if(full)full.addEventListener('click',function(){var p=player;if(p.requestFullscreen)p.requestFullscreen();else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()});
      v.addEventListener('timeupdate',syncPlayer);v.addEventListener('loadedmetadata',syncPlayer);v.addEventListener('play',syncPlayer);v.addEventListener('pause',syncPlayer);v.addEventListener('ended',syncPlayer);
      v.addEventListener('error',function(){var s=$('mPlayerStatus');if(s){var url=v.currentSrc||v.src;s.hidden=false;s.innerHTML='<b>Видео ачаалж чадсангүй.</b><span>Сүлжээ эсвэл эх файлын хандалтыг шалгана уу.</span><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Видео файлыг тусад нь нээх ↗</a>'}});v.addEventListener('loadeddata',function(){var s=$('mPlayerStatus');if(s)s.hidden=true});
      v.addEventListener('click',function(){if(v.paused)v.play().catch(function(){});else v.pause()});
    }
    if(v&&(it.lines||[]).some(function(l){return l.t!=null}))v.addEventListener('timeupdate',function(){
      var cur=-1;(it.lines||[]).forEach(function(l,i){if(l.t!=null&&l.t<=v.currentTime)cur=i});
      document.querySelectorAll('.mline').forEach(function(e){e.classList.toggle('on',+e.dataset.li===cur)});
    });
  }
  function mediaAdd(h){
    if(haveSet()[h])return false;
    var hit=hskLookup(h);if(!hit)return false;var m=hM(h);if(!m)return false;
    addWord(h,hP(h,hit.p),m,'',TODAY,hit.l);return true;
  }
  function mediaWordCard(h){
    var hit=hskLookup(h),has=haveSet()[h],m=hM(h);
    var b=$('mWord');b.hidden=false;
    b.innerHTML='<div class="between"><span class="h big" lang="zh">'+esc(h)+'</span><span class="badge">HSK '+hit.l+'</span></div><div class="p">'+esc(hP(h,hit.p))+'</div><div class="m">'+esc(m||'—')+'</div>'+
      '<div class="row"><button class="btn ghost small" type="button" data-msp="'+esc(h)+'">🔊</button>'+(has?'<span class="hint">'+esc(T('mHave'))+'</span>':(m?'<button class="btn small" type="button" data-ma="'+esc(h)+'">+ '+esc(T('mAddOne'))+'</button>':''))+'</div>';
    b.scrollIntoView({block:'nearest',behavior:'smooth'});
  }
  function mediaQuiz(it){
    var ws=mediaWords(it).filter(function(w){return w.m});
    var pool=ws.slice().sort(function(){return Math.random()-.5}).slice(0,8);
    var all=Object.keys(HSKD||buildD(HSKRAW));
    function wrong(ex){var o=[],g=0;while(o.length<3&&g++<400){var h=all[Math.floor(Math.random()*all.length)],m=hM(h);if(m&&m!==ex&&o.indexOf(m)<0)o.push(m)}return o}
    MED.quiz={q:pool.map(function(w){var opts=wrong(w.m).concat([w.m]).sort(function(){return Math.random()-.5});return {w:w,opts:opts}}),i:0,ok:0};
    renderMediaQuiz();
  }
  function renderMediaQuiz(){
    var Q=MED.quiz,box=$('mQuiz');if(!Q||!box)return;
    if(Q.i>=Q.q.length){box.innerHTML='<div class="card"><h3>'+esc(T('mScore',{a:Q.ok,b:Q.q.length}))+'</h3><button class="btn small" type="button" id="mQuizBtn2">'+esc(T('exAgain'))+'</button></div>';return}
    var x=Q.q[Q.i];
    box.innerHTML='<div class="card"><div class="hint">'+(Q.i+1)+'/'+Q.q.length+'</div><div class="h big" lang="zh">'+esc(x.w.h)+'</div><div class="p">'+esc(x.w.p)+'</div><div class="list">'+
      x.opts.map(function(o){return '<button class="btn ghost" type="button" data-mo="'+esc(o)+'">'+esc(o)+'</button>'}).join('')+'</div></div>';
  }

  /* TikTok маягийн босоо лент: богино бичлэг автоматаар тоглож, хадмал цагтай гарч, үг дээр дарж сурна */
