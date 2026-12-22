  /* ---------- HSK built-in vocabulary (Mongolian) ---------- */
  var HSKMN_RAW=DATA.HSKMN_RAW;
  /* Номын шинэ үгс: HSK-д ороогүй, сурах бичгээс авсан үгс. [үг,пиньинь,төрөл,монгол,англи,тэмдэглэл,ном,түвшин(初/中/高)] */
  var BKW=(DATA.BKW_RAW&&DATA.BKW_RAW.w)||[],BKD=null,BKLV={'初':7,'中':8,'高':9};
  function bkwMap(){if(!BKD){BKD={};BKW.forEach(function(w){BKD[w[0]]=w})}return BKD}
  var HSKMN=null,hLv=0,hQ='',HSKED={};
  var HSKI=null;
  function hskI(){if(!HSKI){HSKI={};['en','ru','ja'].forEach(function(l){var o={};(HSKI18N_RAW[l]||'').split('|').forEach(function(x){var i=x.indexOf('=');if(i>0)o[x.slice(0,i)]=x.slice(i+1)});if(l==='en')BKW.forEach(function(w){if(w[4]&&!o[w[0]])o[w[0]]=w[4]});HSKI[l]=o})}return HSKI}
  function hMn(h){return (HSKED[h]&&HSKED[h].m)||hskMn()[h]||''}
  function hM(h){if(lang!=='mn'){var t=hskI()[lang];if(t&&t[h])return t[h]}return hMn(h)}
  function hP(h,d){return (HSKED[h]&&HSKED[h].p)||d||''}
  function hskMn(){if(!HSKMN){HSKMN={};HSKMN_RAW.split('|').forEach(function(s){var i=s.indexOf('=');if(i>0)HSKMN[s.slice(0,i)]=s.slice(i+1)});BKW.forEach(function(w){if(!HSKMN[w[0]])HSKMN[w[0]]=w[3]})}return HSKMN}
  // HSK5 quiz reads HSKED/HSKMN; mount only after these stores are initialized.
  h5qMount();
  function nz(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
  function toks(q){return nz(q).split(/\s+/).filter(Boolean)}
  /* every space-separated token must appear (pinyin also matches without spaces: canjia = cān jiā) */
  function mq(hay,q){var ts=toks(q);if(!ts.length)return true;var a=nz(hay),b=a.replace(/\s+/g,'');return ts.every(function(x){return a.indexOf(x)>-1||b.indexOf(x)>-1})}
  var EXI=null,EXC={};
  function exIdx(){
    if(EXI)return EXI;
    var X=(window.DATA&&DATA.EXD)||{},seen={},o=[];
    Object.keys(X).forEach(function(h){var s=X[h];if(s&&s[0]&&!seen[s[0]]){seen[s[0]]=1;o.push({z:s[0],m:s[1]||''})}});
    try{gramList().forEach(function(g){if(g.z&&!seen[g.z]){seen[g.z]=1;o.push({z:g.z,m:g.t||''})}})}catch(e){}
    if(o.length&&DATA.EXD)EXI=o;return o;
  }
  /* up to 3 example sentences for a word: its own first, then short ones from the whole corpus that contain it */
  function exFor(h){
    if(EXC[h])return EXC[h];
    var X=(window.DATA&&DATA.EXD)||{},r=[],s=X[h];
    if(s&&s[0])r.push({z:s[0],m:s[1]||''});
    var more=exIdx().filter(function(e){return e.z.indexOf(h)>-1&&!r.some(function(y){return y.z===e.z})}).sort(function(a,b){return a.z.length-b.z.length}).slice(0,3-r.length);
    r=r.concat(more);
    if(Object.keys(X).length)EXC[h]=r;
    return r;
  }
  var hEx=true;try{hEx=localStorage.getItem('hsk-ex')!=='0'}catch(x){}
  function exHtml(h){
    if(!hEx)return '';
    var r=exFor(h);if(!r.length)return '<div class="exs"><span class="hint">'+T('noEx')+'</span></div>';
    return '<div class="exs">'+r.map(function(e){return '<div class="ex"><div class="exz"><span lang="zh">'+hl(e.z,h)+'</span><button class="btn small ghost" type="button" data-speak="'+esc(e.z)+'" aria-label="Audio">🔊</button></div>'+(e.m?'<div class="exm">'+esc(e.m)+'</div>':'')+'</div>'}).join('')+'</div>';
  }
  function emptyRes(q,id){return '<div class="empty"><b>'+T('noRes')+(q?' «'+esc(q)+'»':'')+'</b>'+T('noResH')+(q?'<br><button class="btn small ghost" type="button" data-clear="'+id+'" style="margin-top:10px">'+T('clearQ')+'</button>':'')+'</div>'}
  function hl(t,q){t=String(t==null?'':t);var ts=String(q||'').toLowerCase().split(/\s+/).filter(Boolean);if(!ts.length)return esc(t);
    var lo=t.toLowerCase(),out='',pos=0;
    while(pos<t.length){var bi=-1,bl=0;ts.forEach(function(x){var i=lo.indexOf(x,pos);if(i>-1&&(bi<0||i<bi||(i===bi&&x.length>bl))){bi=i;bl=x.length}});
      if(bi<0)break;out+=esc(t.slice(pos,bi))+'<mark>'+esc(t.slice(bi,bi+bl))+'</mark>';pos=bi+bl}
    return out+esc(t.slice(pos))}
  var hLim=60,hOnly=false,hJust='',wlQ='';
  /* ---------- HSK хайлтаас гадуурх бүх толь (CC-CEDICT) ---------- */
  var CDR=[],CDTOK=0,CDALL=null;
  function pyPlain(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ü/g,'u').toLowerCase().replace(/[^a-z0-9]/g,'')}
  function cdAll(){return CDALL||(CDALL=Promise.all(Array.from({length:64},function(_,k){return cdShard(k)})).then(function(a){var m={};a.forEach(function(o){Object.assign(m,o)});return m}))}
  function cdRows(list,have){
    CDR=list;
    return list.map(function(r,i){var w=r[0],e=r[1];return '<div class="w wc"><span class="h" lang="zh">'+esc(w)+'</span><span><span class="p">'+esc(e[0])+'</span><br><small>'+esc(e[1])+'</small></span><span class="row"><button class="btn small ghost" type="button" data-speak="'+esc(w)+'" aria-label="Audio">🔊</button><button class="btn small ghost" type="button" data-cdadd="'+i+'"'+(have[w]?' disabled>✓':'>+')+'</button></span></div>'}).join('');
  }
  var CDRR=[];
  function cdRows2(list,have,off){var all=CDR.slice(0,off).concat(list);CDR=all;return list.map(function(r,j){var i=off+j,w=r[0],e=r[1];return '<div class="w wc"><span class="h" lang="zh">'+esc(w)+'</span><span><span class="p">'+esc(e[0])+'</span><br><small>'+esc(e[1])+'</small></span><span class="row"><button class="btn small ghost" type="button" data-speak="'+esc(w)+'" aria-label="Audio">🔊</button><button class="btn small ghost" type="button" data-cdadd="'+i+'"'+(have[w]?' disabled>✓':'>+')+'</button></span></div>'}).join('')}
  function dictPanel(){
    var el=$('hskDict');if(!el)return;var q=(hQ||'').trim();
    if(!q){el.innerHTML='';CDR=[];return}
    var tok=++CDTOK,cjk=/[\u4e00-\u9fff]/.test(q),have=haveSet();
    el.innerHTML='<div class="card"><b>📚 '+esc(T('cdTitle'))+'</b><div class="hint" id="cdBody">…</div></div>';
    if(cjk&&window.HWL&&HWL.strokes){el.insertAdjacentHTML('afterbegin','<div class="card"><div id="hskStk"></div></div>');HWL.strokes($('hskStk'),q)}
    var show=function(list){if(tok!==CDTOK)return;var b=$('cdBody');if(!b)return;b.outerHTML='<div id="cdBody">'+(list.length?cdRows(list,haveSet()):'<div class="hint">'+esc(T('cdNone'))+'</div>')+'</div>'};
    if(cjk){cdLoad(Array.from(q)[0]).then(function(sh){
      var L=Object.keys(sh).filter(function(w){return w.indexOf(q)===0&&!hskLookup(w)}).sort(function(a,b){return a.length-b.length||(a<b?-1:1)}).slice(0,30).map(function(w){return [w,sh[w]]});show(L);
      var first=true;try{first=!localStorage.getItem('hsk-cd-ready')}catch(e){}
      var rb=$('cdRel');if(!rb&&tok===CDTOK){var host=$('cdBody');if(host)host.insertAdjacentHTML('afterend','<div id="cdRel" class="hint">'+esc(first?T('cdFirst'):'⏳ …')+'</div>')}
      cdAll().then(function(m){try{localStorage.setItem('hsk-cd-ready','1')}catch(e){}
        if(tok!==CDTOK)return;var seen={};L.forEach(function(r){seen[r[0]]=1});var R=[];
        for(var w in m){if(w.indexOf(q)>0&&w.length<=4&&!seen[w]&&!hskLookup(w))R.push([w,m[w]])}
        R.sort(function(a,b){return a[0].length-b[0].length||(a[0]<b[0]?-1:1)});R=R.slice(0,30);
        var el2=$('cdRel');if(el2){CDRR=R;el2.outerHTML='<div id="cdRel">'+(R.length?'<div class="label" style="margin-top:10px">'+esc(T('cdRel'))+'</div>'+cdRows2(R,haveSet(),L.length):'')+'</div>'}
      })})}
    else if(q.length<2){var b=$('cdBody');if(b)b.textContent=T('cdHint')}
    else{clearTimeout(dictPanel.t);dictPanel.t=setTimeout(function(){if(tok===CDTOK)cdSearchAll()},350)}
  }
  function cdSearchAll(){
    var q=(hQ||'').trim().toLowerCase(),qp=pyPlain(q),tok=++CDTOK,b=$('cdBody');if(!q)return;var first=true;try{first=!localStorage.getItem('hsk-cd-ready')}catch(e){}if(b)b.textContent=first?T('cdFirst'):'⏳ …';
    cdAll().then(function(m){
      try{localStorage.setItem('hsk-cd-ready','1')}catch(e){}
      if(tok!==CDTOK)return;var L=[];
      for(var w in m){var e=m[w],hit=false;for(var k=0;k<e.length;k+=2){if((qp&&pyPlain(e[k])===qp)||(q.length>=3&&e[k+1].toLowerCase().indexOf(q)>-1)||(qp.length>=2&&pyPlain(e[k]).indexOf(qp)===0&&w.length<=3)){hit=true;break}}
        if(hit&&!hskLookup(w))L.push([w,e])}
      L.sort(function(a,b2){return a[0].length-b2[0].length||(a[0]<b2[0]?-1:1)});L=L.slice(0,40);
      var bb=$('cdBody');if(bb)bb.outerHTML='<div id="cdBody">'+(L.length?cdRows(L,haveSet()):'<div class="hint">'+esc(T('cdNone'))+'</div>')+'</div>';
    });
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('[data-cdall],[data-cdadd]');if(!t)return;
    if(t.dataset.cdall){t.disabled=true;cdSearchAll();return}
    var r=CDR[+t.dataset.cdadd];if(!r||haveSet()[r[0]])return;
    addWord(r[0],r[1][0],String(r[1][1]).slice(0,120),'',TODAY,(+$('fL').value)||1);syncSummary(TODAY);toast(T('tAdded'),'cheer');t.disabled=true;t.textContent='✓';renderAll();
  });
  function renderHsk(){
    if(!$('hskList'))return;
    var have={};wordsArr().forEach(function(w){have[w.h]=1});
    var c={0:0,7:0,8:0,9:0};LEVELS.forEach(function(l){c[l]=(HR()[l]||'').split(',').length;c[0]+=c[l]});
    BKW.forEach(function(w){c[BKLV[w[7]]]++});c[0]+=c[7]+c[8]+c[9];
    lvChips('hskLv',hLv,true,c);
    var bch='';[['初级',7],['中级',8],['高级',9]].forEach(function(b){bch+='<button class="chip" type="button" data-l="'+b[1]+'" aria-pressed="'+(hLv===b[1])+'">📖 '+b[0]+'<small>'+c[b[1]]+'</small></button>'});
    $('hskLv').insertAdjacentHTML('beforeend',bch);
    var q=hQ,items=[],added=0,tot=0,inBk=hLv>=7&&!q,shown=0;
    if(!inBk)((hLv&&!q)?[hLv]:LEVELS).forEach(function(lv){(HR()[lv]||'').split(',').forEach(function(it){
      var a=it.split('|'),h=a[0],p=hP(h,a[1]),m=hM(h);tot++;if(have[h])added++;
      if(hOnly&&have[h])return;
      if(q&&!mq(h+' '+p+' '+m+' '+hMn(h),hQ))return;
      items.push({h:h,p:p,m:m,l:lv,got:!!have[h]});
    })});
    if(!hLv||q||inBk)BKW.forEach(function(w){
      var h=w[0];if(inBk&&BKLV[w[7]]!==hLv)return;shown++;
      var got=!!have[h];if(hOnly&&got)return;
      var m=hM(h),p=hP(h,w[1]);
      if(q&&!mq(h+' '+p+' '+m+' '+w[3]+' '+w[4],hQ))return;
      items.push({h:h,p:p,m:m,l:6,got:got,bk:w[6]});
    });
    var allN=tot+shown;if(inBk)tot=0;
    $('hskProg').style.width=(tot?Math.round(added*100/tot):0)+'%';
    $('hskInfo').textContent=inBk?'':T('hskProg',{a:added,b:tot});
    $('hskCnt').textContent=items.length+' / '+allN;
    try{dictPanel()}catch(e){}
    var h2=items.slice(0,hLim).map(function(x){
      return '<div class="w wc lv'+x.l+(x.bk?' bkw':'')+(x.got?' got':'')+'"><span class="h" lang="zh">'+hl(x.h,hQ)+'</span><span><span class="p">'+tonePy(x.p)+'</span> <span class="badge">'+(x.bk?'📖 '+esc(x.bk):'HSK '+x.l)+(x.o?' · '+x.o:'')+'</span><br><span class="m">'+(x.m?hl(x.m,hQ):'<span class="hint">'+T('hskNoTr')+'</span>')+'</span>'+partsHint(x.h)+'</span><span class="wca">'+
        '<button class="btn small ghost" type="button" data-speak="'+esc(x.h)+'" aria-label="Audio">🔊</button> <button class="btn small ghost star" type="button" data-fav="'+esc(x.h)+'" aria-pressed="'+(isFav(x.h)?'true':'false')+'" aria-label="Favorite">'+(isFav(x.h)?'★':'☆')+'</button> <button class="btn small ghost" type="button" data-write="'+esc(x.h)+'" aria-label="Write">✍</button> '+(isOwner?'<button class="btn small ghost" type="button" data-hedit="'+esc(x.h)+'">✎</button> ':'')+
        (x.m?'<button class="btn small ghost'+(hJust===x.h?' pop':'')+'" type="button" data-hadd="'+esc(x.h)+'"'+(x.got?' disabled':'')+'>'+(x.got?'✓':'+')+'</button>':'')+'</span>'+exHtml(x.h)+'</div>';
    }).join('');
    if(items.length>hLim)h2+='<button class="btn ghost" type="button" data-hmore="1">'+T('more')+' ('+(items.length-hLim)+')</button>';
    $('hskList').innerHTML=h2||emptyRes(hQ,'hskQ');hJust='';
    hskGramHits();
  }
  /* grammar patterns matching the HSK search box */
  function hskGramHits(){
    var box=$('hskGramHit');if(!box)return;
    var v=hQ;if(!v||v.length<1){box.innerHTML='';return}
    var all=gramList().filter(function(g){return mq(g.k+' '+g.m+' '+g.z+' '+g.t+' '+gLoc(g,'m')+' '+gLoc(g,'t'),v)});
    if(!all.length){box.innerHTML='';return}
    box.innerHTML='<div class="gm"><div class="between"><b>📐 '+T('gmTitle')+' <span class="badge">'+all.length+'</span></b>'+
      '<button class="btn small ghost" type="button" data-gsgram="'+esc(v)+'">›</button></div>'+
      all.slice(0,4).map(function(g){return '<div style="margin-top:8px"><b lang="zh">'+hl(g.k,v)+'</b> <span class="badge">HSK '+g.l+'</span><br><span class="m">'+hl(gLoc(g,'m'),v)+'</span><br><span class="z" lang="zh">'+hl(g.z,v)+'</span></div>'}).join('')+'</div>';
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-gsgram]');if(!b)return;
    gQ=b.dataset.gsgram;gLv=0;gConn=false;var i=$('gmQ');i.value=gQ;var sx=i.parentNode.querySelector('.sx');if(sx)sx.hidden=false;
    showTab('gram');renderGram();
  });
  document.addEventListener('click',function(e){
    var b=e.target.closest('#hskLv [data-l]');if(b){hLv=+b.dataset.l;hLim=60;renderHsk();return}
    b=e.target.closest('[data-hedit]');
    if(b){editHsk(b.dataset.hedit);return}
    b=e.target.closest('[data-hadd]');if(!b||!hasProfile())return;
    var h=b.dataset.hadd,m=hM(h),hit=hskLookup(h);if(!m||!hit)return;
    if(wordsArr().some(function(w){return w.h===h})){toast(T('tDupMine'),'oops');return}
    hJust=h;addWord(h,hP(h,hit.p),m,'',TODAY,hit.l);syncSummary(TODAY);toast(T('tAdded'),'cheer');renderAll();
  });

  /* ---------- books: data/books/index.json → <dir>/index.json → <dir>/lesson-XX.json (олон ном дэмжинэ) ---------- */
  var BK={cat:null,bid:null,idx:null,les:1,cache:{},q:'',busy:false,err:false,mode:'lib',pg:0,pgs:[],lib:null,libBusy:false,libErr:false,lv:''};
  function bkGet(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.json()})}
  function bkDir(){var b=BK.cat&&BK.cat.filter(function(x){return x.id===BK.bid})[0];return b?'data/books/'+b.dir+'/':''}
  function bkLoad(done){
    if(BK.busy)return;
    var go=function(){
      var key=BK.bid+'/'+BK.les;
      if(BK.les===0){ /* бүх хичээл */
        var ls=BK.idx.lessons,miss=ls.filter(function(l){return !BK.cache[BK.bid+'/'+l.lesson]});
        if(!miss.length)return done();
        BK.busy=true;
        Promise.all(miss.map(function(l){return bkGet(bkDir()+l.file).then(function(d){BK.cache[BK.bid+'/'+l.lesson]=d})}))
          .then(function(){BK.busy=false;BK.err=false;done()},function(){BK.busy=false;BK.err=true;done()});
        return;
      }
      if(BK.cache[key])return done();
      var f=BK.idx.lessons.filter(function(l){return l.lesson===BK.les})[0];
      if(!f){BK.les=BK.idx.lessons[0].lesson;return go()}
      BK.busy=true;
      bkGet(bkDir()+f.file).then(function(d){BK.cache[key]=d;BK.busy=false;BK.err=false;done()},function(){BK.busy=false;BK.err=true;done()});
    };
    if(BK.idx&&BK.idx.id===BK.bid)return go();
    if(!BK.cat){BK.busy=true;
      bkGet('data/books/index.json').then(function(c){BK.cat=c.books||[];BK.busy=false;if(!BK.bid&&BK.cat[0])BK.bid=BK.cat[0].id;bkLoad(done)},function(){BK.busy=false;BK.err=true;done()});return}
    if(!BK.bid){BK.bid=BK.cat[0]&&BK.cat[0].id}
    if(!BK.bid)return done();
    BK.busy=true;
    bkGet(bkDir()+'index.json').then(function(i){BK.idx=i;BK.busy=false;go()},function(){BK.busy=false;BK.err=true;done()});
  }
  function bkWords(){
    if(!BK.idx)return [];
    var ls=BK.les===0?BK.idx.lessons.map(function(l){return l.lesson}):[BK.les],out=[];
    ls.forEach(function(n){var d=BK.cache[BK.bid+'/'+n];if(d)d.words.forEach(function(w){out.push({w:w,les:n})})});
    return out;
  }
  function bkAddOne(w,d){
    if(wordsArr().some(function(x){return x.h===w.zh}))return false;
    var hit=hskLookup(w.zh);
    addWord(w.zh,w.py,w.mn,'',d,hit?hit.l:6);return true;
  }
  function bkImg(n){var p=BK.idx.pages,s=String(n);while(s.length<p.pad)s='0'+s;return bkDir()+p.dir+'/p'+s+'.'+p.ext}
  function bkShow(i){
    if(i<0||i>=BK.pgs.length)return;
    BK.pg=i;var n=BK.pgs[i];
    $('bkVi').src=bkImg(n);$('bkVn').textContent=n+' · '+(i+1)+'/'+BK.pgs.length;
    $('bkVs').scrollTop=0;$('bkVs').scrollLeft=0;
    [1,-1].forEach(function(d){var j=i+d;if(j>=0&&j<BK.pgs.length)(new Image()).src=bkImg(BK.pgs[j])});
  }
  function bkZoom(f){var im=$('bkVi'),w=parseFloat(im.style.width)||100;w=Math.max(100,Math.min(400,w*f));im.style.width=w+'%'}
  function bkClose(){$('bkView').hidden=true;$('bkVi').removeAttribute('src');document.body.style.overflow=''}

  /* ---------- PDF номын сан: data/books/library.json → Hugging Face dataset (Byambaa13/Library) дахь PDF линк ---------- */
  var LIB_LV={'初级':['Анхан шат','Beginner','Начальный','初級'],'中级':['Дунд шат','Intermediate','Средний','中級'],'高级':['Ахисан шат','Advanced','Продвинутый','上級']};
  var LIB_SK={'综合':['Цогц','Comprehensive','Комплексный','総合'],'口语':['Ярианы','Speaking','Разговорный','会話'],'听力':['Сонсгол','Listening','Аудирование','リスニング'],'读写':['Унших-бичих','Reading & writing','Чтение и письмо','読み書き'],'阅读':['Унших','Reading','Чтение','読解'],'写作':['Бичих','Writing','Письмо','作文']};
  function libTr(m,k){var a=m[k];return a?(a[LI[lang]]||a[1]):k}
  function libTitle(b){return libTr(LIB_LV,b.level)+' · '+libTr(LIB_SK,b.skill)+' '+b.title.replace(/^\S+\s*/,'')}
  function libUrl(f){return (BK.lib.base||'')+encodeURIComponent(f)}
  function bkModeChips(hasPg){
    return ['words'].concat(hasPg?['pages']:[]).concat(['lib']).map(function(m){
      return '<button class="chip" type="button" data-bm="'+m+'" aria-pressed="'+(BK.mode===m)+'">'+T(m==='words'?'bkWords':(m==='pages'?'bkPages':'bkLib'))+'</button>'}).join('');
  }
  function renderLib(){
    $('bkBooks').innerHTML='';$('bkMode').innerHTML='';
    $('bkLes').innerHTML='';$('bkAddAll').hidden=true;$('bkSearch').hidden=false;
    if(!BK.lib){
      $('bkCnt').textContent='';
      if(BK.libErr){$('bkList').innerHTML='<div class="empty"><b>'+T('bkLoadErr')+'</b><br><button class="btn small ghost" type="button" id="bkRetry" style="margin-top:10px">↻</button></div>';return}
      $('bkList').innerHTML='<div class="empty"><b>…</b></div>';
      if(!BK.libBusy){BK.libBusy=true;
        bkGet('data/books/library.json').then(function(d){BK.lib=d;BK.libBusy=false;if(BK.mode==='lib')renderBook()},
          function(){BK.libBusy=false;BK.libErr=true;if(BK.mode==='lib')renderBook()})}
      return;
    }
    var books=BK.lib.books||[],lvs=[];
    books.forEach(function(b){if(lvs.indexOf(b.level)<0)lvs.push(b.level)});
    $('bkLes').innerHTML='<button class="chip" type="button" data-ll="" aria-pressed="'+(!BK.lv)+'">'+T('all')+'</button>'+
      lvs.map(function(l){return '<button class="chip" type="button" data-ll="'+esc(l)+'" aria-pressed="'+(BK.lv===l)+'">'+esc(libTr(LIB_LV,l))+'</button>'}).join('');
    var q=BK.q,items=books.filter(function(b){return (!BK.lv||b.level===BK.lv)&&(!q||mq(b.title+' '+libTitle(b)+' '+b.level+' '+b.skill,q))});
    $('bkCnt').textContent=items.length+' / '+books.length;
    $('bkList').innerHTML='<div class="hint" style="margin:0 2px">'+T('libHint')+'</div>'+(isPrem()?'':'<div class="hint prfree" style="margin:6px 2px">🔓 '+esc(T('prLibFree'))+'</div>')+items.map(function(b){
      return '<div class="libbk" data-n="'+b.n+'"><div class="libh"><b lang="zh">'+esc(b.title)+'</b><span class="hint">'+esc(libTitle(b))+'</span></div><div class="libparts">'+
        b.parts.map(function(p,pi){if(!isPrem()&&!(b===books[0]&&pi===0))return '<button class="chip prlk" type="button" data-prgo="1">🔒 '+T('libPart',{n:p.p})+' · '+T('libPg',{a:p.a,b:p.b})+'</button>';return '<a class="chip" data-pdf="1" data-a="'+p.a+'" href="'+esc(libUrl(p.f))+'" target="_blank" rel="noopener">📖 '+T('libPart',{n:p.p})+' · '+T('libPg',{a:p.a,b:p.b})+' · '+p.mb+' MB</a>'}).join('')+
        (b.pages?(isPrem()?'<button class="chip" type="button" data-imgs="'+b.n+'">'+T('libImgs',{n:b.pages.count})+'</button>':'<button class="chip prlk" type="button" data-prgo="1">🔒 '+T('libImgs',{n:b.pages.count})+'</button>'):'')+'</div></div>'}).join('')||emptyRes(q,'bkQ');
  }
  /* PDF-ийг сайтаас гаралгүй дотор нь нээх (iframe давхарга). Нээгдэхгүй бол "↗" товчоор шинэ tab. */
  /* Ном уншиж байх үедээ үг хайх: HSK + номын үгс (иероглиф / пиньинь / монгол утгаар) */
  var RD_LV={'初':'初级','中':'中级','高':'高级'};
  function rdFind(qs){
    var out=[],seen={};qs=String(qs||'').trim();if(!qs)return out;
    function add(h,p,m,tag){if(seen[h]||out.length>=40)return;seen[h]=1;out.push({h:h,p:p,m:m,t:tag})}
    LEVELS.forEach(function(lv){(HR()[lv]||'').split(',').forEach(function(it){var a=it.split('|'),h=a[0];if(!h)return;var p=hP(h,a[1]),m=hM(h)||hMn(h);if(mq(h+' '+p+' '+m+' '+hMn(h),qs))add(h,p,m,'HSK '+lv)})});
    BKW.forEach(function(w){if(mq(w[0]+' '+w[1]+' '+w[3]+' '+w[4],qs))add(w[0],hP(w[0],w[1]),(lang!=='mn'&&hM(w[0]))||hMn(w[0])||w[3],'📖 '+(RD_LV[w[7]]||''))});
    out.sort(function(a,b){var ea=a.h===qs?0:1,eb=b.h===qs?0:1;return ea-eb||a.h.length-b.h.length});
    return out;
  }
  function rdAttach(o){
    var bar=o.querySelector('.pdfbar');if(!bar)return;
    var btn=document.createElement('button');btn.className='btn small ghost';btn.type='button';btn.setAttribute('aria-label','search');btn.textContent='🔍';
    var x=bar.querySelector('#pdfX');bar.insertBefore(btn,x);
    var sh=document.createElement('div');sh.className='rdsrch';sh.hidden=true;
    sh.innerHTML='<input type="search" class="rdq" placeholder="'+esc(T('rdPh'))+'" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="search"><div class="rdres"></div>';
    o.appendChild(sh);
    var inp=sh.querySelector('.rdq'),res=sh.querySelector('.rdres'),t=0;
    function run(){
      var v=inp.value.trim();
      if(!v){res.innerHTML='<div class="hint" style="padding:8px">'+esc(T('rdHint'))+'</div>';return}
      var L=rdFind(v);
      res.innerHTML=L.length?L.map(function(r){return '<div class="rdrow"><span class="h" lang="zh">'+esc(r.h)+'</span><span class="rdm"><span class="p">'+esc(r.p)+'</span><br>'+esc(r.m)+'</span><span class="badge">'+esc(r.t)+'</span><button class="btn small ghost" type="button" data-rdsp="'+esc(r.h)+'" aria-label="listen">🔊</button></div>'}).join(''):'<div class="empty" style="padding:10px">'+esc(T('rdNone',{q:v}))+'</div>';
      res.innerHTML+=ocrSearchHtml(o,v);
    }
    btn.addEventListener('click',function(){sh.hidden=!sh.hidden;btn.setAttribute('aria-pressed',String(!sh.hidden));if(!sh.hidden){run();setTimeout(function(){try{inp.focus()}catch(e){}},50)}});
    inp.addEventListener('input',function(){clearTimeout(t);t=setTimeout(run,120)});
    res.addEventListener('click',function(e){var b=e.target.closest('[data-rdsp]');if(b)try{speak(b.dataset.rdsp)}catch(x){}});
  }
  function pdfClose(){var o=document.getElementById('pdfView');if(o)o.remove();document.body.style.overflow=''}
  function pdfOpen(url,title,auth){
    pdfClose();
    var o=document.createElement('div');o.id='pdfView';o.className='pdfview';
    o.innerHTML='<div class="pdfbar"><b class="pdft">'+esc(title||'PDF')+'</b>'+(auth?'':'<a class="btn small ghost" href="'+esc(url)+'" target="_blank" rel="noopener" aria-label="open in new tab">↗</a>')+'<button class="btn small" type="button" id="pdfX" aria-label="close">✕</button></div>'+
      '<iframe class="pdfframe" src="'+esc(url)+'" title="'+esc(title||'PDF')+'" referrerpolicy="no-referrer"></iframe>';
    document.body.appendChild(o);document.body.style.overflow='hidden';
    document.getElementById('pdfX').addEventListener('click',pdfClose);rdAttach(o);
  }
  /* Зургаар хадгалсан ном: хуудсуудыг сайт дотор гүйлгэж унших, хуудас руу үсрэх */
  function imgOpen(b){
    pdfClose();var g=b.pages,o=document.createElement('div'),h='';
    o.id='pdfView';o.className='pdfview';
    for(var i=1;i<=g.count;i++){var n=String(i);while(n.length<g.pad)n='0'+n;
      var im='<img class="pgimg" '+(b.ocr?'':'id="pg'+i+'" ')+'loading="lazy" decoding="async" width="900" height="1200" alt="'+esc(b.title)+' · '+i+'" src="'+esc(g.dir+'/p'+n+'.'+g.ext)+'">';
      h+=b.ocr?'<div class="pgbox" id="pg'+i+'">'+im+'</div>':im}
    o.innerHTML='<div class="pdfbar"><b class="pdft">'+esc(b.title)+' · '+esc(libTitle(b))+'</b><label class="pgjump">'+T('libGo')+' <input id="pgGo" type="number" min="1" max="'+g.count+'" value="1" inputmode="numeric"> / '+g.count+'</label><button class="btn small" type="button" id="pdfX" aria-label="close">✕</button></div><div class="pgscroll" id="pgScroll">'+h+'</div>';
    document.body.appendChild(o);document.body.style.overflow='hidden';
    document.getElementById('pdfX').addEventListener('click',pdfClose);rdAttach(o);if(b.ocr)ocrAttach(o,b.ocr);
    var go=document.getElementById('pgGo'),sc=document.getElementById('pgScroll');
    go.addEventListener('change',function(){var v=Math.max(1,Math.min(g.count,parseInt(go.value,10)||1)),el=document.getElementById('pg'+v);go.value=v;if(el)sc.scrollTop=el.offsetTop-sc.offsetTop});
    var t=0;sc.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(function(){var imgs=sc.children,y=sc.scrollTop+sc.clientHeight/3;for(var k=0;k<imgs.length;k++){if(imgs[k].offsetTop-sc.offsetTop+imgs[k].offsetHeight>y){go.value=k+1;break}}},120)});
  }
  document.addEventListener('click',function(e){
    var x=e.target.closest&&e.target.closest('[data-imgs]');if(!x||!BK.lib)return;
    var n=+x.dataset.imgs,b=BK.lib.books.filter(function(k){return k.n===n})[0];if(b&&b.pages)imgOpen(b);
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){pdfClose();if(typeof tkClose==='function')tkClose()}});
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[data-pdf]');if(!a)return;
    e.preventDefault();
    var bk=a.closest('.libbk'),h=bk&&bk.querySelector('.libh b'),ttl=(h?h.textContent+' · ':'')+a.textContent.replace(/^📖\s*/,'');
    pdfRead(a.getAttribute('href'),ttl,a.dataset.a?+a.dataset.a:0,undefined,bk&&bk.dataset.n?+bk.dataset.n:0);
  });
  /* PDF.js: ном шууд сайт дотор, хуудас хуудсаар нь гүйлгэж унших (татаж авах/шинэ tab хэрэггүй). Алдаа гарвал iframe руу буцна. */
  function pdfjsLoad(cb,err){
    if(window.pdfjsLib){cb();return}
    var sc=document.createElement('script');sc.src='js/vendor/pdf.min.js';
    sc.onload=function(){try{pdfjsLib.GlobalWorkerOptions.workerSrc='js/vendor/pdf.worker.min.js'}catch(e){}cb()};
    sc.onerror=err;document.head.appendChild(sc);
  }
  function libTok(){return sb&&sb.auth?sb.auth.getSession().then(function(r){return (r&&r.data&&r.data.session&&r.data.session.access_token)||''},function(){return ''}):Promise.resolve('')}
  function pdfRead(url,title,firstPg,tok,bn){
    var auth=!!(BK.lib&&BK.lib.auth);
    if(auth&&tok===undefined){libTok().then(function(t){pdfRead(url,title,firstPg,t||'',bn)});return}
    pdfClose();
    var o=document.createElement('div');o.id='pdfView';o.className='pdfview';
    o.innerHTML='<div class="pdfbar"><b class="pdft">'+esc(title)+'</b><label class="pgjump">'+esc(T('libGo'))+' <input id="pgGo" type="number" min="1" value="1" inputmode="numeric"> / <span id="pgN">…</span></label>'+(auth?'':'<a class="btn small ghost" href="'+esc(url)+'" target="_blank" rel="noopener" aria-label="open in new tab">↗</a>')+'<button class="btn small" type="button" id="pdfX" aria-label="close">✕</button></div>'+
      '<div class="pgscroll" id="pgScroll"><div class="pgload" id="pgLoad">'+esc(T('libLoading'))+'</div></div>';
    document.body.appendChild(o);document.body.style.overflow='hidden';
    document.getElementById('pdfX').addEventListener('click',pdfClose);rdAttach(o);
    if(bn){var bo=BK.lib&&BK.lib.books&&BK.lib.books.filter(function(k){return k.n===bn})[0];ocrAttach(o,(bo&&bo.ocr)||'data/books/ocr/'+bn+'.json',firstPg?firstPg-1:0)}
    var gone=false;
    function fallback(){if(gone||!document.getElementById('pdfView'))return;gone=true;if(auth){var l=document.getElementById('pgLoad');if(l)l.textContent=T('prLockD');return}pdfOpen(url,title,false)}
    pdfjsLoad(function(){
      var opt={url:url,withCredentials:false};if(auth&&tok)opt.httpHeaders={Authorization:'Bearer '+tok};var task=pdfjsLib.getDocument(opt);
      task.onProgress=function(p){var l=document.getElementById('pgLoad');if(l&&p.total)l.textContent=T('libLoading')+' '+Math.round(p.loaded*100/p.total)+'%'};
      task.promise.then(function(doc){
        if(!document.getElementById('pdfView')||gone)return;
        var sc=document.getElementById('pgScroll'),go=document.getElementById('pgGo'),N=doc.numPages;
        document.getElementById('pgN').textContent=N+(firstPg?' ('+firstPg+'–'+(firstPg+N-1)+')':'');go.max=N;
        doc.getPage(1).then(function(p1){
          if(!document.getElementById('pdfView'))return;
          var v=p1.getViewport({scale:1}),ratio=v.height/v.width,boxes=[];sc.innerHTML='';
          var io=new IntersectionObserver(function(en){en.forEach(function(x){
            var bx=x.target;if(x.isIntersecting)draw(bx);else drop(bx)})},{root:sc,rootMargin:'120% 0px'});
          for(var i=1;i<=N;i++){var bx=document.createElement('div');bx.className='pgbox';bx.dataset.i=i;bx.id='pg'+i;bx.style.aspectRatio=(1/ratio).toFixed(4);sc.appendChild(bx);boxes.push(bx);io.observe(bx)}
          function draw(bx){
            if(bx._on)return;bx._on=1;var i=+bx.dataset.i;
            doc.getPage(i).then(function(pg){
              if(!bx._on||!document.getElementById('pdfView'))return;
              var w=bx.clientWidth||sc.clientWidth,vp0=pg.getViewport({scale:1}),dpr=Math.min(window.devicePixelRatio||1,2),vp=pg.getViewport({scale:w/vp0.width*dpr}),cv=document.createElement('canvas');
              cv.width=Math.floor(vp.width);cv.height=Math.floor(vp.height);
              pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise.then(function(){if(bx._on){bx.innerHTML='';bx.appendChild(cv)}}).catch(function(){});
            }).catch(function(){bx._on=0});
          }
          function drop(bx){if(!bx._on)return;bx._on=0;bx.innerHTML=''}
          go.addEventListener('change',function(){var n=Math.max(1,Math.min(N,parseInt(go.value,10)||1)),el=document.getElementById('pg'+n);go.value=n;if(el)sc.scrollTop=el.offsetTop-sc.offsetTop});
          var t=0;sc.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(function(){var y=sc.scrollTop+sc.clientHeight/3;for(var k=0;k<boxes.length;k++){if(boxes[k].offsetTop-sc.offsetTop+boxes[k].offsetHeight>y){go.value=k+1;break}}},120)});
          try{var sv=JSON.parse(lget('hsk-pdfpos')||'{}')[url];if(sv>1&&sv<=N){go.value=sv;go.dispatchEvent(new Event('change'))}}catch(e){}
          sc.addEventListener('scroll',function(){clearTimeout(sc._sv);sc._sv=setTimeout(function(){try{var m=JSON.parse(lget('hsk-pdfpos')||'{}');m[url]=+go.value||1;localStorage.setItem('hsk-pdfpos',JSON.stringify(m))}catch(e){}},600)});
        });
      }).catch(fallback);
    },fallback);
  }
  function renderBook(){
    if(!$('bkList'))return;
    if(BK.mode==='lib'){renderLib();return}
    if(!BK.idx||BK.idx.id!==BK.bid||(BK.mode==='words'&&(!BK.cache[BK.bid+'/'+BK.les]&&BK.les!==0))||(BK.mode==='words'&&BK.les===0&&BK.idx.lessons.some(function(l){return !BK.cache[BK.bid+'/'+l.lesson]}))){
      if(!BK.busy&&!BK.err){$('bkList').innerHTML='<div class="empty"><b>…</b></div>';bkLoad(renderBook);return}
    }
    if(BK.err&&!BK.idx){$('bkList').innerHTML='<div class="empty"><b>'+T('bkLoadErr')+'</b><br><button class="btn small ghost" type="button" id="bkRetry" style="margin-top:10px">↻</button></div>';return}
    var cat=BK.cat||[];
    var curB=cat.filter(function(b){return b.id===BK.bid})[0],blv=BK.blv||(curB&&curB.level)||'',lvl=[];
    cat.forEach(function(b){if(b.level&&lvl.indexOf(b.level)<0)lvl.push(b.level)});
    lvl.sort(function(a,b){return ['初级','中级','高级'].indexOf(a)-['初级','中级','高级'].indexOf(b)});
    $('bkBooks').innerHTML=cat.length>1?(lvl.length>1?lvl.map(function(l){return '<button class="chip" type="button" data-blv="'+esc(l)+'" aria-pressed="'+(l===blv)+'">'+esc(libTr(LIB_LV,l))+'</button>'}).join('')+'<span class="bksep" aria-hidden="true"></span>':'')+
      cat.filter(function(b){return !b.level||!blv||b.level===blv}).map(function(b){return '<button class="chip" type="button" data-bk="'+esc(b.id)+'" aria-pressed="'+(b.id===BK.bid)+'">'+esc(lang==='mn'?(b.title_mn||b.title):b.title)+'</button>'}).join(''):'';
    var ls=BK.idx?BK.idx.lessons:[];
    var freeL=ls.length?Math.min.apply(null,ls.map(function(l){return l.lesson})):0,pm=isPrem();
    if(!pm&&ls.length&&!BK.les&&!BK.lockAll)BK.les=freeL;
    var lk=function(n){return !pm&&n!==freeL?' 🔒':''};
    var hasPg=!!(BK.idx&&BK.idx.pages);
    $('bkMode').innerHTML=bkModeChips(hasPg);
    if(BK.mode==='pages'&&hasPg){
      if(!BK.les)BK.les=1;
      $('bkLes').innerHTML=ls.map(function(l){return '<button class="chip" type="button" data-bl="'+l.lesson+'" aria-pressed="'+(BK.les===l.lesson)+'">'+l.lesson+lk(l.lesson)+'</button>'}).join('');
      var cl=ls.filter(function(l){return l.lesson===BK.les})[0];
      $('bkSearch').hidden=true;$('bkAddAll').hidden=true;
      if(!pm&&BK.les!==freeL){$('bkCnt').textContent='';$('bkList').innerHTML=premLock();return}
      $('bkCnt').textContent=cl?T('bkLesson',{n:cl.lesson})+' · '+(lang==='mn'?(cl.title_mn||'')+' ':'')+cl.title:'';
      BK.pgs=[];if(cl&&cl.pages)for(var i=cl.pages[0];i<=cl.pages[1];i++)BK.pgs.push(i);
      $('bkList').innerHTML='<div class="bkpg">'+BK.pgs.map(function(n,i){return '<button type="button" data-bp="'+i+'" aria-label="'+T('bkPage',{n:n})+'"><img loading="lazy" decoding="async" alt="" src="'+bkImg(n)+'"><b>'+n+'</b></button>'}).join('')+'</div>';
      return;
    }
    $('bkSearch').hidden=false;
    $('bkLes').innerHTML=(ls.length?'<button class="chip" type="button" data-bl="0" aria-pressed="'+(BK.les===0)+'">'+T('all')+lk(-1)+'</button>':'')+ls.map(function(l){return '<button class="chip" type="button" data-bl="'+l.lesson+'" aria-pressed="'+(BK.les===l.lesson)+'">'+l.lesson+lk(l.lesson)+'<small>'+l.count+'</small></button>'}).join('');
    if(!pm&&ls.length&&BK.les!==freeL){$('bkSearch').hidden=true;$('bkAddAll').hidden=true;$('bkCnt').textContent='';$('bkList').innerHTML=premLock();return}
    var cur=BK.les?ls.filter(function(l){return l.lesson===BK.les})[0]:null,items=bkWords(),have={};
    wordsArr().forEach(function(w){have[w.h]=1});
    var q=BK.q,all=items.length;
    if(q)items=items.filter(function(x){var w=x.w;return mq(w.zh+' '+w.py+' '+w.mn+' '+w.en+' '+w.note,q)});
    $('bkCnt').textContent=(cur?T('bkLesson',{n:cur.lesson})+' · '+(lang==='mn'?(cur.title_mn||''):'')+' '+cur.title+' · ':'')+items.length+' / '+all;
    $('bkAddAll').hidden=!BK.les;
    var lastL=null;
    $('bkList').innerHTML=items.map(function(x){
      var w=x.w,got=!!have[w.zh],hd='';
      if(BK.les===0&&x.les!==lastL){lastL=x.les;var li=ls.filter(function(l){return l.lesson===x.les})[0];hd='<div class="hint" style="margin:10px 2px 0"><b>'+T('bkLesson',{n:x.les})+'</b> '+(li?esc(li.title):'')+'</div>'}
      return hd+'<div class="w wc'+(got?' got':'')+'"><span class="h" lang="zh">'+hl(w.zh,q)+'</span><span><span class="p">'+tonePy(w.py)+'</span> <span class="badge">'+(w.n)+(w.pos_mn&&lang==='mn'?' · '+esc(w.pos_mn):(w.pos?' · '+esc(w.pos):''))+'</span><br><span class="m">'+hl(w.mn,q)+'</span>'+(lang!=='mn'&&w.en?'<br><span class="hint">'+hl(w.en,q)+'</span>':'')+(w.note?'<br><span class="hint">'+hl(w.note,q)+'</span>':'')+'</span><span class="wca">'+
        '<button class="btn small ghost" type="button" data-speak="'+esc(w.zh)+'" aria-label="Audio">🔊</button> <button class="btn small ghost star" type="button" data-fav="'+esc(w.zh)+'" aria-pressed="'+(isFav(w.zh)?'true':'false')+'" aria-label="Favorite">'+(isFav(w.zh)?'★':'☆')+'</button> <button class="btn small ghost" type="button" data-write="'+esc(w.zh)+'" aria-label="Write">✍</button> '+
        '<button class="btn small ghost" type="button" data-bkadd="'+esc(w.zh)+'"'+(got?' disabled':'')+'>'+(got?'✓':'+')+'</button></span></div>';
    }).join('')||emptyRes(q,'bkQ');
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-blv]');if(b){BK.blv=b.dataset.blv;var f=(BK.cat||[]).filter(function(x){return x.level===BK.blv})[0];if(f&&f.id!==BK.bid){BK.bid=f.id;BK.idx=null;BK.les=1;BK.err=false}renderBook();return}
    b=e.target.closest('[data-bk]');if(b){BK.bid=b.dataset.bk;BK.idx=null;BK.les=1;BK.err=false;renderBook();return}
    b=e.target.closest('[data-bm]');if(b){BK.mode=b.dataset.bm;if(BK.mode==='pages'&&!BK.les)BK.les=1;BK.err=false;renderBook();return}
    b=e.target.closest('[data-bp]');if(b){$('bkVi').style.width='100%';$('bkView').hidden=false;document.body.style.overflow='hidden';bkShow(+b.dataset.bp);return}
    if(e.target.closest('#bkVx')){bkClose();return}
    if(e.target.closest('#bkVa')){bkShow(BK.pg-1);return}
    if(e.target.closest('#bkVb')){bkShow(BK.pg+1);return}
    if(e.target.closest('#bkVp')){bkZoom(1.5);return}
    if(e.target.closest('#bkVm')){bkZoom(1/1.5);return}
    b=e.target.closest('[data-bl]');if(b){BK.les=+b.dataset.bl;BK.lockAll=(BK.les===0&&!isPrem())?1:0;BK.err=false;renderBook();return}
    b=e.target.closest('[data-ll]');if(b){BK.lv=b.dataset.ll;renderBook();return}
    if(e.target.closest('#bkRetry')){BK.err=false;BK.libErr=false;renderBook();return}
    b=e.target.closest('[data-bkadd]');
    if(b){if(!hasProfile())return;
      var w=bkWords().filter(function(x){return x.w.zh===b.dataset.bkadd})[0];if(!w)return;
      if(!bkAddOne(w.w,TODAY)){toast(T('tDupMine'),'oops');return}
      syncSummary(TODAY);toast(T('tAdded'),'cheer');renderAll();return}
    if(e.target.closest('#bkAddAll')){if(!hasProfile())return;
      var n=0;bkWords().forEach(function(x){if(bkAddOne(x.w,TODAY))n++});
      if(n){syncSummary(TODAY);toast(T('bkAdded',{n:n}),'cheer');renderAll()}else toast(T('tDupMine'),'oops');return}
  });
  document.addEventListener('keydown',function(e){if($('bkView')&&!$('bkView').hidden){if(e.key==='Escape')bkClose();else if(e.key==='ArrowLeft')bkShow(BK.pg-1);else if(e.key==='ArrowRight')bkShow(BK.pg+1)}});
  if($('bkQ'))$('bkQ').addEventListener('input',function(){var v=this.value.trim();clearTimeout(BK.t);BK.t=setTimeout(function(){BK.q=v;renderBook()},120)});
  /* admin-only: fix pinyin / Mongolian meaning, saved to Supabase table hsk_edits */
  function editHsk(h){
    if(!isOwner||!sb)return;
    var hit=hskLookup(h);if(!hit)return;
    var p=prompt('Pinyin: '+h,hP(h,hit.p));if(p===null)return;
    var m=prompt('Монгол утга: '+h,hMn(h));if(m===null)return;
    p=p.trim();m=m.trim();
    q(async function(){
      var x=await sb.from('hsk_edits').upsert({h:h,p:p,m:m,updated_at:new Date().toISOString()});
      if(x.error)throw x.error;
      HSKED[h]={p:p,m:m};renderHsk();toast('✓','cheer');
    });
  }
  var hT=null;
  $('hskQ').addEventListener('input',function(){var v=this.value.trim();clearTimeout(hT);hT=setTimeout(function(){hQ=v;hLim=60;renderHsk()},120)});
  $('hskOnly').addEventListener('change',function(){hOnly=this.checked;hLim=60;renderHsk()});
  (function(){
    var b=$('hskEx');if(!b)return;b.setAttribute('aria-pressed',String(hEx));
    b.addEventListener('click',function(){hEx=!hEx;try{localStorage.setItem('hsk-ex',hEx?'1':'0')}catch(x){}b.setAttribute('aria-pressed',String(hEx));renderHsk()});
  })();
  /* big search on the Today tab -> jumps to the HSK tab with results + examples */
  function goSearch(v){
    v=String(v||'').trim();if(!v)return;
    hQ=v;hLv=0;hOnly=false;hLim=60;var o=$('hskOnly');if(o)o.checked=false;
    var i=$('hskQ');i.value=v;var sx=i.parentNode.querySelector('.sx');if(sx)sx.hidden=false;
    showTab('hsk');renderHsk();
  }
  (function(){
    var f=$('gsForm');if(!f)return;
    f.addEventListener('submit',function(e){e.preventDefault();goSearch($('gsQ').value)});
    document.addEventListener('click',function(e){var b=e.target.closest('[data-gsq]');if(b){$('gsQ').value=b.dataset.gsq;goSearch(b.dataset.gsq)}});
  })();
  $('wlQ').addEventListener('input',function(){wlQ=this.value.trim();renderList()});
  document.addEventListener('click',function(e){if(e.target.closest('[data-hmore]')){hLim+=120;renderHsk()}});
  document.addEventListener('input',function(e){var sx=e.target.parentNode&&e.target.parentNode.querySelector&&e.target.parentNode.querySelector('.sx');if(sx)sx.hidden=!e.target.value});
  document.addEventListener('click',function(e){var b=e.target.closest('[data-clear]');if(!b)return;var i=$(b.dataset.clear);i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));if(b.classList.contains('sx'))b.hidden=true;i.focus()});

