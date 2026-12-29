  /* ---------- pinyin ---------- */
  function toneMark(s){
    return s.replace(/([a-züv:]+)([1-5])/gi,function(m,syl,t){
      t=+t;syl=syl.replace(/u:|v/gi,'ü').toLowerCase();if(t===5)return syl;
      var TT={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù','ü':'ǖǘǚǜ'},i=-1;
      if(syl.indexOf('a')>-1)i=syl.indexOf('a');else if(syl.indexOf('e')>-1)i=syl.indexOf('e');
      else if(syl.indexOf('ou')>-1)i=syl.indexOf('o');
      else{var mm=syl.match(/[iouü](?![\s\S]*[iouü])/);i=mm?mm.index:-1}
      if(i<0)return syl;return syl.slice(0,i)+TT[syl[i]][t-1]+syl.slice(i+1);
    });
  }

  /* ---------- words ---------- */
  var freshIds={},wlLv=0,sureId=null;
  function addWord(h,p,m,e,d,l){
    var id='w_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    var w={id:id,l:l,h:h,p:toneMark(p),m:m,e:e||'',d:d,box:0,due:iso(plus(parseIso(d),1))};
    S.words[id]=w;freshIds[id]=1;pWord(w);return w;
  }
  $('addForm').addEventListener('submit',function(ev){
    ev.preventDefault();
    var h=$('fH').value.trim(),m=$('fM').value.trim();
    if(!h||!m){toast(T('tNeedWord'),'oops');return}
    if(wordsArr().some(function(w){return w.h===h})){toast(T('tDupMine'),'oops');return}
    var d=$('fD').value||TODAY;
    addWord(h,$('fP').value.trim(),m,$('fE').value.trim(),d,+$('fL').value);
    syncSummary(d);
    $('fH').value='';$('fP').value='';$('fM').value='';$('fE').value='';$('fH').focus();$('fInfo').innerHTML='';autoP='';fhSeq++;
    toast(T('tAdded'),'cheer');renderAll();
  });
  $('bulkBtn').addEventListener('click',function(){
    var lines=$('bulk').value.split('\n'),n=0,dup=0,bad=[],d=$('fD').value||TODAY,l=+$('fL').value;
    var have={};wordsArr().forEach(function(w){have[w.h]=1});
    lines.forEach(function(ln,i){
      if(!ln.trim())return;
      var p=ln.split(/\s*[|\t]\s*/);
      if(p.length<2||!p[0].trim()||!(p.length===2?p[1]:p[2]||'').trim()){bad.push(i+1);return}
      var h=p[0].trim(),py=p.length===2?'':p[1].trim(),m=(p.length===2?p[1]:p[2]).trim(),e=(p[3]||'').trim();
      if(have[h]){dup++;return}
      have[h]=1;
      var hit=hskLookup(h);
      addWord(h,py||(hit?hit.p:''),m,e,d,hit?hit.l:l);
      n++;
    });
    if(n)syncSummary(d);
    $('bulk').value=lines.filter(function(x,i){return bad.indexOf(i+1)>-1}).join('\n');
    if(bad.length)toast(T('tBadLines',{l:bad.join(', ')}),'oops');
    else if(n||dup)toast((n?T('tAddedN',{n:n}):'')+(n&&dup?' · ':'')+(dup?T('tDupN',{n:dup}):''));
    renderAll();
  });
  /* live check while typing a hanzi word: HSK level + who else added it */
  var fhT=null,fhSeq=0,autoP='';
  async function checkHan(){
    var h=$('fH').value.trim(),box=$('fInfo'),seq=++fhSeq;
    if(!h){box.innerHTML='';if($('fP').value===autoP)$('fP').value='';autoP='';return}
    var hit=hskLookup(h),html='<div>'+(hit?'<span class="badge">HSK '+hit.l+'</span> '+esc(T('hskFound',{n:hit.l})):esc(T('hskNone')))+'</div>';
    if(hit){
      $('fL').value=String(hit.l);
      if(!$('fP').value.trim()||$('fP').value===autoP){$('fP').value=hit.p;autoP=hit.p}
    }else if($('fP').value===autoP&&autoP){$('fP').value='';autoP=''}
    if(wordsArr().some(function(w){return w.h===h}))html+='<div><b>'+esc(T('dupMine'))+'</b></div>';
    box.innerHTML=html;
    if(!sb||!uid)return;
    try{
      var x=await sb.from('words').select('uid,m,p,l').eq('h',h).neq('uid',uid).limit(40);
      if(seq!==fhSeq||x.error||!x.data||!x.data.length)return;
      var users={},ms={};
      x.data.forEach(function(w){users[w.uid]=1;var k=String(w.m).trim();if(k&&!ms[k])ms[k]=w.p||''});
      var keys=Object.keys(ms).slice(0,6);
      html+='<div>'+esc(T('othersN',{n:Object.keys(users).length}))+'</div><div class="chips">'+
        keys.map(function(k){return '<button class="chip" type="button" data-um="'+esc(k)+'" data-up="'+esc(ms[k])+'">'+esc(k)+'</button>'}).join('')+'</div>';
      box.innerHTML=html;
    }catch(e){}
  }
  $('fH').addEventListener('input',function(){clearTimeout(fhT);fhT=setTimeout(checkHan,250)});
  $('fInfo').addEventListener('click',function(e){
    var b=e.target.closest('[data-um]');if(!b)return;
    $('fM').value=b.dataset.um;if(!$('fP').value.trim()&&b.dataset.up){$('fP').value=b.dataset.up}$('fM').focus();
  });
  /* 🧩 үгийн бүтэц: олон үсэгт үгийг үсэг тус бүрийн утгаар, нэг үсгийг бүрэлдэхүүнээр нь задалж харуулна */
  var RADMAP=null;
  function shortM(h){var m=hM(h)||(HZMN&&String(h).length===1?HZMN[h]:'');return m?String(m).split(/[,;，；(（]/)[0].trim().slice(0,16):''}
  /* түгээмэл радикалын утга (HSK үг биш бүрэлдэхүүн хэсгүүдэд) */
  var RADM={
    mn:{'亻':'хүн','氵':'ус','扌':'гар','艹':'өвс','讠':'үг хэл','口':'ам','女':'эмэгтэй','木':'мод','日':'нар','月':'сар, мах','心':'зүрх','忄':'зүрх','火':'гал','灬':'гал','土':'шороо','足':'хөл','饣':'хоол','钅':'металл','门':'хаалга','宀':'дээвэр','辶':'алхаа, зам','马':'морь','鸟':'шувуу','虫':'хорхой','雨':'бороо','目':'нүд','耳':'чих','手':'гар','山':'уул','石':'чулуу','禾':'тариа','竹':'хулс','米':'будаа','纟':'утас','车':'тэрэг','刂':'хутга','力':'хүч','田':'талбай','水':'ус','犭':'амьтан','衤':'хувцас','礻':'тахил','贝':'хясаа, мөнгө','攵':'цохих','彳':'алхах','刀':'хутга','工':'ажил','大':'том','小':'жижиг','人':'хүн','子':'хүүхэд','白':'цагаан','立':'зогсох','言':'үг','食':'хоол','金':'алт, металл','风':'салхи','页':'хуудас'},
    en:{'亻':'person','氵':'water','扌':'hand','艹':'grass','讠':'speech','口':'mouth','女':'woman','木':'tree','日':'sun','月':'moon, flesh','心':'heart','忄':'heart','火':'fire','灬':'fire','土':'earth','足':'foot','饣':'food','钅':'metal','门':'door','宀':'roof','辶':'walk','马':'horse','鸟':'bird','虫':'insect','雨':'rain','目':'eye','耳':'ear','手':'hand','山':'mountain','石':'stone','禾':'grain','竹':'bamboo','米':'rice','纟':'silk','车':'cart','刂':'knife','力':'power','田':'field','水':'water','犭':'animal','衤':'clothes','礻':'altar','贝':'shell, money','攵':'strike','彳':'step','刀':'knife','工':'work','大':'big','小':'small','人':'person','子':'child','白':'white','立':'stand','言':'speech','食':'food','金':'gold, metal','风':'wind','页':'page'}
  };
  function radM(x){var t=RADM[lang]||RADM.en;return t[x]||''}
  function partsHint(h){
    var cs=Array.from(String(h||'')),out=[];
    if(cs.length===1){
      if(!RADMAP){RADMAP={};try{if(Array.isArray(DATA.RAD))DATA.RAD.forEach(function(c){if(c&&c[0]&&Array.isArray(c[1]))RADMAP[c[0]]=c[1]})}catch(e){}}
      var d=RADMAP[h]||(DATA.DCP&&DATA.DCP[h]);if(!d)return '';
      d.forEach(function(x){var snd=x.charAt(0)==='~';x=x.replace(/^~/,'');var m=snd?'🔉':(shortM(x)||radM(x));out.push('<span class="wpt"><b lang="zh">'+esc(x)+'</b>'+(m?'<small>'+esc(m)+'</small>':'')+'</span>')});
    }else if(cs.length<=5){
      cs.forEach(function(c){if(!hskLookup(c))return;var m=shortM(c);if(m)out.push('<span class="wpt"><b lang="zh">'+esc(c)+'</b><small>'+esc(m)+'</small></span>')});
      if(out.length<2)return '';
    }else return '';
    return out.length?'<div class="wparts"><span class="wpl">🧩</span>'+out.join('<span class="wpp">+</span>')+'</div>':'';
  }
  function renderList(){
    var ws=wordsArr(),c={0:ws.length};ws.forEach(function(w){c[w.l]=(c[w.l]||0)+1});
    lvChips('wlLv',wlLv,true,c);
    if(wlLv)ws=ws.filter(function(w){return w.l===wlLv});
    if(wlQ){ws=ws.filter(function(w){return mq(w.h+' '+w.p+' '+w.m+' '+(w.e||''),wlQ)})}
    if(!ws.length){$('wordList').innerHTML=wlQ?emptyRes(wlQ,'wlQ'):'<div class="empty">'+T('noWords')+'</div>';return}
    var by={};ws.forEach(function(w){(by[w.d]=by[w.d]||[]).push(w)});
    $('wordList').innerHTML=Object.keys(by).sort().reverse().map(function(d){
      var arr=by[d].sort(function(a,b){return a.id<b.id?1:-1});
      return '<div class="day"><h3><span>'+fmt(parseIso(d))+(d===TODAY?' · '+T('todayTag'):'')+'</span><span class="muted">'+T('nWords',{n:arr.length})+'</span></h3>'+
        arr.map(function(w){
          return '<div class="w wc lv'+w.l+(freshIds[w.id]?' fresh':'')+'"><span class="h" lang="zh">'+hl(w.h,wlQ)+'</span><span><span class="p">'+(wlQ?hl(w.p,wlQ):tonePy(w.p))+'</span> <span class="badge">HSK '+w.l+'</span><br><span class="m">'+hl(w.m,wlQ)+'</span>'+partsHint(w.h)+(w.e?'<div class="wex" lang="zh">💬 '+hl(w.e,wlQ)+'</div>':'')+'</span>'+
            '<span class="wca"><button class="btn small ghost" type="button" data-speak="'+esc(w.h)+'" aria-label="Audio">🔊</button><button class="btn small ghost" type="button" data-write="'+esc(w.h)+'" aria-label="Write">✍</button><button class="x'+(sureId===w.id?' sure':'')+'" type="button" data-del="'+esc(w.id)+'">'+T(sureId===w.id?'delSure':'del')+'</button></span></div>';
        }).join('')+'</div>';
    }).join('');
    freshIds={};
  }
  $('wlLv').addEventListener('click',function(e){var b=e.target.closest('[data-l]');if(!b)return;wlLv=+b.dataset.l;renderList()});
  $('wordList').addEventListener('click',function(e){
    var b=e.target.closest('[data-del]');if(!b)return;var id=b.dataset.del;
    if(sureId===id){var w=S.words[id];delete S.words[id];sureId=null;if(w){pDelWord(w);syncSummary(w.d)}renderAll();toast(T('tDeleted'))}
    else{sureId=id;renderList();setTimeout(function(){if(sureId===id){sureId=null;renderList()}},3000)}
  });

  /* ---------- flashcards ---------- */
  var F={mode:'today',lv:0,ids:[],i:0,flipped:false,dir:'zh',shuffle:false,ok:0,no:0,busy:false,customList:''};
  var HPOOL={},H4POOL=null,H4MAP={};
  function hsk4Pool(){if(H4POOL)return H4POOL;H4POOL=(DATA.HSK4OFFICIAL||[]).map(function(x){var w={h:x.word,p:x.pinyin,m:x.translation,part:x.partOfSpeech||'',id:'h4:'+x.id,l:4,hsk4:1};H4MAP[w.id]=w;return w});return H4POOL}
  function hsk4Learned(){if(hasProfile()&&Array.isArray(S.profile.hsk4Learned))return S.profile.hsk4Learned;try{return JSON.parse(localStorage.getItem('hsk4-learned-v1')||'[]')}catch(e){return []}}
  function saveHsk4Learned(list){try{localStorage.setItem('hsk4-learned-v1',JSON.stringify(list))}catch(e){}if(hasProfile()){S.profile.hsk4Learned=list;pPatch({hsk4Learned:list})}}
  function markHsk4Learned(id,on){var a=hsk4Learned().slice(),i=a.indexOf(id);if(on&&i<0)a.push(id);if(!on&&i>=0)a.splice(i,1);saveHsk4Learned(a)}
  function hskPool(){
    var k=0;if(HPOOL[k])return HPOOL[k];var R=HR(),out=[],seen={};
    Object.keys(R).sort().forEach(function(l){R[l].split(',').forEach(function(it){var a=it.split('|');if(a[0]&&!seen[a[0]]){seen[a[0]]=1;out.push({h:a[0],p:a[1]||'',l:+l})}})});
    return HPOOL[k]=out;
  }
  function hskIds(){
    var hk=(S.profile&&S.profile.hk)||{},mx=lvOf();
    return hskPool().filter(function(x){return !hk[x.h]&&(F.lv?x.l===F.lv:x.l<=mx)&&hM(x.h)}).map(function(x){return 'h:'+x.h});
  }
  var SIMI=null;
  function pyKey(p){return String(p||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z\u00fc]/gi,'').toLowerCase()}
  function similar(h,p){
    if(!SIMI){SIMI={};hskPool().forEach(function(x){var k=pyKey(x.p);if(k)(SIMI[k]=SIMI[k]||[]).push(x)})}
    var k=pyKey(p),a=(SIMI[k]||[]).filter(function(x){return x.h!==h});
    if(h.length>1){var f=h.charAt(0);hskPool().forEach(function(x){if(x.h!==h&&x.h.length>1&&x.h.charAt(0)===f&&a.indexOf(x)<0)a.push(x)})}
    return a.slice(0,4);
  }
  function simHtml(w){
    var a=similar(w.h,w.p);if(!a.length)return '';
    return '<div class="sim">'+esc(T('similarLbl'))+' '+a.map(function(x){return '<span lang="zh">'+esc(x.h)+'</span> <small>'+esc(x.p)+' '+esc(mn(hM(x.h)||''))+'</small>'}).join(' · ')+'</div>';
  }
  var EXS=null;
  function exSent(h){
    if(!EXS){EXS=[];try{GRAM_RAW.split('\n').forEach(function(r){var a=r.split('|');if(a[3])EXS.push(a[3])});(LESSONS||[]).forEach(function(L){L.i.forEach(function(x){if(x[0]&&x[0].length>3)EXS.push(x[0])})})}catch(e){}}
    if(h.length<1)return '';for(var i=0;i<EXS.length;i++)if(EXS[i].indexOf(h)>-1&&EXS[i]!==h)return EXS[i];return '';
  }
  function cw(id){
    if(typeof id==='string'&&id.indexOf('h4:')===0)return H4MAP[id]||null;
    if(typeof id==='string'&&id.indexOf('h:')===0){var h=id.slice(2),it=hskLookup(h);return {h:h,p:hP(h,it&&it.p),m:hM(h),e:exSent(h),l:it?it.l:0,hsk:1}}
    return S.words[id];
  }
  var hkDirty=0;
  function hkFlush(){if(hkDirty){hkDirty=0;pPatch({hk:S.profile.hk||{},hkd:S.profile.hkd||null,srs:S.profile.srs||{}});missFlush()}}
  function hkLeft(){var d=S.profile&&S.profile.hkd;d=d&&d.d===TODAY?d:{n:0,x:0};return Math.max(0,20+(d.x||0)-d.n)}
  /* ---------- SRS: мэддэг HSK үгсийн давтлагын хуваарь ---------- */
  var SRSI=[1,3,7,14,30,60];
  function srsMap(){if(!S.profile.srs)S.profile.srs={};return S.profile.srs}
  function srsSeed(){
    /* Өмнө «мэдсэн» гэж тэмдэглэсэн, гэхдээ хуваарьгүй үгсийг дараагийн 3 долоо хоногт жигд тараана */
    if(!S.profile||!S.profile.hk)return;
    var m=srsMap(),hk=S.profile.hk,seeded=false;
    Object.keys(hk).forEach(function(h){
      if(m[h])return;var s=0;for(var i=0;i<h.length;i++)s+=h.charCodeAt(i);
      m[h]=[2,addD(1+s%21)];seeded=true;
    });
    if(seeded)hkDirty++;
  }
  function srsDue(){
    if(!hasProfile())return [];
    srsSeed();var m=srsMap(),hk=S.profile.hk||{};
    return Object.keys(m).filter(function(h){return hk[h]&&m[h][1]<=TODAY}).sort(function(a,b){return m[a][1]<m[b][1]?-1:m[a][1]>m[b][1]?1:0});
  }
  function srsGrade(h,g){
    var m=srsMap(),o=m[h];
    if(g===2){var b=o?o[0]:0;m[h]=[Math.min(b+1,SRSI.length-1),addD(SRSI[b])]}
    else if(!o)return;
    else if(g===1)m[h]=[o[0],addD(Math.max(1,Math.floor(SRSI[o[0]]/2)))];
    else m[h]=[0,addD(1)];
  }

  /* ---------- Game Center -> canonical XP / SRS bridge ---------- */
  window.HSK5jiGameBridge = {
    progress: function () {
      var xp = Number((S.profile && S.profile.xp) || 0);
      return { xp: xp, level: Math.floor(Math.sqrt(xp / 20)) + 1, streak: Number((S.profile && S.profile.streak) || 0), ready: hasProfile() };
    },
    finish: function (sessionId, points, words) {
      if (!hasProfile()) return { ok: false, reason: 'profile' };
      var id = String(sessionId || '');
      if (!id) return { ok: false, reason: 'session' };
      var key = 'hsk-game-rewarded-v1', seen = [];
      try { seen = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) {}
      if (!Array.isArray(seen)) seen = [];
      if (seen.indexOf(id) >= 0) return { ok: true, duplicate: true, progress: this.progress() };
      var unique = {}, count = 0;
      (Array.isArray(words) ? words : []).forEach(function (w) {
        if (!w || !w.h || unique[w.h]) return;
        unique[w.h] = 1; count++;
        try { gCorrect({ h: w.h, p: w.p || hP(w.h), m: w.m || hM(w.h) }); } catch (e) {}
      });
      if (count) { try { hkFlush(); } catch (e) {} }
      var reward = Math.max(0, Math.min(250, Math.round(Number(points) || 0)));
      if (reward) addXp(reward);
      seen.push(id);
      try { localStorage.setItem(key, JSON.stringify(seen.slice(-80))); } catch (e) {}
      return { ok: true, awarded: reward, words: count, progress: this.progress() };
    }
  };

  /* ---------- Android widget -> shared HSK SRS bridge ---------- */
  (function consumeWidgetGrade(){
    var KEY='hsk5ji_widget_q';
    function load(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
    try{
      var params=new URLSearchParams(location.search);
      if(params.get('widget')!=='grade')return resume();
      /* q=үг.үнэлгээ,… (шинэ виджет); h,g (хуучин APK) */
      var items=(params.get('q')||'').split(',');
      if(params.get('h'))items.push(params.get('h')+'.'+params.get('g'));
      var queue=load();
      items.forEach(function(it){var i=it.lastIndexOf('.'),h=it.slice(0,i),g=Number(it.slice(i+1));
        if(i>0&&[0,1,2].indexOf(g)>=0)queue.push([h,g])});
      try{localStorage.setItem(KEY,JSON.stringify(queue.slice(-200)))}catch(e){}
      ['widget','q','h','g'].forEach(function(k){params.delete(k)});
      var clean=location.pathname+(params.toString()?'?'+params.toString():'')+location.hash;
      history.replaceState(history.state,'',clean);
      resume();
    }catch(e){}
    /* Нэвтэрсэн профайл бэлэн болтол хүлээнэ; амжихгүй бол дараагийн нээлтэд үргэлжилнэ */
    function resume(){
      var tries=0;
      /* толь бичгийн өгөгдөл энэ мөрөөс хойш бэлдэгддэг тул шууд биш, дараа нь ажиллуулна */
      setTimeout(function apply(){
        var queue=load();if(!queue.length)return;
        if(!hasProfile()||(window.supabase&&!authReady)){if(++tries<60)setTimeout(apply,1000);return}
        try{localStorage.removeItem(KEY)}catch(e){}
        queue.forEach(function(x){
          var h=x[0],g=x[1];if(!hskLookup(h))return;
          srsGrade(h,g);
          if(g===2){if(!S.profile.hk)S.profile.hk={};S.profile.hk[h]=1}
          else{var it=hskLookup(h);missAdd({h:h,p:hP(h,it&&it.p),m:hM(h)})}
          hkDirty++;
        });
        hkFlush();
        try{toast('Widget · '+queue.length+' үгийн үнэлгээ хадгаллаа','cheer')}catch(e){}
      },0);
    }
  })();

  /* ---------- Adaptive HSK4/HSK5 flashcard quiz ---------- */
  var H5Q={items:[],i:0,ok:0,no:0,recovered:0,total:0,answered:false,active:false,seen:{},retry:{},streak:0,lastWrong:false,level:5};
  var H45CARDMAP=null;
  function h5qContext(w){
    if(!H45CARDMAP){H45CARDMAP={};var rows=DATA.H45CARDS&&DATA.H45CARDS.cards||[];rows.forEach(function(x){if(x&&x.word)H45CARDMAP[x.word]=x})}
    var c=H45CARDMAP[w.h];return c&&c.level===H5Q.level?c:null;
  }
  /* HSK4 нь албан ёсны 3.0 сан; HSK5 нь түвшин 5 үндсэн сан + албан ёсны 2025 batch */
  function h5qLevelPool(){
    if(H5Q.level===4)return hsk4Pool().filter(function(x){return h5qMean(x)});
    var by={},base=hskPool().filter(function(x){return x.l===5}),official=DATA.HSK5OFFICIAL&&DATA.HSK5OFFICIAL.entries||[];
    function put(h,p,m,isOfficial){var py=String(p||'').replace(/\s+/g,'').toLowerCase(),id=h+'|'+py;by[id]={id:id,h:h,p:p||'',m:m||hM(h)||'',l:5,official:!!isOfficial}}
    base.forEach(function(x){put(x.h,x.p,hM(x.h),false)});
    official.forEach(function(x){if(x&&x.word)put(x.word,x.pinyin,x.mn,true)});
    return Object.keys(by).map(function(id){return by[id]}).filter(function(x){return h5qMean(x)});
  }
  function h5qMean(w){var c=h5qContext(w);return(c&&c.meaning)||w.m||hM(w.h)||''}
  function h5qPinyin(w){return hP(w.h,w.p)||''}
  function h5qCount(){
    var el=$('h5qPoolCount');if(!el)return;var pool=h5qLevelPool(),learned,due;
    if(H5Q.level===4){var ids4=hsk4Learned();learned=pool.filter(function(x){return ids4.indexOf(x.id)>=0}).length}
    else learned=pool.filter(function(x){return !!((S.profile&&S.profile.hk)||{})[x.h]}).length;
    var dueSet={};srsDue().forEach(function(h){dueSet[h]=1});due=pool.filter(function(x){return dueSet[x.h]}).length;
    el.textContent='Нийт '+pool.length+' үг · сурсан '+learned+' · давтах '+due+' · өгүүлбэртэй '+pool.filter(function(x){return !!h5qContext(x)}).length;
  }
  function h5qSetLevel(level){
    H5Q.level=level;H5Q.active=false;H5Q.lastWrong=false;var box=$('h5qBody');if(box){box.hidden=true;box.innerHTML=''}
    var t=$('h5qTitle');if(t)t.textContent='🎯 HSK '+level+' · Ухаалаг карт';
    var b=$('h5qStart');if(b)b.textContent='Холиж эхлэх';
    document.querySelectorAll('[data-h5qlv]').forEach(function(x){x.setAttribute('aria-pressed',+x.dataset.h5qlv===level)});
    H5Q.seen={};h5qGroupFill();h5qCount();
  }
  function h5qKey(w){return w.id||w.h}
  function h5qPick(list,n){var a=list.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a.slice(0,n)}
  function h5qNextBatch(pool,seen,limit){
    var fresh=pool.filter(function(x){return !seen[h5qKey(x)]}),reset=false;
    if(!fresh.length){seen={};fresh=pool.slice();reset=true}
    return {items:h5qPick(fresh,Math.min(limit,fresh.length)),seen:seen,reset:reset};
  }
  /* 50 үгтэй багц: сангийн тогтвортой эрэмбээр хуваана */
  var H5G=50;
  function h5qGroupKey(){return 'hsk-h5q-group-'+H5Q.level}
  function h5qGroupGet(){try{return +localStorage.getItem(h5qGroupKey())||0}catch(e){return 0}}
  function h5qGroupSet(n){try{localStorage.setItem(h5qGroupKey(),String(n))}catch(e){}}
  function h5qStable(pool){return pool.slice().sort(function(a,b){return a.h<b.h?-1:a.h>b.h?1:(a.p<b.p?-1:a.p>b.p?1:0)})}
  function h5qGroups(pool){var st=h5qStable(pool),out=[];for(var i=0;i<st.length;i+=H5G)out.push(st.slice(i,i+H5G));return out}
  function h5qGroupFill(){
    var el=$('h5qGroup');if(!el)return;var g=h5qGroups(h5qLevelPool()),cur=Math.min(h5qGroupGet(),g.length);
    el.innerHTML='<option value="0">Бүх үг холин</option>'+g.map(function(a,i){return '<option value="'+(i+1)+'">Багц '+(i+1)+' · '+(i*H5G+1)+'–'+(i*H5G+a.length)+'</option>'}).join('');
    el.value=String(cur);
  }
  function h5qMount(){
    var deck=$('deck');if(!deck||$('hsk5Quiz'))return;
    var wrap=document.createElement('section');wrap.id='hsk5Quiz';wrap.className='card';
    wrap.style.cssText='margin-bottom:12px;border:1px solid var(--line);';
    wrap.innerHTML='<div class="between" style="align-items:center;gap:10px;flex-wrap:wrap"><div class="chips" style="width:100%"><button type="button" class="chip" data-h5qlv="4" aria-pressed="false">HSK4 шинэ үг</button><button type="button" class="chip" data-h5qlv="5" aria-pressed="true">HSK5 үг</button></div><div><b id="h5qTitle">🎯 HSK 5 · Ухаалаг карт</b><div class="hint" id="h5qPoolCount">Үгийн санг тоолж байна…</div></div><div class="row" style="gap:6px"><select id="h5qGroup" aria-label="50 үгтэй багц" style="width:auto;min-width:120px;padding:7px 9px"></select><select id="h5qSize" aria-label="Нэг удаагийн үгийн тоо" style="width:auto;min-width:82px;padding:7px 9px"><option value="10">10 үг</option><option value="20">20 үг</option><option value="50">50 үг</option><option value="all">Бүгд</option></select><button type="button" class="btn small" id="h5qStart">Холиж эхлэх</button></div></div><div id="h5qBody" hidden aria-live="polite" style="margin-top:8px"></div>';
    deck.parentNode.insertBefore(wrap,deck);
    $('h5qStart').addEventListener('click',function(){h5qStart()});
    h5qGroupFill();$('h5qGroup').addEventListener('change',function(){h5qGroupSet(+this.value);H5Q.seen={};H5Q.active=false;var bx=$('h5qBody');if(bx){bx.hidden=true;bx.innerHTML=''}});
    h5qCount();
    wrap.querySelectorAll('[data-h5qlv]').forEach(function(b){b.addEventListener('click',function(){h5qSetLevel(+b.dataset.h5qlv)})});
    wrap.addEventListener('click',function(e){var b=e.target.closest('[data-h5q]');if(!b||H5Q.answered||!H5Q.active)return;h5qAnswer(b.dataset.h5q)});
  }
  function h5qUniqueOptions(correct,candidates){
    var answer=String(correct||'').trim(),seen={},out=[];
    if(!answer)return[];
    seen[answer]=1;
    (candidates||[]).forEach(function(v){v=String(v||'').trim();if(v&&!seen[v]){seen[v]=1;out.push(v)}});
    return h5qPick([answer].concat(h5qPick(out,3)),4);
  }
  function h5qOptionsFor(w,type,ctx){
    var pool=h5qLevelPool(),correct,candidates=[];
    if(type==='context'){
      correct=w.h;candidates=pool.filter(function(x){return x.h!==w.h}).map(function(x){return x.h});
    }else if(type==='pinyin'){
      correct=h5qPinyin(w);candidates=pool.filter(function(x){return x.h!==w.h}).map(h5qPinyin);
    }else{
      correct=h5qMean(w);candidates=pool.filter(function(x){return x.h!==w.h}).map(h5qMean);
    }
    return h5qUniqueOptions(correct,candidates);
  }
  function h5qStart(){
    var pool=h5qLevelPool(),due=srsDue(),dueSet={};due.forEach(function(h){dueSet[h]=1});
    var gi=h5qGroupGet(),grp=h5qGroups(pool);if(gi>0&&grp[gi-1])pool=grp[gi-1];
    var learned=H5Q.level===4?hsk4Learned():[];
    pool=h5qPick(pool,pool.length).sort(function(a,b){
      var rank=function(x){return dueSet[x.h]?0:(h5qContext(x)?1:(H5Q.level===4&&learned.indexOf(x.id)>=0?3:2))};
      return rank(a)-rank(b);
    });
    var size=$('h5qSize')?$('h5qSize').value:'10',limit=size==='all'?pool.length:Math.max(1,Number(size)||10);
    var batch=h5qNextBatch(pool,H5Q.seen,limit);H5Q.seen=batch.seen;
    var source=batch.items;
    H5Q.items=source;H5Q.total=source.length;H5Q.i=0;H5Q.ok=0;H5Q.no=0;H5Q.recovered=0;H5Q.retry={};H5Q.streak=0;H5Q.lastWrong=false;H5Q.active=true;H5Q.answered=false;
    $('h5qStart').textContent='Дахин холих';h5qRender();
  }
  function h5qRender(){
    var box=$('h5qBody');if(!box)return;box.hidden=false;
    if(H5Q.i>=H5Q.items.length){
      H5Q.active=false;
      box.innerHTML='<div style="text-align:center;padding:14px 4px"><div class="label">Дасгалын үр дүн</div><div style="font-size:30px;font-weight:850">'+H5Q.ok+' / '+H5Q.total+'</div><p class="hint">Эхний оролдлогоор зөв: '+H5Q.ok+' · Алдсан: '+H5Q.no+' · Давтан зөв болгосон: '+H5Q.recovered+'</p><p class="hint">Алдсан үгсийг session дотор дахин асууж дуусгалаа.</p><button type="button" class="btn" id="h5qAgain">Дахин дасгал хийх</button></div>';
      $('h5qAgain').onclick=h5qStart;h5qCount();return;
    }
    var w=H5Q.items[H5Q.i],ctx=h5qContext(w),type='meaning';
    if(!H5Q.lastWrong&&H5Q.i%3===1)type='pinyin';
    if(!H5Q.lastWrong&&H5Q.i%3===2&&ctx)type='context';
    H5Q.lastWrong=false;
    var opts=h5qOptionsFor(w,type,ctx);
    if(opts.length<4&&type!=='meaning'){type='meaning';opts=h5qOptionsFor(w,type,ctx)}
    if(opts.length<2){box.innerHTML='<div class="empty">Энэ түвшний сонголт хүрэлцэхгүй байна.</div>';return}
    var correct=type==='context'?w.h:type==='pinyin'?h5qPinyin(w):h5qMean(w);
    var prompt=type==='context'?'Өгүүлбэрийн хоосон зайд тохирох үгийг сонго':type==='pinyin'?'Зөв пиньинь аль нь вэ?':'Зөв Монгол утгыг сонго';
    var visual=type==='context'
      ?'<div lang="zh" style="font-family:var(--font-han);font-size:clamp(20px,5vw,28px);line-height:1.7;font-weight:700">'+esc(ctx.sentence.replace(w.h,'＿＿＿'))+'</div><div class="hint" style="margin-top:8px">'+esc(ctx.translation)+'</div>'
      :'<div lang="zh" style="font-family:var(--font-han);font-size:clamp(36px,9vw,54px);font-weight:850">'+esc(w.h)+'</div><div class="hint" style="font-size:15px;margin-top:6px">'+(type==='pinyin'?esc(h5qMean(w)):esc(h5qPinyin(w)))+'</div>';
    H5Q.current={word:w,correct:correct,opts:opts,type:type,context:ctx,correctIndex:opts.indexOf(correct),retry:!!H5Q.retry[h5qKey(w)]};
    H5Q.answered=false;
    var retryLabel=H5Q.retry[h5qKey(w)]?' · Давтан асуулт':'';
    box.innerHTML='<div class="between"><span class="badge">HSK '+H5Q.level+' · '+(H5Q.i+1)+' / '+H5Q.items.length+retryLabel+'</span><span class="hint">Эхний зөв: '+H5Q.ok+'</span></div><div class="bar" style="margin:10px 0"><i style="width:'+Math.round(H5Q.i/H5Q.items.length*100)+'%"></i></div><div style="text-align:center;padding:12px 4px"><div class="hint" style="margin-bottom:8px">'+prompt+'</div>'+visual+'</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'+opts.map(function(m,i){return '<button type="button" class="btn ghost" data-h5q="'+i+'" style="min-height:58px;white-space:normal;line-height:1.35">'+esc(m)+'</button>'}).join('')+'</div><div id="h5qFeedback" class="hint" style="margin-top:10px;min-height:24px"></div>';
  }
  function h5qAnswer(index){
    var q=H5Q.current;if(!q||H5Q.answered)return;H5Q.answered=true;var key=h5qKey(q.word);H5Q.seen[key]=1;
    var ok=Number(index)===q.correctIndex,isRetry=!!H5Q.retry[key],w=q.word,ctx=q.context||h5qContext(w);
    if(ok){
      if(isRetry)H5Q.recovered++;else H5Q.ok++;
      H5Q.streak++;
      try{gCorrect({h:w.h,p:w.p||h5qPinyin(w),m:h5qMean(w)})}catch(e){srsGrade(w.h,2)}
      if(hasProfile()){if(!S.profile.hk)S.profile.hk={};S.profile.hk[w.h]=1;hkDirty++}
      if(H5Q.level===4){markHsk4Learned(w.id,true);h5qCount();renderModes()}
    }else{
      H5Q.no++;H5Q.streak=0;H5Q.lastWrong=true;
      try{gMiss({h:w.h,p:w.p||h5qPinyin(w),m:h5qMean(w)})}catch(e){missAdd({h:w.h,p:w.p||h5qPinyin(w),m:h5qMean(w)})}
      srsGrade(w.h,0);hkDirty++;
      if(!isRetry){H5Q.retry[key]=1;H5Q.items.push(w)}
    }
    hkFlush();
    var example=ctx?ctx.sentence:(w.e||exSent(w.h)),translation=ctx?ctx.translation:'';
    var feedback='<div class="h5q-result '+(ok?'is-correct':'is-wrong')+'" role="status"><span>'+(ok?'✓ Зөв хариуллаа':'✕ Зөв хариулт')+'</span><b>'+esc(q.correct)+'</b></div>'+
      '<div style="margin-top:10px;padding:12px;border:1px solid var(--line);border-radius:14px"><div lang="zh" style="font-family:var(--font-han);font-size:24px;font-weight:800">'+esc(w.h)+'</div><div class="hint" style="margin-top:3px">'+esc(h5qPinyin(w))+' · '+esc(h5qMean(w))+'</div>'+
      (example?'<div lang="zh" style="margin-top:10px;line-height:1.65">'+esc(example)+'</div>':'')+(translation?'<div class="hint" style="margin-top:4px">'+esc(translation)+'</div>':'')+
      '<div class="hint" style="margin-top:8px">'+(ok?(isRetry?'Алдсан үгээ энэ удаа зөв болголоо.':'Сайн байна!'):(!isRetry?'Энэ үгийг session-ийн төгсгөлд дахин асууна.':'Дахин алдсан тул энэ session-д дахин давтахгүй.'))+'</div></div>'+
      '<button type="button" class="btn small" id="h5qNext" style="margin-top:10px">'+(H5Q.i+1>=H5Q.items.length?'Үр дүн харах':'Дараагийн даалгавар →')+'</button>';
    $('h5qBody').innerHTML=feedback;
    $('h5qNext').onclick=function(){H5Q.i++;h5qRender();if(H5Q.i>=H5Q.items.length)hkFlush()};
  }
  // Mounted from 05-hsk-dict-books.js after HSKED and HSKMN are initialized.
  // Mounted from 05-hsk-dict-books.js after HSKED and HSKMN are initialized.
  function customWordLists(){return hasProfile()&&S.profile.wordLists&&typeof S.profile.wordLists==='object'?S.profile.wordLists:{}}
  function selectedWordList(){var lists=customWordLists();return lists[F.customList]||null}
  function saveWordLists(lists){if(!hasProfile())return;S.profile.wordLists=lists;pPatch({wordLists:lists})}
  function ids(m){
    if(m==='custom'){var list=selectedWordList();return list&&Array.isArray(list.ids)?list.ids.filter(function(id){return cw(id)}):[]}
    if(m==='hsk4new'){var learned=hsk4Learned();return hsk4Pool().filter(function(w){return learned.indexOf(w.id)<0}).map(function(w){return w.id})}
    if(m==='hsk4saved')return hsk4Learned().filter(function(id){return !!H4MAP[id]});
    if(m==='hsk')return hskIds();
    if(m==='srs')return srsDue().map(function(h){return 'h:'+h});
    var ws=wordsArr();if(F.lv)ws=ws.filter(function(w){return w.l===F.lv});
    if(m==='today')ws=ws.filter(function(w){return w.d===TODAY});else if(m==='due')ws=ws.filter(function(w){return w.due<=TODAY});
    ws.sort(function(a,b){return a.id<b.id?-1:1});return ws.map(function(w){return w.id});
  }
  function renderModes(){
    var L={today:'mToday',due:'mDue',srs:'mSrs',all:'mAll',hsk:'mHsk',hsk4new:'HSK4 · Шинэ үг',hsk4saved:'HSK4 · Сурсан үг',custom:'Миний жагсаалт'};
    var modes=['today','due'].concat(hasProfile()?['srs']:[],['all','hsk','hsk4new','hsk4saved']);
    if(F.customList&&selectedWordList())modes.push('custom');
    $('modes').innerHTML=modes.map(function(k){return '<button class="chip" type="button" data-m="'+k+'" aria-pressed="'+(F.mode===k)+'">'+(L[k].indexOf('m')===0?T(L[k]):L[k])+'<small>'+ids(k).length+'</small></button>'}).join('');
    renderWordListTools();
    $('dirBtn').textContent=T(F.dir==='zh'?'dirHan':F.dir==='mn'?'dirMean':'dirEar');
  }
  function renderWordListTools(){
    var sel=$('wordListSelect'),count=$('wordListCount');if(!sel)return;
    var lists=customWordLists(),keys=Object.keys(lists),current=F.customList;
    sel.innerHTML='<option value="">Миний жагсаалтууд…</option>'+keys.map(function(k){return '<option value="'+esc(k)+'">'+esc(lists[k].name||'Жагсаалт')+' ('+(Array.isArray(lists[k].ids)?lists[k].ids.length:0)+')</option>'}).join('');
    sel.value=keys.indexOf(current)>=0?current:'';
    if(count)count.textContent='Нийт '+hskPool().length+' HSK үг · '+keys.length+' хувийн жагсаалт';
  }
  $('wordListCreate').addEventListener('click',function(){
    if(!hasProfile()){toast('Жагсаалт хадгалахын тулд нэвтэрнэ үү.','think');return}
    var name=$('wordListName').value.trim();if(!name){$('wordListName').focus();return}
    var lists=customWordLists(),key='list_'+Date.now().toString(36);lists[key]={name:name.slice(0,32),ids:[]};saveWordLists(lists);F.customList=key;$('wordListName').value='';renderWordListTools();F.mode='custom';startDeck();
  });
  $('wordListSelect').addEventListener('change',function(){F.customList=this.value;if(F.customList)F.mode='custom';startDeck()});
  function addCurrentToWordList(){
    var list=selectedWordList(),id=F.ids[F.i];if(!list||!id)return;
    if(list.ids.indexOf(id)>=0){toast('Энэ үг жагсаалтад байна.');return}
    list.ids.push(id);var lists=customWordLists();lists[F.customList]=list;saveWordLists(lists);renderWordListTools();toast('Үгийг жагсаалтад нэмлээ.','cheer');
  }
  $('wordListAddCurrent').addEventListener('click',addCurrentToWordList);
  $('modes').addEventListener('click',function(e){var b=e.target.closest('[data-m]');if(!b)return;F.mode=b.dataset.m;if(F.mode==='hsk4new')h5qSetLevel(4);startDeck()});
  $('cLv').addEventListener('change',function(){F.lv=+this.value;startDeck()});
  $('dirBtn').addEventListener('click',function(){F.dir=F.dir==='zh'?'mn':F.dir==='mn'?'ear':'zh';this.setAttribute('aria-pressed',F.dir!=='zh');startDeck()});
  $('shufBtn').addEventListener('click',function(){F.shuffle=!F.shuffle;this.setAttribute('aria-pressed',F.shuffle);startDeck()});
  function startDeck(){
    F.ids=ids(F.mode);if(F.mode==='hsk'){if(F.shuffle)F.ids=F.ids.sort(function(){return Math.random()-.5});F.ids=F.ids.slice(0,Math.min(30,hasProfile()?hkLeft():30))}else if(F.mode==='hsk4new'||F.mode==='hsk4saved'){if(F.shuffle)F.ids=F.ids.sort(function(){return Math.random()-.5})}else if(F.mode==='due')F.ids=F.ids.slice(0,100);else if(F.mode==='srs')F.ids=F.ids.slice(0,40);F.i=0;F.flipped=false;F.ok=0;F.no=0;F.busy=false;
    if(F.shuffle&&F.mode!=='hsk')for(var i=F.ids.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=F.ids[i];F.ids[i]=F.ids[j];F.ids[j]=t}
    renderModes();renderDeck();
  }
  var SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>';
  function renderDeck(){
    var deck=$('deck');
    if(!F.ids.length){if(F.mode==='hsk'&&hasProfile()&&!hkLeft()&&ids('hsk').length){deck.innerHTML='<div class="empty">'+T('hkLimit')+'<br><button class="btn" id="hkMore" type="button">'+T('hkMore')+'</button></div>';$('hkMore').onclick=function(){var d=S.profile.hkd=(S.profile.hkd&&S.profile.hkd.d===TODAY)?S.profile.hkd:{d:TODAY,n:0,x:0};d.x=(d.x||0)+10;pPatch({hkd:d});startDeck()};return}deck.innerHTML='<div class="empty">'+T(F.mode==='due'||F.mode==='srs'?'emptyDue':'emptyDeck')+'</div>';return}
    if(F.i>=F.ids.length){
      deck.innerHTML='<div class="card sum"><div class="label">'+T('doneLbl')+'</div><b>'+F.ok+' / '+F.ids.length+'</b><div class="muted">'+T('sumLine',{a:F.ok,b:F.no})+'</div><button class="btn" id="again" type="button">'+T('again')+'</button></div>';
      hkFlush();$('again').onclick=startDeck;return;
    }
    var w=cw(F.ids[F.i]);if(!w){F.i++;renderDeck();return}
    var zh=F.dir!=='mn',ear=F.dir==='ear';
    var front=ear?'<div class="big" aria-hidden="true">🔊</div>':zh?'<div class="big" lang="zh">'+esc(w.h)+'</div>':'<div class="big mn">'+esc(w.m)+'</div>';
    var back=zh?(ear?'<div class="big" lang="zh">'+esc(w.h)+'</div>':'')+'<div class="pin">'+esc(w.p)+'</div><div class="mean">'+esc(w.m)+'</div>'+(w.e?'<div class="ex" lang="zh">'+esc(w.e)+'</div>':'')+simHtml(w)
      :'<div class="big" lang="zh">'+esc(w.h)+'</div><div class="pin">'+esc(w.p)+'</div>'+(w.e?'<div class="ex" lang="zh">'+esc(w.e)+'</div>':'');
    var pct=Math.round(F.i/F.ids.length*100);
    deck.innerHTML='<div class="deckbar"><span>'+(F.i+1)+' / '+F.ids.length+' · <span class="badge">HSK '+w.l+'</span></span><span>'+T('deckStat',{a:F.ok,b:F.no})+'</span></div>'+
      ('<div class="row" style="justify-content:flex-end;flex-wrap:wrap">'+(hasProfile()?'<button class="chip" type="button" id="deckAddList">＋ Жагсаалтад нэмэх</button>':'')+(w.hsk4?'<button class="chip" type="button" id="hsk4Save">'+(hsk4Learned().indexOf(w.id)>=0?'✓ Хадгалсан':'☆ Сурсан үгт хадгалах')+'</button>':'')+'</div>')+
      '<div class="bar"><i style="width:'+pct+'%"></i></div>'+(F.flipped?'':'<div class="hint" style="text-align:center;margin:0">'+T('recallHint')+'</div><div class="recall"><i></i></div>')+
      '<div class="stage"><div class="cardx'+(F.flipped?' flipped':'')+'" id="cardx" tabindex="0" role="button" aria-label="'+esc(T('flipLbl'))+'"><div class="inner">'+
      '<div class="face">'+front+(zh&&!ear?'<button class="spk" type="button" data-spk aria-label="'+esc(T('spkLbl'))+'">'+SPK+'</button>':'')+'<span class="tap">'+T('tapHint')+'</span></div>'+
      '<div class="face back">'+back+'<button class="spk" type="button" data-spk aria-label="'+esc(T('spkLbl'))+'">'+SPK+'</button></div></div></div></div>'+
      '<div class="answers" id="answers" aria-disabled="'+(!F.flipped)+'"><button class="btn no" type="button" data-a="no">'+T('unknown')+'</button><button class="btn hard" type="button" data-a="hard">'+T('hardBtn')+'</button><button class="btn yes" type="button" data-a="yes">'+T('known')+'</button></div>'+
      '<div class="hint" style="text-align:center">'+T('swipeHint')+'</div>';
    if(!F.flipped)F.lockT=Date.now()+1200;
    if(ear&&!F.flipped&&!F.mute)setTimeout(function(){if(F.ids[F.i]&&cw(F.ids[F.i])===w)cardSpeak()},250);
    bindCard();
    var add=$('deckAddList');if(add)add.addEventListener('click',function(e){e.stopPropagation();addCurrentToWordList()});
    var save4=$('hsk4Save');if(save4)save4.addEventListener('click',function(e){e.stopPropagation();var saved=hsk4Learned().indexOf(w.id)>=0;markHsk4Learned(w.id,!saved);toast(saved?'Сурсан жагсаалтаас хаслаа.':'Сурсан үгэнд хадгаллаа.','cheer');if(F.mode==='hsk4new'&&!saved){F.ids.splice(F.i,1);renderDeck()}else renderDeck();renderModes()});
  }
  function flip(){var c=$('cardx');if(!c)return;if(!F.flipped&&Date.now()<(F.lockT||0))return;F.flipped=!F.flipped;c.classList.toggle('flipped',F.flipped);$('answers').setAttribute('aria-disabled',!F.flipped)}
  function cardSpeak(){var w=cw(F.ids[F.i]);if(w)speak(w.h)}
  function answer(ok){
    if(F.busy)return;var g=ok===true?2:ok===false?0:ok;ok=g>0;F.busy=true;
    var w=cw(F.ids[F.i]);
    if(w&&w.hsk4){if(hasProfile()&&F.mode==='hsk4new'&&g===2)markHsk4Learned(w.id,true);if(g===2||g===1)F.ok++;else F.no++}
    else if(w&&w.hsk){
      if(hasProfile()){var hd=S.profile.hkd=(S.profile.hkd&&S.profile.hkd.d===TODAY)?S.profile.hkd:{d:TODAY,n:0,x:0};if(F.mode==='hsk')hd.n++;
      srsGrade(w.h,g);
      if(g===2){if(!S.profile.hk)S.profile.hk={};S.profile.hk[w.h]=1;hkDirty++;if(missMap()[w.h])missOk(w.h)}else{missAdd({h:w.h,p:w.p,m:w.m});hkDirty++}F.ok+=ok?1:0;F.no+=ok?0:1;if(hkDirty>=5)hkFlush()}
      else{if(ok)F.ok++;else F.no++}
    }else if(w){if(g===1){w.due=iso(plus(today,Math.max(1,Math.floor(INT[w.box||0]/2))));F.ok++}else if(ok){w.box=Math.min((w.box||0)+1,4);w.due=iso(plus(today,INT[w.box]));F.ok++}else{w.box=0;w.due=iso(plus(today,1));F.no++}pWord(w)}
    $('cardx').classList.add(ok?'out-r':'out-l');
    setTimeout(function(){F.i++;F.flipped=false;F.busy=false;renderDeck();renderModes()},230);
  }
  function bindCard(){
    var c=$('cardx'),x0=0,dx=0,down=false,moved=false;
    c.addEventListener('click',function(e){if(e.target.closest('[data-spk]')){cardSpeak();return}if(!moved)flip()});
    c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}});
    c.addEventListener('pointerdown',function(e){if(e.target.closest('[data-spk]'))return;down=true;moved=false;x0=e.clientX;dx=0;c.setPointerCapture&&c.setPointerCapture(e.pointerId)});
    c.addEventListener('pointermove',function(e){if(!down)return;dx=e.clientX-x0;if(Math.abs(dx)>8){moved=true;c.classList.add('dragging');c.classList.toggle('swr',dx>60);c.classList.toggle('swl',dx<-60);c.style.transform='translateX('+dx+'px) rotate('+dx/18+'deg)'}});
    function up(){if(!down)return;down=false;c.classList.remove('dragging','swr','swl');if(Math.abs(dx)>90){c.style.transform='';answer(dx>0)}else c.style.transform='';setTimeout(function(){moved=false},0)}
    c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
    $('answers').addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(b)answer(b.dataset.a==='yes'?2:b.dataset.a==='hard'?1:0)});
  }
  document.addEventListener('keydown',function(e){
    if(curTab()!=='cards'||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||''))return;
    if(e.key===' '){e.preventDefault();flip()}else if(e.key==='ArrowRight')answer(true);else if(e.key==='ArrowLeft')answer(false);
  });

  /* ---------- community ---------- */
  var G={lv:0,sort:'week',view:null};
  function members(){
    var list=Object.keys(P).map(function(k){var p=P[k];return {id:k,p:p,week:weekWords(p.act),streak:streakOf(p.act),wc:p.wc||0,xp:weekXp(p.xpd)}});
    list=list.filter(function(m){return m.p.nick&&(isOwner||!CFG.hidden[m.id]||m.id===uid)});
    if(G.lv)list=list.filter(function(m){return m.p.level===G.lv});
    var key={week:'week',words:'wc',streak:'streak',xp:'xp'}[G.sort];
    list.sort(function(a,b){return b[key]-a[key]||b.wc-a.wc});return list;
  }
  function monOf(d){var x=new Date(d),k=(x.getDay()+6)%7;x.setDate(x.getDate()-k);return x}
  function xpIn(xd,a,b){var A=iso(a),B=iso(b),t=0;Object.keys(xd||{}).forEach(function(k){if(k>=A&&k<=B)t+=xd[k]});return t}
  function tourList(a,b){
    return Object.keys(P).map(function(k){var q=P[k];return {id:k,nick:q.nick,xp:xpIn(q.xpd,a,b)}})
      .filter(function(m){return m.nick&&m.xp>0&&(isOwner||!CFG.hidden[m.id]||m.id===uid)}).sort(function(a,b){return b.xp-a.xp});
  }
  var TREW=[100,60,30];
  function renderTour(){
    var el=$('tourCard');if(!el)return;if(!hasProfile()||mode!=='db'){el.hidden=true;return}el.hidden=false;
    var cm=monOf(today),pm=plus(cm,-7),pe=plus(cm,-1),ce=plus(cm,6),left=Math.round((ce-today)/864e5)+1;
    var cur=tourList(cm,ce),prev=tourList(pm,pe),medal=['🥇','🥈','🥉'];
    var h='<h2>🏆 '+esc(T('tourTitle'))+'</h2><div class="hint">'+esc(T('tourLeft',{d:left}))+' · '+esc(T('tourRule'))+'</div>';
    if(!cur.length)h+='<div class="hint">'+esc(T('tourEmpty'))+'</div>';
    cur.slice(0,5).forEach(function(m,i){h+='<div class="w" style="grid-template-columns:auto 1fr auto'+(m.id===uid?';background:var(--surface)':'')+'"><span>'+(medal[i]||(i+1))+'</span><b>'+esc(m.nick)+(m.id===uid?' '+esc(T('meTag')):'')+'</b><span class="badge">'+m.xp+' XP</span></div>'});
    var mi=cur.findIndex(function(m){return m.id===uid});
    if(mi>4)h+='<div class="hint">'+esc(T('tourYou',{r:mi+1,x:cur[mi].xp}))+'</div>';
    if(prev.length){
      h+='<div class="label" style="margin-top:10px">'+esc(T('tourLast'))+'</div><div class="hint">'+prev.slice(0,3).map(function(m,i){return medal[i]+' '+esc(m.nick)+' ('+m.xp+')'}).join(' · ')+'</div>';
      var pi=prev.findIndex(function(m){return m.id===uid}),key=iso(pm);
      if(pi>-1&&pi<3&&S.profile.tw!==key)h+='<button class="btn" type="button" data-twclaim="'+key+'|'+TREW[pi]+'">'+esc(T('tourClaim',{x:TREW[pi]}))+'</button>';
    }
    el.innerHTML=h;
  }
  document.addEventListener('click',function(e){var b=e.target.closest('[data-twclaim]');if(!b)return;var a=b.dataset.twclaim.split('|');
    if(S.profile.tw===a[0])return;S.profile.tw=a[0];pPatch({tw:a[0]});addXp(+a[1]);toast(T('tourGot',{x:a[1]}),'cheer');renderTour()});
  function renderGroup(){
    if(G.view){renderDetail();return}
    renderTour();
    $('gList').hidden=false;$('gDetail').hidden=true;
    lvChips('gLv',G.lv,true);
    $('gSort').innerHTML=[['week','sWeek'],['xp','sXp'],['words','sWords'],['streak','sStreak']].map(function(s){return '<button class="chip" type="button" data-s="'+s[0]+'" aria-pressed="'+(G.sort===s[0])+'">'+T(s[1])+'</button>'}).join('');
    var L=members();
    if(!L.length){$('members').innerHTML='<div class="empty">'+T(mode==='db'?'gEmptyDb':'gEmptyLocal')+'</div>';return}
    $('members').innerHTML=L.map(function(m,i){
      var big=G.sort==='week'?m.week:G.sort==='words'?m.wc:G.sort==='xp'?m.xp:m.streak,cap=T(G.sort==='week'?'capWeek':G.sort==='words'?'capAll':G.sort==='xp'?'capXp':'capDays');
      return '<button class="mem'+(m.id===uid?' me':'')+'" type="button" data-u="'+esc(m.id)+'"><span class="rk">'+(i+1)+'</span><span><span class="nm">'+esc(m.p.nick)+(m.id===uid?' '+T('meTag'):'')+'</span> <span class="badge">HSK '+(m.p.level||'?')+'</span>'+(CFG.hidden[m.id]?' <span class="badge warn">'+T('hiddenTag')+'</span>':'')+
        '<br><span class="sm">'+esc(T('memSm',{w:m.wc,s:m.streak,a:ago(m.p.last)}))+'</span></span><span class="num">'+big+'<small>'+cap+'</small></span></button>';
    }).join('');
  }
  $('gLv').addEventListener('click',function(e){var b=e.target.closest('[data-l]');if(!b)return;G.lv=+b.dataset.l;renderGroup()});
  $('gSort').addEventListener('click',function(e){var b=e.target.closest('[data-s]');if(!b)return;G.sort=b.dataset.s;renderGroup()});
  $('members').addEventListener('click',function(e){var b=e.target.closest('[data-u]');if(b)openMember(b.dataset.u)});
  async function openMember(id){
    G.view={id:id,lv:0,data:null,loading:true};renderGroup();
    var data={};
    try{
      if(sb){var ws=await fetchAll(function(){return sb.from('words').select('*').eq('uid',id).order('id')});
        ws.forEach(function(w){(data[w.l]=data[w.l]||{})[w.id]={id:w.id,h:w.h,p:w.p||'',m:w.m,e:w.e||'',d:w.d}})}
    }catch(e){}
    if(G.view&&G.view.id===id){G.view.data=data;G.view.loading=false;var first=Object.keys(data).sort()[0];G.view.lv=first?+first:0;renderGroup()}
  }
  function renderDetail(){
    var v=G.view,p=P[v.id]||{};
    $('gList').hidden=true;$('gDetail').hidden=false;
    var h='<div class="card"><div class="row"><button class="btn ghost small" id="gBack" type="button">'+T('back')+'</button></div><div><h2>'+esc(p.nick||T('member'))+' <span class="badge">HSK '+(p.level||'?')+'</span></h2>'+
      '<div class="hint">'+esc(T('detSub',{w:p.wc||0,s:streakOf(p.act),a:ago(p.last)}))+(p.exam?esc(T('examShort',{d:p.exam})):'')+'</div></div>';
    if(v.loading)h+='<div class="hint">'+T('loading')+'</div></div>';
    else{
      var ks=Object.keys(v.data||{}).sort();
      if(!ks.length)h+='<div class="empty">'+T('noMemberWords')+'</div></div>';
      else{
        h+='<div class="chips">'+ks.map(function(k){return '<button class="chip" type="button" data-vl="'+esc(k)+'" aria-pressed="'+(v.lv===+k)+'">HSK '+k+'<small>'+Object.keys(v.data[k]).length+'</small></button>'}).join('')+'</div>';
        h+='<button class="btn small" id="gCopyAll" type="button" style="align-self:flex-start">'+T('copyAll')+'</button></div>';
        var ws=v.data[v.lv]||{};
        h+='<div style="display:flex;flex-direction:column;gap:8px">'+Object.keys(ws).map(function(k){var w=ws[k],on=has(w,v.lv);
          return '<div class="w"><span class="h" lang="zh">'+esc(w.h)+'</span><span><span class="p">'+esc(w.p)+'</span><br><span class="m">'+esc(w.m)+'</span></span><button class="x add'+(on?' added':'')+'" type="button" data-cp="'+esc(k)+'">'+T(on?'copied':'copy')+'</button></div>'}).join('')+'</div>';
      }
    }
    $('gDetail').innerHTML=h;
  }
  function has(w,l){return wordsArr().some(function(x){return x.l===l&&x.h===w.h})}
  function copyWord(w,l){if(has(w,l)||!w.h||!w.m)return false;addWord(String(w.h).slice(0,40),String(w.p||''),String(w.m).slice(0,120),String(w.e||'').slice(0,200),TODAY,l);return true}
  $('gDetail').addEventListener('click',function(e){
    var v=G.view;if(!v)return;
    if(e.target.closest('#gBack')){G.view=null;renderGroup();return}
    var c=e.target.closest('[data-vl]');if(c){v.lv=+c.dataset.vl;renderDetail();return}
    var cp=e.target.closest('[data-cp]');
    if(cp&&hasProfile()){var w=(v.data[v.lv]||{})[cp.dataset.cp];if(w&&copyWord(w,v.lv)){syncSummary(TODAY);toast(T('tCopied'),'cheer');renderAll();renderDetail()}return}
    if(e.target.closest('#gCopyAll')&&hasProfile()){var n=0,ws=v.data[v.lv]||{};Object.keys(ws).forEach(function(k){if(copyWord(ws[k],v.lv))n++});if(n)syncSummary(TODAY);toast(T('tCopiedN',{n:n}),'cheer');renderAll();renderDetail()}
  });

  /* ---------- me / plan ---------- */
  var meLevel=5;
  function advise(){
    var parts=[],g=S.profile.goal,n=parseInt(S.profile.s4,10),A={uni:'advUni',job:'advJob',skill:'advSkill',fast:'advFast'};
    if(g&&A[g])parts.push(T(A[g]));
    if(!isNaN(n))parts.push(T(n>=240?'advHigh':(n>=200?'advMid':'advLow')));
    $('advice').textContent=parts.length?parts.join(' '):T('advNone');
  }
  function renderMe(){
    renderProg();
    var p=S.profile;
    $('acct').hidden=!(sb&&uid);$('acctName').textContent=T('acctLogin',{n:loginName});$('myId').textContent=uid||'';
    if(document.activeElement!==$('meNick'))$('meNick').value=p.nick||'';
    meLevel=p.level||5;lvChips('meLv',meLevel,false);
    $('meExam').value=p.exam||'';try{pushRender();premRender()}catch(e){}$('meMin').value=String(p.dailyMin||DEFMIN[meLevel]);
    if(document.activeElement!==$('meS'))$('meS').value=p.s4||'';
    document.querySelectorAll('#goals .chip').forEach(function(c){c.setAttribute('aria-pressed',c.dataset.g===p.goal?'true':'false')});
    advise();
    var ps=phasesFor(),idx=-1;ps.forEach(function(x,i){if(today>=x.a&&today<=x.b)idx=i});
    $('tl').innerHTML=ps.length?ps.map(function(x,i){
      var cls=i===idx?'now':(x.b<today?'done':'');if(x.exam)cls+=' exam';
      return '<li class="'+cls+'"><span class="d">'+(x.exam?fmt(x.a):fmt(x.a)+' – '+fmt(x.b))+'</span><span><b>'+esc(phTitle(x))+'</b><small>'+esc(phSub(x))+'</small></span></li>';
    }).join(''):'<li><span class="muted">'+T('roadNone')+'</span></li>';
    $('rev').innerHTML=[['revTomorrow',1],['rev3',3],['rev7',7]].map(function(r){return '<div><span>'+T(r[0])+'</span><strong>'+fmt(plus(today,r[1]))+'</strong></div>'}).join('');
  }
  $('meLv').addEventListener('click',function(e){var b=e.target.closest('[data-l]');if(!b)return;meLevel=+b.dataset.l;lvChips('meLv',meLevel,false);$('meMin').value=String(DEFMIN[meLevel])});
  document.querySelectorAll('#goals .chip').forEach(function(c){c.addEventListener('click',function(){pPatch({goal:c.dataset.g});renderMe()})});
  $('meSave').addEventListener('click',function(){
    var nick=$('meNick').value.trim();if(!nick){toast(T('tNeedNick'),'oops');return}
    pPatch({nick:nick,level:meLevel,exam:$('meExam').value||'',dailyMin:+$('meMin').value,s4:$('meS').value});
    renderAll();renderTasks();toast(T('tSaved'),'cheer');
  });
  $('meRestart').addEventListener('click',function(){pPatch({start:TODAY});renderAll();toast(T('tRestart'),'cheer')});

  /* ---------- admin ---------- */
  var sureDel=null;
  function renderAdmin(){
    if(!isOwner)return;
    var L=Object.keys(P).map(function(k){return {id:k,p:P[k]}});
    $('aMem').textContent=L.length;
    $('aAct').textContent=L.filter(function(m){return weekWords(m.p.act)>0||(m.p.last&&Math.round((today-parseIso(m.p.last))/86400000)<=7)}).length;
    $('aWords').textContent=L.reduce(function(s,m){return s+(m.p.wc||0)},0);
    if(document.activeElement!==$('aNotice'))$('aNotice').value=CFG.notice||'';
    var agg={};
    L.forEach(function(m){var ms=m.p.miss||{};Object.keys(ms).forEach(function(h){var a=agg[h]||(agg[h]={h:h,k:0,n:0,p:ms[h].p||'',m:ms[h].m||''});a.k++;a.n+=ms[h].n||1})});
    var top=Object.keys(agg).map(function(h){return agg[h]}).sort(function(a,b){return b.k-a.k||b.n-a.n}).slice(0,15);
    $('aTop').innerHTML=top.length?top.map(function(x){return '<div class="w"><span class="h" lang="zh">'+esc(x.h)+'</span><span><span class="p">'+esc(x.p)+'</span><br><span class="m">'+esc(hMn(x.h)||x.m)+'</span><br><span class="hint">'+esc(T('admTopRow',{k:x.k,n:x.n}))+'</span></span><span><button class="btn small ghost" type="button" data-speak="'+esc(x.h)+'" aria-label="Audio">🔊</button></span></div>'}).join(''):'<div class="empty">'+esc(T('admTopEmpty'))+'</div>';
    $('aList').innerHTML=L.length?L.sort(function(a,b){return (b.p.last||'')<(a.p.last||'')?-1:1}).map(function(m){
      var hid=!!CFG.hidden[m.id];
      return '<div class="adm"><div class="between"><span class="nm">'+esc(m.p.nick||T('noName'))+(m.id===uid?' '+T('adminTag'):'')+'</span><span class="badge">HSK '+(m.p.level||'?')+'</span></div>'+
        '<div class="hint">'+esc(T('admInfo',{w:m.p.wc||0,a:ago(m.p.last)}))+(m.p.exam?esc(T('examShort',{d:m.p.exam})):'')+(m.p.miss&&Object.keys(m.p.miss).length?esc(T('admMiss',{n:Object.keys(m.p.miss).length})):'')+(hid?esc(T('hiddenSuffix')):'')+'</div>'+
        '<div class="row"><input type="text" data-nick="'+esc(m.id)+'" value="'+esc(m.p.nick||'')+'" maxlength="24" aria-label="'+esc(T('nameLbl'))+'" style="flex:1;min-width:120px"><button class="btn ghost small" data-rn="'+esc(m.id)+'" type="button">'+T('rename')+'</button></div>'+
        '<div class="row"><button class="btn ghost small" data-vw="'+esc(m.id)+'" type="button">'+T('viewWords')+'</button><button class="btn ghost small" data-hd="'+esc(m.id)+'" type="button">'+T(hid?'show':'hide')+'</button>'+
        (m.id!==uid?'<button class="btn small'+(sureDel===m.id?' danger':' ghost')+'" data-rm="'+esc(m.id)+'" type="button">'+T(sureDel===m.id?'removeSure':'removeAcc')+'</button>':'')+'</div></div>';
    }).join(''):'<div class="empty">'+T('admEmpty')+'</div>';
  }
  function saveNotice(){var n=CFG.notice;if(sb)q(async function(){var x=await sb.from('site').upsert({id:'cfg',notice:n});if(x.error)throw x.error})}
  $('aNoticeSave').addEventListener('click',function(){CFG.notice=$('aNotice').value.trim();saveNotice();renderToday();toast(T('tNoticeSaved'),'cheer')});
  $('aList').addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b||!sb)return;
    if(b.dataset.rn){var id=b.dataset.rn,card=b.closest('.adm'),inp=card&&card.querySelector('input[data-nick]'),nm=inp?inp.value.trim():'';if(!nm)return;
      if(P[id])P[id].nick=nm;var d=Object.assign({},P[id]);
      q(async function(){var x=await sb.from('profiles').update({nick:nm,data:d}).eq('id',id);if(x.error)throw x.error});toast(T('tRenamed'),'cheer');renderAdmin()}
    else if(b.dataset.hd){var id2=b.dataset.hd,h=!CFG.hidden[id2];if(h)CFG.hidden[id2]=1;else delete CFG.hidden[id2];
      q(async function(){var x=await sb.from('profiles').update({hidden:h}).eq('id',id2);if(x.error)throw x.error});renderAdmin();renderGroup()}
    else if(b.dataset.vw){showTab('group');openMember(b.dataset.vw)}
    else if(b.dataset.rm){
      var id3=b.dataset.rm;
      if(sureDel===id3){sureDel=null;
        q(async function(){var x=await sb.from('words').delete().eq('uid',id3);if(x.error)throw x.error;x=await sb.from('profiles').delete().eq('id',id3);if(x.error)throw x.error});
        delete P[id3];toast(T('tAccDeleted'));renderAdmin()}
      else{sureDel=id3;renderAdmin();setTimeout(function(){if(sureDel===id3){sureDel=null;renderAdmin()}},3500)}
    }
  });
  function csv(rows){return '﻿'+rows.map(function(r){return r.map(function(c){c=String(c==null?'':c);if(/^[=+\-@\t\r]/.test(c))c="'"+c;return /[",\n\r]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(',')}).join('\n')}
  function save(name,data){
    try{var bl=new Blob([data],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=name;document.body.appendChild(a);a.click();
      setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},800);toast(T('tFileSaved'),'cheer')}catch(e){toast(T('tFileErr'),'oops')}
  }
  $('aExpM').addEventListener('click',function(){
    var rows=[[T('nameLbl'),T('level'),T('examDate'),T('stTotal'),T('lastActive'),T('joined'),T('streakCol')]];
    Object.keys(P).forEach(function(k){var p=P[k];rows.push([p.nick,p.level,p.exam,p.wc||0,p.last,p.created,streakOf(p.act)])});
    save('hsk-members-'+TODAY+'.csv',csv(rows));
  });
  $('aExpW').addEventListener('click',async function(){
    var btn=this;btn.disabled=true;toast(T('tCollect'),'think');
    var rows=[[T('nameLbl'),T('level'),T('fHan'),T('fPin'),T('fMean'),T('csvEx'),T('fDate')]];
    try{
      var ws=await fetchAll(function(){return sb.from('words').select('*').order('id')});
      ws.forEach(function(w){rows.push([(P[w.uid]||{}).nick,w.l,w.h,w.p,w.m,w.e,w.d])});
      save('hsk-words-'+TODAY+'.csv',csv(rows));
    }catch(e){toast(T('tCollectErr'),'oops')}
    btn.disabled=false;
  });

  /* ---------- render all ---------- */

