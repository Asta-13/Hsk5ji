  /* ---------- 🌍 Дэлхий: улс орон · сансар · түүхэнд өнөөдөр · урам (data/world.json) ---------- */
  function worldLoad(){
    if(WLD.items)return Promise.resolve(WLD.items);
    if(WLD.loading)return WLD.loading;
    WLD.loading=Promise.all([fetch('data/world.json').then(function(r){return r.ok?r.json():{items:[]}}),fetch('data/world-dict.json').then(function(r){return r.ok?r.json():{}}).catch(function(){return {}}),fetch('data/news.json').then(function(r){return r.ok?r.json():{items:[]}}).catch(function(){return {items:[]}})]).then(function(a){WDICT=a[1]||{};WLD.news=(a[2]&&a[2].items)||[];WLD.items=(a[0].items||[]).concat(WLD.news);return WLD.items}).catch(function(){WLD.loading=null;return []});
    return WLD.loading;
  }
  function dayNum(){return Math.floor((Date.parse(TODAY)-Date.parse(TODAY.slice(0,4)+'-01-01'))/864e5)}
  function wById(id){return (WLD.items||[]).filter(function(x){return x.id===id})[0]}
  function worldPool(){
    var md=TODAY.slice(5),it=WLD.items||[];
    var hist=it.filter(function(x){return x.cat==='history'&&x.d===md});
    var rest=it.filter(function(x){return x.cat!=='wisdom'&&x.cat!=='history'&&!/^news/.test(x.cat)});
    var k=rest.length?dayNum()%rest.length:0;
    return hist.concat(rest.slice(k),rest.slice(0,k));
  }
  function worldFeedList(){
    var md=TODAY.slice(5),it=WLD.items||[],seed=dayNum()+1;
    function rnd(){seed=(seed*1103515245+12345)%2147483648;return seed/2147483648}
    var hist=it.filter(function(x){return x.cat==='history'&&x.d===md});
    var mid=it.filter(function(x){return x.cat!=='wisdom'&&!(x.cat==='history'&&x.d===md)});
    for(var i=mid.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),tmp=mid[i];mid[i]=mid[j];mid[j]=tmp}
    var nws=mid.filter(function(x){return /^news/.test(x.cat)}).sort(function(p,q){return (q.ts||'')<(p.ts||'')?-1:1});mid=mid.filter(function(x){return !/^news/.test(x.cat)});
    var all=nws.concat(hist,mid,it.filter(function(x){return x.cat==='wisdom'}));
    var nw=MED.kind==='news',cc=nw?WLD.ncat:WLD.cat;
    all=all.filter(function(x){return nw===/^news/.test(x.cat)});
    return cc&&cc!=='all'?all.filter(function(x){return x.cat===cc}):all;
  }
  var NCATS=['all','newsw','newss','newst'],WCATS=['all','country','space','nature','science','history','culture','food','tech','wisdom'];
  function wCatBar(){
    var nw=MED.kind==='news',it=(WLD.items||[]).filter(function(x){return nw===/^news/.test(x.cat)}),cnt={all:it.length},cur=nw?WLD.ncat:WLD.cat;it.forEach(function(x){cnt[x.cat]=(cnt[x.cat]||0)+1});
    var ic={newsw:'📰',newss:'🔭',newst:'🤖',all:'✨',country:'🌏',space:'🪐',nature:'🌿',science:'🔬',history:'📜',culture:'🎎',food:'🍜',tech:'💡',wisdom:'💬'};
    return '<div class="wcats" id="wCats" role="group">'+(nw?NCATS:WCATS).filter(function(k){return cnt[k]}).map(function(k){
      return '<button type="button" class="chip" data-wc="'+k+'" aria-pressed="'+(cur===k)+'">'+ic[k]+' '+esc(T(k==='all'?'catAll':'cat'+k.charAt(0).toUpperCase()+k.slice(1)))+' <small>'+cnt[k]+'</small></button>';
    }).join('')+'</div>';
  }
  function worldQuote(){var q=(WLD.items||[]).filter(function(x){return x.cat==='wisdom'});return q.length?q[dayNum()%q.length]:null}
  function segW(s){
    if(!HSKD)HSKD=buildD(HSKRAW);
    var out=[],i=0,a=Array.from(String(s||''));
    while(i<a.length){
      var done=false;
      if(/[一-鿿]/.test(a[i])){
        for(var n=Math.min(6,a.length-i);n>=1;n--){
          var w=a.slice(i,i+n).join('');
          if(WDICT[w]){out.push({d:w});i+=n;done=true;break}
          if(HSKD&&HSKD[w]){out.push({h:w});i+=n;done=true;break}
        }
      }
      if(!done){out.push({t:a[i]});i++}
    }
    return out;
  }
  function zhRuby(s,hv,cls){
    var toks=(cls==='mfw'?segW(s):segZh(s));
    return toks.map(function(x,i){
      if(x.d)return '<button type="button" class="mfw xd" data-x="'+esc(x.d)+'" lang="zh"><ruby>'+esc(x.d)+'<rt>'+esc(WDICT[x.d][0])+'</rt></ruby></button>';
      if(!x.h){
        if(cls==='mfw'&&/[一-鿿]/.test(x.t))return '<button type="button" class="'+cls+' xc" data-x="'+esc(x.t)+'" data-ctx="'+esc(toks.slice(i,i+5).map(function(y){return y.t||y.h||y.d||''}).join('').slice(0,5))+'" lang="zh">'+esc(x.t)+'</button>';
        return esc(x.t);
      }
      var hit=hskLookup(x.h),nw=hv&&!hv[x.h]&&hM(x.h);
      return '<button type="button" class="'+cls+(nw?' new':'')+'" data-h="'+esc(x.h)+'" lang="zh"><ruby>'+esc(x.h)+'<rt>'+esc(hP(x.h,hit.p))+'</rt></ruby></button>';
    }).join('');
  }
  function wMeta(x){
    if(x.cat==='history')return T('wHist')+(x.y?' · '+x.y:(x.d?' · '+x.d:''));
    return T('cat'+x.cat.charAt(0).toUpperCase()+x.cat.slice(1))+(x.nd?' · '+x.nd:'');
  }
  function wTail(x){return x.mn?esc(x.mn):(x.u?'<a class="wsrc" href="'+esc(x.u)+'" target="_blank" rel="noopener">'+esc(T('wSrc'))+' ↗</a>':'')}
  function wLevel(x){var m=0;mediaWords({lines:[{zh:x.zh}]}).forEach(function(w){if(w.l>m)m=w.l});return m}
  function wKeys(x,hv){
    var ws=mediaWords({lines:[{zh:x.zh}]}).filter(function(w){return w.m});
    ws.sort(function(a,b){return (hv[a.h]?1:0)-(hv[b.h]?1:0)||a.l-b.l});
    ws=ws.slice(0,3);if(!ws.length)return '';
    return '<div class="wkeys"><span class="wkl">🔑 '+esc(T('wKeys'))+'</span>'+ws.map(function(w){return '<button type="button" class="mfw wkw'+(hv[w.h]?' have':'')+'" data-h="'+esc(w.h)+'"><b lang="zh">'+esc(w.h)+'</b><i>'+esc(w.p)+'</i><small>= '+esc(String(w.m).split(/[,;，；(（]/)[0].trim().slice(0,22))+'</small></button>'}).join('')+'</div>';
  }
  function wNewWords(x){var hv=haveSet();return mediaWords({lines:[{zh:x.zh}]}).filter(function(w){return !hv[w.h]&&w.m})}
  function worldCardRender(){
    var c=$('worldCard'),q=$('quote');if(!c)return;
    worldLoad().then(function(items){
      if(!items.length){c.hidden=true;if(q)q.hidden=true;return}
      var pool=worldPool(),x=pool[WLD.off%pool.length],hv=haveSet(),nw=wNewWords(x).length;
      c.hidden=false;c.className='card wcard w-'+x.cat;
      c.innerHTML='<div class="between"><span class="wbadge">'+x.e+' '+esc(wMeta(x))+'</span><span class="hint">'+esc(T('wHome'))+'</span></div>'+
        '<h3 class="wt">'+esc(x.t)+'</h3><div class="wzh" lang="zh">'+zhRuby(x.zh,hv,'wfw')+'</div><div class="wmn">'+wTail(x)+'</div>'+
        '<div class="row"><button class="btn small" type="button" data-wsay="'+x.id+'" aria-label="sound">🔊</button>'+(nw?'<button class="btn small ghost" type="button" data-wadd="'+x.id+'">'+esc(T('wAdd',{n:nw}))+'</button>':'')+
        '<button class="btn small ghost" type="button" data-wnext>'+esc(T('wNext'))+'</button><button class="btn small ghost" type="button" data-wopen>'+esc(T('wOpen'))+'</button></div>';
      var qt=worldQuote();
      if(q){
        if(qt){q.hidden=false;q.innerHTML='<span class="qlbl">💡 '+esc(T('wQuote'))+'</span><button type="button" class="qzh" data-wsay="'+qt.id+'" lang="zh">'+esc(qt.zh)+'</button><span class="qmn">'+esc(qt.mn)+'</span>'}
        else q.hidden=true;
      }
    });
  }
  function renderWorldFeed(){
    mediaStop();
    var box=$('mBody');
    worldLoad().then(function(){
      if((MED.kind!=='world'&&MED.kind!=='news')||MED.cur)return;
      var L=worldFeedList();
      if(!L.length){box.innerHTML=wCatBar()+'<div class="empty">'+T('mEmpty')+'</div>';return}
      var hv=haveSet();
      box.innerHTML=wCatBar()+'<div class="mfeed wfeed pin" id="wFeed">'+L.map(function(x,i){
        var nw=wNewWords(x).length;
        return '<section class="mslide wslide w-'+x.cat+'" data-wi="'+x.id+'"><div class="wtop"><span class="wbadge">'+x.e+' '+esc(wMeta(x))+'</span><span class="wnum">'+(i+1)+' / '+L.length+'</span></div>'+
          '<div class="wmid"><div class="wemo">'+x.e+'</div><h3 class="wtt" data-wsay="'+x.id+'">'+esc(x.t)+(wLevel(x)?' <span class="badge">HSK '+wLevel(x)+'</span>':'')+'</h3><div class="wzh" lang="zh">'+zhRuby(x.zh,hv,'mfw')+'</div><div class="wmn" data-wsay="'+x.id+'">'+wTail(x)+'</div>'+wKeys(x,hv)+'</div>'+
          '<div class="mfside"><button type="button" data-wsay="'+x.id+'" aria-label="sound">🔊</button><button type="button" data-wpy aria-label="pinyin">拼</button><button type="button" data-wwords="'+x.id+'">📚<small>'+nw+'</small></button><button type="button" data-wgl="'+x.id+'" aria-label="words">📖</button></div>'+
          (i===0?'<div class="wswipe">'+esc(T('wGuide'))+'<br>'+esc(T('wSwipe'))+'</div>':'')+'</section>';
      }).join('')+'</div><div class="card mfcard" id="wfCard" hidden></div>';
    });
  }
  /* ---------- Pleco маягийн ухаалаг карт: ямар ч үг, ямар ч иероглиф ---------- */
  var HZDATA=null,HZL=null,CDS={},HZMN=null;
  function hzLoad(){return HZL||(HZL=Promise.all([fetch('data/hanzi.json').then(function(r){return r.ok?r.json():{}}),fetch('data/hanzi-mn.json').then(function(r){return r.ok?r.json():{}}).catch(function(){return {}})]).then(function(a){HZMN=a[1]||{};HZDATA=a[0];return a[0]}).catch(function(){HZDATA={};return HZDATA}))}
  function cdShard(n){var k=(n<10?'0':'')+n;return CDS[k]||(CDS[k]=fetch('data/cd/'+k+'.json').then(function(r){return r.ok?r.json():{}}).catch(function(){return {}}))}
  function cdLoad(w){return cdShard(w.codePointAt(0)%64)}
  function enShort(d,n){return String(d||'').split(/[;,]/)[0].trim().slice(0,n||24)}
  var WCARD=null;
  function wAnyCard(h,ctx){
    var c=$('wfCard');if(!c)return;c.hidden=false;
    c.innerHTML='<div class="between"><span class="h big" lang="zh">'+esc(h)+'</span></div><div class="hint">…</div>';
    Promise.all([hzLoad(),cdLoad(h)]).then(function(r){
      var hz=r[0],sh=r[1],chars=Array.from(h);
      var note='';
      if(ctx&&chars.length===1&&!hskLookup(h)&&!WDICT[h]){ // орчин дахь үгийг олох
        var cs=Array.from(ctx);for(var n=cs.length;n>=2;n--){var w=cs.slice(0,n).join('');if(sh[w]||hskLookup(w)){note=h;h=w;chars=Array.from(h);break}}
      }
      var hit=hskLookup(h),m=hM(h),wd=WDICT[h],e=sh[h],en=null,py='';
      if(hit)py=hP(h,hit.p);else if(wd)py=wd[0];else if(e)py=e[0];else py=chars.map(function(x){return hz[x]?hz[x][0]:''}).join(' ');
      var mn=m||(wd&&wd[1])||(chars.length===1&&HZMN&&HZMN[h])||'';
      if(!mn){en=e?(e[1]+(e[3]?' · '+e[2]+': '+e[3]:'')).slice(0,110):(chars.length===1&&hz[h]?hz[h][1]:'')}
      var badge=hit?'HSK '+hit.l:(wd?T('wOutShort'):'');
      var html='<div class="between"><span class="h big" lang="zh">'+esc(h)+'</span>'+(badge?'<span class="badge">'+esc(badge)+'</span>':'')+'</div>'+
        (note?'<div class="hint">'+esc(note)+' → '+esc(h)+'</div>':'')+
        '<div class="p">'+esc(py)+'</div>'+
        (mn?'<div class="m">'+esc(mn)+'</div>':(en?'<div class="m"><span class="badge en">EN</span> '+esc(en)+'</div>':'<div class="hint">'+esc(T('wOutHsk'))+'</div>'));
      if(wd&&wd[2])html+='<div class="hint">'+esc(wd[2])+'</div>';
      // үсэг тус бүрийн утга
      if(chars.length>1){
        html+='<div class="wparts">'+chars.map(function(x){var d=hz[x],mm=shortM(x)||(d?enShort(d[1]):'');return '<span class="wpt"><b lang="zh">'+esc(x)+'</b><small>'+esc((d?d[0]:'')+(mm?' · '+mm:''))+'</small></span>'}).join('')+'</div>';
      }else{
        var ph=partsHint(h);if(ph)html+=ph;
        var ws=Object.keys(sh).filter(function(w){return w!==h&&w.charAt(0)===h&&w.length<=3&&w.length>1}).sort(function(a,b){return a.length-b.length||(a<b?-1:1)}).slice(0,6);
        if(ws.length)html+='<div class="wparts">'+ws.map(function(w){return '<button class="chip xw" type="button" data-xw="'+esc(w)+'" lang="zh">'+esc(w)+'</button>'}).join('')+'</div>';
      }
      var has=haveSet()[h],canHsk=hit&&m;
      WCARD={h:h,py:py,m:mn||en||''};
      html+='<div class="row"><button class="btn ghost small" type="button" data-msp="'+esc(h)+'">🔊</button>'+(has?'<span class="hint">'+esc(T('mHave'))+'</span>':(canHsk?'<button class="btn small" type="button" data-wfa="'+esc(h)+'">+ '+esc(T('mAddOne'))+'</button>':((mn||en)?'<button class="btn small" type="button" data-wfc="1">+ '+esc(T('mAddOne'))+'</button>':'')))+'<button class="btn small ghost" type="button" data-wfx>×</button></div>';
      c.innerHTML=html;
    });
  }
  function wCharCard(ch,ctx){wAnyCard(ch,ctx)}
  function wWordCard(h){wAnyCard(h)}
  document.addEventListener('click',function(e){
    var t=e.target;if(!t.closest)return;
    var b;
    if((b=t.closest('[data-wc]'))){if(MED.kind==='news')WLD.ncat=b.dataset.wc;else WLD.cat=b.dataset.wc;renderWorldFeed();return}
    if((b=t.closest('[data-wsay]'))){var x=wById(b.dataset.wsay);x&&speak(x.zh);return}
    if(t.closest('[data-wnext]')){WLD.off++;worldCardRender();return}
    if(t.closest('[data-txgo]')){var ti=$('txIn');if(ti)txSet(ti.value);
      if(!isPrem()){var u=txUse();if(u>=TXF.n){var o=$('txOut');if(o)o.innerHTML='<div class="card prlock"><p>'+esc(T('prTxDone',{n:TXF.n}))+'</p><button class="btn" type="button" data-prgo="1">'+esc(T('prOpen'))+'</button></div>';return}txUse(1)}
      renderTextOut();return}
    if(t.closest('[data-txclr]')){txSet('');var tc=$('txIn');if(tc){tc.value='';tc.focus()}renderTextOut();return}
    if(t.closest('[data-txadd]')){
      var hv3=haveSet(),n4=0;
      var lim=isPrem()?1e9:10,nwl=mediaWords({lines:[{zh:txGet()}]}).filter(function(w){return !hv3[w.h]&&w.m});
      nwl.forEach(function(w){if(n4<lim&&mediaAdd(w.h))n4++});if(nwl.length>lim&&n4>=lim)toast(T('prAddLim',{n:lim}),'think');
      if(n4){syncSummary(TODAY);toast(T('tAddedN',{n:n4}),'cheer');renderAll();renderTextOut()}return}
    if(t.closest('[data-wopen]')){MED.kind='world';MED.userK=1;MED.cur=null;showTab('media');return}
    if((b=t.closest('[data-wadd]'))){
      var x2=wById(b.dataset.wadd),n=0;
      x2&&wNewWords(x2).forEach(function(w){if(mediaAdd(w.h))n++});
      if(n){syncSummary(TODAY);toast(T('tAddedN',{n:n}),'cheer');renderAll()}return}
    if(t.closest('#worldCard')&&(b=t.closest('.wfw'))){
      var h=b.dataset.h,hit=hskLookup(h);speak(h);toast(h+' · '+hP(h,hit&&hit.p)+' — '+(hM(h)||''),'think');return}
    if(!t.closest('#wFeed')&&!t.closest('#wfCard')&&!t.closest('#txOut'))return;
    if(t.closest('[data-wpy]')){var f=$('wFeed');f.classList.toggle('pin');return}
    if((b=t.closest('[data-wgl]'))){var xg=wById(b.dataset.wgl),cg=$('wfCard');if(xg&&cg){cg.hidden=false;cg.innerHTML='<div class="between"><b>📖 '+esc(T('glTitle'))+'</b><button class="btn small ghost" type="button" data-wfx>×</button></div><div class="list">…</div>';glossFor(xg.zh).then(function(h){cg.innerHTML='<div class="between"><b>📖 '+esc(T('glTitle'))+'</b><button class="btn small ghost" type="button" data-wfx>×</button></div><div class="list">'+h+'</div>';cg.scrollIntoView({block:'nearest',behavior:'smooth'})})}return}
    if((b=t.closest('[data-wwords]'))){
      var x3=wById(b.dataset.wwords),n3=0;
      x3&&wNewWords(x3).forEach(function(w){if(mediaAdd(w.h))n3++});
      if(n3){syncSummary(TODAY);toast(T('tAddedN',{n:n3}),'cheer');renderAll();var sl=b.closest('.wslide');sl.querySelectorAll('.mfw.new').forEach(function(z){z.classList.remove('new')});b.querySelector('small').textContent='0'}
      else toast(T('mAllKnown'));
      return}
    if((b=t.closest('[data-xw]'))){wAnyCard(b.dataset.xw);return}
    if((b=t.closest('.mfw'))){if(b.dataset.x){wCharCard(b.dataset.x,b.dataset.ctx);return}wWordCard(b.dataset.h);return}
    if(t.closest('[data-wfc]')){var cd=WCARD;if(cd&&cd.m&&!haveSet()[cd.h]){var ch2=hskLookup(cd.h);addWord(cd.h,cd.py,cd.m.slice(0,120),'',TODAY,ch2?ch2.l:((+$('fL').value)||1));syncSummary(TODAY);toast(T('tAdded'),'cheer');renderAll();wAnyCard(cd.h)}return}
    if((b=t.closest('[data-wfa]'))){if(mediaAdd(b.dataset.wfa)){syncSummary(TODAY);toast(T('tAdded'),'cheer');renderAll();wWordCard(b.dataset.wfa)}return}
    if(t.closest('[data-wfx]')){$('wfCard').hidden=true}
  });
  function feedItems(items){var L=items.filter(function(x){return x.srcType==='file'&&/\.(mp4|webm)$/i.test(x.src||'')});return L.filter(function(x){return x.story}).reverse().concat(L.filter(function(x){return !x.story}))}
  function mediaStop(){document.querySelectorAll('#mBody video,#mBody audio').forEach(function(v){try{v.pause()}catch(e){}});if(MED&&MED.obs){MED.obs.disconnect();MED.obs=null}}
  function isAud(x){return /\.(mp3|m4a|wav|ogg)$/i.test(x.src||'')}
  function lineEnd(L,i){var l=L[i];return l.e!=null?l.e:(L[i+1]&&L[i+1].t!=null?L[i+1].t:l.t+4)}
  function capHtml(ln){
    var hv=haveSet();
    var z=segZh(ln.zh).map(function(x){
      if(!x.h)return esc(x.t);
      var hit=hskLookup(x.h),nw=!hv[x.h]&&hM(x.h);
      return '<button type="button" class="mfw'+(nw?' new':'')+'" data-h="'+esc(x.h)+'" lang="zh"><ruby>'+esc(x.h)+'<rt>'+esc(hP(x.h,hit.p))+'</rt></ruby></button>';
    }).join('');
    return '<div class="mfz">'+z+'</div>'+(ln.mn?'<div class="mfm">'+esc(ln.mn)+'</div>':'');
  }
  function fmtT(x){x=+x;if(!isFinite(x)||x<0)x=0;return Math.floor(x/60)+':'+('0'+Math.floor(x%60)).slice(-2)}
  function hueOf(str){var h=0;String(str||'').split('').forEach(function(c){h=(h*31+c.charCodeAt(0))%360});return h}
  function feedCap(slide,it){
    var v=slide.querySelector('video,audio'),ct=v.currentTime,L=it.lines||[],cur=-1;
    L.forEach(function(l,i){if(l.t==null)return;if(l.t<=ct&&ct<lineEnd(L,i))cur=i});
    /* 🔁 нэг мөрийг давтаж сонсох */
    if(MED.loop){
      if(slide._lp==null&&cur>=0)slide._lp=cur;
      var lp=slide._lp;
      if(lp!=null&&L[lp]&&L[lp].t!=null&&cur!==lp&&ct>=lineEnd(L,lp)-.25){v.currentTime=L[lp].t;cur=lp}
    }else slide._lp=null;
    if(slide._cur!==cur){slide._cur=cur;slide.querySelector('.mfcap').innerHTML=cur<0?'':capHtml(L[cur])}
    var b=slide.querySelector('.mfbar i');if(b&&v.duration)b.style.width=(100*ct/v.duration)+'%';
    var t0=slide.querySelector('.mft0');if(t0){t0.textContent=fmtT(ct);slide.querySelector('.mft1').textContent=fmtT(v.duration)}
  }
  function renderMediaFeed(items){
    mediaStop();
    var L=feedItems(items),box=$('mBody');
    if(!L.length){box.innerHTML='<div class="empty">'+T('mFeedEmpty')+'</div>';return}
    var hv=haveSet();
    box.innerHTML='<div class="mfeed'+(MED.pin?' pin':'')+'" id="mFeed">'+L.map(function(x,i){
      var nw=mediaWords(x).filter(function(w){return !hv[w.h]&&w.m}).length;
      var au=isAud(x),pre=(i<2?'auto':'metadata'),src=esc(encodeURI(x.src));
      return '<section class="mslide'+(au?' aud':'')+'" data-fi="'+i+'"'+(au?' style="--h:'+hueOf(x.title||x.id)+'"':'')+'>'+(au?'<audio class="mfa" loop preload="'+pre+'" src="'+src+'"></audio><div class="mfcov"><div class="mfdisc"><span>🎵</span></div><div class="mfct">'+esc(x.title)+'</div>'+(x.titleZh?'<div class="mfcz" lang="zh">'+esc(x.titleZh)+'</div>':'')+(x.level?'<span class="badge">HSK '+x.level+'</span>':'')+'<div class="mfeq"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="mftime"><span class="mft0">0:00</span><span class="mft1">0:00</span></div><div class="mfplay" aria-hidden="true">▶</div></div>':'<video class="mfv" playsinline webkit-playsinline loop preload="'+pre+'" src="'+src+'"></video>')+'<button class="mfcenter" type="button" data-mfplay aria-label="Play or pause">▶</button><div class="mfcap"></div>'+
        (x.story||au?'':'<div class="mftop"><b>'+esc(x.title)+'</b>'+(x.level?'<span class="badge">HSK '+x.level+'</span>':'')+'</div>')+
        '<div class="mfside"><button type="button" data-mfsnd aria-label="sound">'+(MED.muted?'🔇':'🔊')+'</button><button type="button" data-mfpy aria-label="pinyin">拼</button><button type="button" data-mfloop aria-label="repeat line" class="'+(MED.loop?'on':'')+'">🔁</button><button type="button" data-mfspd aria-label="speed">'+(MED.spd||1)+'×</button><button type="button" data-mfwords>📚<small>'+nw+'</small></button></div><div class="mfbar"><i></i></div></section>';
    }).join('')+'</div><div class="card mfcard" id="mfCard" hidden></div>';
    var feed=$('mFeed');
    MED.obs=new IntersectionObserver(function(es){es.forEach(function(en){
      var v=en.target.querySelector('video,audio');
      if(en.isIntersecting&&en.intersectionRatio>=.6){v.muted=MED.muted;v.playbackRate=MED.spd||1;v.play().catch(function(){});$('mfCard').hidden=true}
      else{v.pause()}
    })},{root:feed,threshold:[.6]});
    feed.querySelectorAll('.mslide').forEach(function(sl,i){
      var v=sl.querySelector('video,audio');v.muted=MED.muted;
      v.addEventListener('timeupdate',function(){feedCap(sl,L[i])});v.addEventListener('loadedmetadata',function(){feedCap(sl,L[i])});
      v.addEventListener('play',function(){sl.classList.add('playing')});v.addEventListener('pause',function(){sl.classList.remove('playing')});
      MED.obs.observe(sl);
    });
    MED.feed=L;
  }
  function feedWordsSheet(it){
    var hv=haveSet(),nw=mediaWords(it).filter(function(w){return !hv[w.h]&&w.m}),c=$('mfCard');
    c.hidden=false;c.dataset.it=it.id;
    c.innerHTML='<div class="between"><h3>'+esc(T('mNew',{n:nw.length}))+'</h3><button class="btn small ghost" type="button" data-mfx>×</button></div>'+
      (nw.length?'<div class="list">'+nw.map(function(w){return '<div class="w mrow"><span class="h" lang="zh">'+esc(w.h)+'</span><span><span class="p">'+esc(w.p)+'</span><br><span class="m">'+esc(w.m)+'</span></span><span class="badge">HSK '+w.l+'</span><button class="btn small ghost" type="button" data-mfa="'+esc(w.h)+'">+</button></div>'}).join('')+'</div><button class="btn" type="button" data-mfall>'+esc(T('mAddAll'))+'</button>':'<div class="empty">'+T('mAllKnown')+'</div>');
  }
  function feedWordCard(h,slide){
    var hit=hskLookup(h),m=hM(h),has=haveSet()[h],c=$('mfCard');
    var v=slide.querySelector('video,audio');v.pause();
    c.hidden=false;c.dataset.it='';
    c.innerHTML='<div class="between"><span class="h big" lang="zh">'+esc(h)+'</span><span class="badge">HSK '+hit.l+'</span></div><div class="p">'+esc(hP(h,hit.p))+'</div><div class="m">'+esc(m||'—')+'</div>'+
      '<div class="row"><button class="btn ghost small" type="button" data-msp="'+esc(h)+'">🔊</button>'+(has?'<span class="hint">'+esc(T('mHave'))+'</span>':(m?'<button class="btn small" type="button" data-mfa="'+esc(h)+'">+ '+esc(T('mAddOne'))+'</button>':''))+'<button class="btn small ghost" type="button" data-mfx>▶</button></div>';
  }
  document.addEventListener('click',function(e){
    var t=e.target;if(!t.closest||!t.closest('#p-media')||!$('mFeed'))return;
    var sl=t.closest('.mslide'),b;
    var it=sl&&MED.feed[+sl.dataset.fi];
    if(t.closest('[data-mfplay]')){var pv=sl&&sl.querySelector('video,audio');if(pv){if(pv.paused)pv.play().catch(function(){});else pv.pause()}return}
    if(sl&&t.closest('.mfv')){var tapv=sl.querySelector('video,audio');if(tapv){if(tapv.paused)tapv.play().catch(function(){});else tapv.pause()}return}
    if(t.closest('[data-mfsnd]')){MED.muted=!MED.muted;document.querySelectorAll('#mFeed video,#mFeed audio').forEach(function(v){v.muted=MED.muted});document.querySelectorAll('[data-mfsnd]').forEach(function(x){x.textContent=MED.muted?'🔇':'🔊'});return}
    if(t.closest('[data-mfloop]')){MED.loop=!MED.loop;document.querySelectorAll('#mFeed .mslide').forEach(function(s){s._lp=null});document.querySelectorAll('[data-mfloop]').forEach(function(x){x.classList.toggle('on',MED.loop)});toast(MED.loop?'🔁 ON':'🔁 OFF');return}
    if(t.closest('[data-mfspd]')){MED.spd=MED.spd===1||!MED.spd?.75:(MED.spd===.75?.5:1);document.querySelectorAll('#mFeed video,#mFeed audio').forEach(function(v){v.playbackRate=MED.spd});document.querySelectorAll('[data-mfspd]').forEach(function(x){x.textContent=MED.spd+'×'});return}
    if(t.closest('[data-mfpy]')){MED.pin=!MED.pin;$('mFeed').classList.toggle('pin',MED.pin);return}
    if(t.closest('[data-mfwords]')){sl.querySelector('video,audio').pause();feedWordsSheet(it);return}
    if((b=t.closest('.mfw'))){feedWordCard(b.dataset.h,sl);return}
    if(t.closest('[data-mfx]')){$('mfCard').hidden=true;var a=document.querySelector('.mslide video:not([paused])');document.querySelectorAll('#mFeed .mslide').forEach(function(s){var r=s.getBoundingClientRect(),f=$('mFeed').getBoundingClientRect();if(r.top>=f.top-10&&r.top<f.top+f.height/2)s.querySelector('video,audio').play().catch(function(){})});return}
    if((b=t.closest('[data-mfa]'))){
      if(mediaAdd(b.dataset.mfa)){syncSummary(TODAY);toast(T('tAdded'),'cheer');var cid=$('mfCard').dataset.it,fy=$('mFeed').scrollTop;renderAll();if(cid){var x2=MED.feed.filter(function(z){return z.id===cid})[0];x2&&feedWordsSheet(x2)}else $('mfCard').hidden=true}
      return}
    if(t.closest('[data-mfall]')){
      var it2=MED.feed.filter(function(z){return z.id===$('mfCard').dataset.it})[0],n=0;
      it2&&mediaWords(it2).forEach(function(w){if(mediaAdd(w.h))n++});
      if(n){syncSummary(TODAY);toast(T('tAddedN',{n:n}),'cheer');renderAll();feedWordsSheet(it2)}return}
    if(sl&&(b=t.closest('.mfbar'))){var av=sl.querySelector('video,audio'),rc=b.getBoundingClientRect();if(av.duration)av.currentTime=Math.max(0,Math.min(1,(e.clientX-rc.left)/rc.width))*av.duration;return}
    if(sl&&t.closest('.mfv,.mfcov')){var v=sl.querySelector('video,audio');v.paused?v.play().catch(function(){}):v.pause()}
  });
  function parseLines(txt){
    return String(txt||'').split('\n').map(function(r){return r.trim()}).filter(Boolean).map(function(r){
      var t=null,m=/^(\d+):(\d{2})\s+/.exec(r);if(m){t=+m[1]*60+ +m[2];r=r.slice(m[0].length)}
      var p=r.split(/\s*\|\s*/);return {t:t,zh:p[0],mn:p[1]||''};
    }).filter(function(l){return l.zh}).map(function(l){if(l.t==null)delete l.t;return l});
  }
  function renderMediaAdmin(){
    var box=$('mAdmin');if(!box||!isOwner)return;
    mediaLoad(true).then(function(items){
      var mine=items.filter(function(x){return !x.local});
      $('mAdList').innerHTML=mine.length?mine.map(function(x){return '<div class="between"><span>'+esc(x.title)+' <small>('+esc(x.kind)+')</small></span><button class="btn small ghost" type="button" data-mdel="'+esc(x.id)+'">×</button></div>'}).join(''):'<div class="hint">'+esc(T('mEmpty'))+'</div>';
    });
  }
  $('mSave').addEventListener('click',async function(){
    if(!sb||!isOwner)return;
    var title=$('mTitle').value.trim(),lines=parseLines($('mText').value),src=$('mSrc').value.trim();
    if(!title||!lines.length){toast(T('mNeed'),'oops');return}
    var type=ytId(src)?'youtube':(/^media\/[^\/\\<>"'?#]+\.(mp4|mp3|m4a|wav|ogg|webm)$/i.test(src)?'file':'none');
    var row={id:'m_'+Date.now().toString(36),kind:$('mKind').value,level:+$('mLvl').value||null,title:title,title_zh:$('mTitleZh').value.trim(),src_type:type,src:type==='youtube'?ytId(src):(type==='file'?src:''),lines:lines};
    var x=await sb.from('media').insert(row);
    if(x.error){toast(String(x.error.message||x.error));return}
    ['mTitle','mTitleZh','mSrc','mText'].forEach(function(i){$(i).value=''});
    toast(T('mSaved'),'cheer');MED.items=null;renderMediaAdmin();
  });
  document.addEventListener('click',async function(e){
    var t=e.target;if(!t.closest)return;
    var d=t.closest('[data-mdel]');if(d&&isOwner&&sb){var x=await sb.from('media').delete().eq('id',d.dataset.mdel);if(!x.error){MED.items=null;renderMediaAdmin()}return}
    if(!t.closest('#p-media'))return;
    var b;
    if((b=t.closest('[data-mk]'))){MED.kind=b.dataset.mk;MED.userK=1;renderMedia();return}
    if((b=t.closest('[data-mi]'))){MED.cur=b.dataset.mi;window.scrollTo(0,0);renderMedia();return}
    if(t.closest('#mBack')){MED.cur=null;MED.quiz=null;renderMedia();return}
    if((b=t.closest('.mw'))){mediaWordCard(b.dataset.h);return}
    if((b=t.closest('[data-msp]'))){speak(b.dataset.msp);return}
    if((b=t.closest('[data-ma]'))){
      if(mediaAdd(b.dataset.ma)){syncSummary(TODAY);toast(T('tAdded'),'cheer');var y=window.scrollY;renderAll();renderMedia();setTimeout(function(){window.scrollTo(0,y)},60)}
      return}
    if(t.closest('#mAddAll')){
      var it=MED.items.filter(function(x){return x.id===MED.cur})[0],n=0;
      mediaWords(it).forEach(function(w){if(mediaAdd(w.h))n++});
      if(n){syncSummary(TODAY);toast(T('tAddedN',{n:n}),'cheer');renderAll();renderMedia()}return}
    if(t.closest('#mQuizBtn')||t.closest('#mQuizBtn2')){mediaQuiz(MED.items.filter(function(x){return x.id===MED.cur})[0]);return}
    if((b=t.closest('[data-mo]'))&&MED.quiz){
      var Q=MED.quiz,x2=Q.q[Q.i];if(b.dataset.mo===x2.w.m)Q.ok++;else toast(x2.w.h+' = '+x2.w.m,'think');
      Q.i++;renderMediaQuiz()}
  });

