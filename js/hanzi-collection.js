/* Ханзны цуглуулга: үгийн сан дахь бүх иероглифыг Clash Royale маягийн картаар харуулна.
   Карт дээр дарахад дэлгэцийн төв рүү нисч, эргэж, дэлгэрэнгүй (зураасны дараалал, утга, үгс, жишээ) нээгдэнэ.
   Зөвхөн унших: data/*.json-г ачаална; ахиц/SRS/Supabase-д хүрэхгүй. Нэг түлхүүр: localStorage "hsk-hzc-seen". */
(function(){
  'use strict';
  var $=function(s,r){return (r||document).querySelector(s)};
  var L='mn';try{L=localStorage.getItem('hsk-lang')||document.documentElement.lang||'mn'}catch(e){}
  var C={
    mn:{menu:'Ханзны цуглуулга',menuD:'Бүх иероглиф карт болсон',title:'🃏 Ханзны цуглуулга',seen:'үзсэн',all:'Бүгд',ph:'Иероглиф, пиньинь хайх',words:'үг',wordsH:'Энэ ханзтай үгс',partsH:'Бүрдэл хэсэг',exH:'Жишээ өгүүлбэр',noEx:'Энэ үгэнд жишээ өгүүлбэр хараахан нэмэгдээгүй байна.',close:'Хаах',none:'Олдсонгүй',load:'Ачаалж байна…',more:'Дахин нэг',lvl:'HSK',modeC:'Ханз',modeW:'Үг',phW:'Олон үгийг зай, таслал эсвэл мөрөөр салгаж хайх',charsH:'Ханзнууд',chars:'ханз',res:'үр дүн',dict:'Толь (HSK-ээс гадуур)',clr:'Цэвэрлэх',back:'Буцах',menu:'Цэс',top:'Дээш',peek:'Карт',all:'Бүгдийг харах'},
    en:{menu:'Hanzi collection',menuD:'Every character as a card',title:'🃏 Hanzi collection',seen:'seen',all:'All',ph:'Search character or pinyin',words:'words',wordsH:'Words with this character',partsH:'Components',exH:'Example sentences',noEx:'No example sentence has been added for this word yet.',close:'Close',none:'Nothing found',load:'Loading…',more:'More',lvl:'HSK',modeC:'Characters',modeW:'Words',phW:'Separate multiple words with spaces, commas or new lines',charsH:'Characters',chars:'chars',res:'results',dict:'Dictionary (outside HSK)',clr:'Clear',back:'Back',menu:'Menu',top:'Top',peek:'Cards',all:'See all'},
    ru:{menu:'Коллекция иероглифов',menuD:'Каждый иероглиф — карточка',title:'🃏 Коллекция иероглифов',seen:'просмотрено',all:'Все',ph:'Иероглиф или пиньинь',words:'слов',wordsH:'Слова с этим иероглифом',partsH:'Составные части',exH:'Примеры',noEx:'Для этого слова пример пока не добавлен.',close:'Закрыть',none:'Ничего не найдено',load:'Загрузка…',more:'Ещё',lvl:'HSK',modeC:'Иероглифы',modeW:'Слова',phW:'Разделяйте слова пробелом, запятой или новой строкой',charsH:'Иероглифы',chars:'иер.',res:'результатов',dict:'Словарь (вне HSK)',clr:'Сброс',back:'Назад',menu:'Меню',top:'Вверх',peek:'Карточки',all:'Все'},
    ja:{menu:'漢字コレクション',menuD:'すべての漢字をカードに',title:'🃏 漢字コレクション',seen:'閲覧済み',all:'すべて',ph:'漢字・ピンインで検索',words:'語',wordsH:'この漢字を含む単語',partsH:'構成要素',exH:'例文',noEx:'この単語の例文はまだありません。',close:'閉じる',none:'見つかりません',load:'読み込み中…',more:'もっと',lvl:'HSK',modeC:'漢字',modeW:'単語',phW:'複数の語は空白・読点・改行で区切って検索',charsH:'漢字',chars:'字',res:'件',dict:'辞書 (HSK外)',clr:'クリア',back:'戻る',menu:'メニュー',top:'上へ',peek:'カード',all:'すべて'}
  };
  var T=C[L]||C.mn;
  var stk=[],curObj=null,prevOv='',HIDE_OLD_BANK=true,KEY='hsk-hzc-seen',KEYW='hsk-hzc-seenw',mode='c',RICH=['','common','common','rare','epic','legend','champ'];
  var D=null,loading=null,view=null,list=[],win={a:0,b:0},geo={cols:3,rowH:0},flt={lv:0,q:''},seen={},cur=-1,reduce=false;
  try{reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function getSeen(){try{var s=localStorage.getItem(KEY)||'';s.split('').forEach(function(c){seen[c]=1});(localStorage.getItem(KEYW)||'').split('|').forEach(function(w){if(w)seen['w:'+w]=1})}catch(e){}}
  function sid(o){return o.k==='w'?'w:'+o.w:o.c}
  function putSeen(o){var id=sid(o);if(seen[id])return;seen[id]=1;try{var ks=Object.keys(seen);localStorage.setItem(KEY,ks.filter(function(k){return k.indexOf('w:')!==0}).join(''));localStorage.setItem(KEYW,ks.filter(function(k){return k.indexOf('w:')===0}).map(function(k){return k.slice(2)}).join('|'))}catch(e){}}
  function j(u){return fetch(u).then(function(r){return r.ok?r.json():{}}).catch(function(){return {}})}
  /* ---- өгөгдөл ---- */
  function load(){
    if(D)return Promise.resolve(D);
    return loading||(loading=Promise.all([j('data/hsk-words.json'),j('data/hanzi.json'),j('data/hanzi-mn.json'),j('data/decomp.json'),j('data/hsk-mongolian.json'),j('data/hsk-translations.json')]).then(function(r){
      var hw=r[0],hz=r[1],mn=r[2],dc=r[3],wm=r[4],wmn={},we={},words=[],sw={};
      var tr=r[5]&&r[5].en;if(typeof tr==='string')tr.split('|').forEach(function(p){var k=p.indexOf('=');if(k>0)we[p.slice(0,k)]=p.slice(k+1)});
      if(typeof wm==='string')wm.split('|').forEach(function(p){var k=p.indexOf('=');if(k>0)wmn[p.slice(0,k)]=p.slice(k+1)});
      var ch={},order=[];
      [1,2,3,4,5,6].forEach(function(lv){
        String(hw[lv]||'').split(',').forEach(function(x){
          var a=x.split('|'),w=a[0];if(!w)return;
          if(!sw[w]){sw[w]=1;words.push({k:'w',w:w,p:a[1]||'',lv:lv,m:wmn[w]||'',en:we[w]||'',n:Array.from(w).length})}
          Array.from(w).forEach(function(c){
            if(!/[一-鿿]/.test(c))return;
            var o=ch[c];if(!o){o=ch[c]={c:c,lv:lv,w:[],n:0};order.push(c)}
            o.n++;if(o.w.length<40)o.w.push({w:w,p:a[1]||'',lv:lv,m:wmn[w]||''});
          });
        });
      });
      var arr=order.map(function(c){var o=ch[c],h=hz[c]||[];o.k='c';o.p=(h[0]||'').split('/')[0];o.en=h[1]||'';o.mn=mn[c]||'';o.parts=dc[c]||[];
        o.w.sort(function(a,b){return a.lv-b.lv||a.w.length-b.w.length});return o});
      arr.sort(function(a,b){return a.lv-b.lv||b.n-a.n});
      var wmap={};words.forEach(function(w){wmap[w.w]=w});D={arr:arr,words:words,map:ch,wmap:wmap,ex:null};return D;
    }));
  }
  function loadEx(){return D&&D.ex?Promise.resolve(D.ex):j('data/examples.json').then(function(e){D.ex=e;return e})}
  /* ---- карт ---- */
  function card(o,i,d){
    var st=d==null?'':' style="--d:'+Math.min(d,20)*24+'ms"';
    var s=seen[sid(o)];
    if(o.k==='w'){var sz=o.n<2?44:o.n===2?32:o.n===3?23:o.n===4?18:14;
      return '<button type="button" class="hzcard word r-'+RICH[o.lv]+(s?' seen':'')+'"'+st+' data-hzi="'+i+'" aria-label="'+esc(o.w+' '+o.p)+'">'+
      '<span class="hzc-drop">'+o.n+'</span><span class="hzc-art"><b lang="zh" style="font-size:'+sz+'cqw">'+esc(o.w)+'</b><i>'+esc(o.p)+'</i></span>'+
      '<span class="hzc-lv">'+T.lvl+' '+o.lv+'</span><span class="hzc-bar"><em></em><u>'+(s?'✓':esc(o.m||o.en||'')) +'</u></span></button>'}
    return '<button type="button" class="hzcard r-'+RICH[o.lv]+(s?' seen':'')+'"'+st+' data-hzi="'+i+'" aria-label="'+esc(o.c+' '+o.p)+'">'+
      '<span class="hzc-drop">'+o.n+'</span><span class="hzc-art"><b lang="zh">'+esc(o.c)+'</b><i>'+esc(o.p)+'</i></span>'+
      '<span class="hzc-lv">'+T.lvl+' '+o.lv+'</span><span class="hzc-bar"><em></em><u>'+(s?'✓':o.n+' '+esc(T.words))+'</u></span></button>';
  }
  function pyn(p){return String(p||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]/g,'')}
  function hit(o,q){
    if(!q)return true;
    var qa=q.replace(/[^a-z]/g,''),pa=pyn(o.p);
    if(o.k==='w')return o.w.indexOf(q)>=0||(qa!==''&&pa.indexOf(qa)===0)||o.m.toLowerCase().indexOf(q)>=0||o.en.toLowerCase().indexOf(q)>=0;
    return o.c.indexOf(q)>=0||(qa!==''&&pa.indexOf(qa)===0)||(o.mn&&o.mn.toLowerCase().indexOf(q)>=0)||o.en.toLowerCase().indexOf(q)>=0;
  }
  function rank(o,q){var t=o.k==='w'?o.w:o.c;if(t===q)return 0;if(t.indexOf(q)===0)return 1;var pa=pyn(o.p);if(pa===q.replace(/[^a-z]/g,''))return 2;return 3}
  function searchTerms(q){
    return String(q||'').trim().toLowerCase().split(/[\s,，、;；|]+/).filter(Boolean).filter(function(v,i,a){return a.indexOf(v)===i});
  }
  function apply(){
    var q=flt.q.trim().toLowerCase(),terms=searchTerms(q),src=mode==='w'?D.words:D.arr;
    var phrase=src.filter(function(o){return(!flt.lv||o.lv===flt.lv)&&hit(o,q)});
    if(q&&phrase.length){
      list=phrase.map(function(o,i){return[rank(o,q),i,o]});
      list.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});
      list=list.map(function(x){return x[2]});
    }else if(terms.length>1){
      var found={},ranked=[];
      terms.forEach(function(term,ti){
        src.forEach(function(o,oi){
          if((!flt.lv||o.lv===flt.lv)&&hit(o,term)){
            var id=sid(o),rk=rank(o,term);
            if(!found[id]||ti<found[id].ti||(ti===found[id].ti&&rk<found[id].rk)){
              found[id]={ti:ti,rk:rk,oi:oi,o:o};
            }
          }
        });
      });
      ranked=Object.keys(found).map(function(k){return found[k]});
      ranked.sort(function(a,b){return a.ti-b.ti||a.rk-b.rk||a.oi-b.oi});
      list=ranked.map(function(x){return x.o});
    }else{
      list=phrase;
      if(q){var rk=list.map(function(o,i){return[rank(o,q),i,o]});rk.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});list=rk.map(function(x){return x[2]})}
    }
    win={a:0,b:0};geo.rowH=0;var gg=$('.hzc-grid',view);gg.innerHTML='';gg.style.paddingTop=gg.style.paddingBottom='';$('.hzc-scroll',view).scrollTop=0;renderWin(true,true);
    $('.hzc-empty',view).hidden=list.length>0;stat();dictFill(terms.length===1?terms[0]:'');
    var rs=$('.hzc-res',view);rs.hidden=!q;if(q)$('.hzc-rt',rs).textContent='«'+flt.q.trim()+'» · '+list.length+' '+T.res+(terms.length>1?' · '+terms.length+' хайлтын үг':'');
  }
  /* HSK-ээс гадуурх үг: CC-CEDICT (хуучин хайлтад байсан). Зөвхөн хайлт хийх үед ачаална. */
  var CDS_={},CDALL_=null,dictTok=0,CDMN=null,CDMNP=null;
  function cdMn(){return CDMNP||(CDMNP=fetch('data/cedict-mn.json').then(function(r){return r.ok?r.json():null}).then(function(o){CDMN=o}).catch(function(){}))}
  function cdShard2(n){var k=(n<10?'0':'')+n;return CDS_[k]||(CDS_[k]=fetch('data/cd/'+k+'.json').then(function(r){return r.ok?r.json():{}}).catch(function(){return {}}))}
  function cdAll2(){return CDALL_||(CDALL_=Promise.all(Array.from({length:64},function(_,k){return cdShard2(k)})).then(function(a){var m={};a.forEach(function(o){Object.assign(m,o)});return m}))}
  function dictFill(q){
    var box=$('.hzc-dict',view);if(!box)return;var tok=++dictTok;box.innerHTML='';if(!q)return;
    var cjk=/[一-鿿]/.test(q),lq=q.toLowerCase(),qp=pyn(q);
    function row(r){var e=r[1],mn=L==='mn'&&CDMN&&CDMN[r[0]];return '<div class="hzc-dr"><b lang="zh">'+esc(r[0])+'</b><span><i>'+esc(e[0])+'</i><br>'+(mn?'<span class="hzc-dm">'+esc(mn)+'</span><br>':'')+'<small>'+esc(String(e[1]).slice(0,140))+'</small></span><button type="button" data-hzsp="'+esc(r[0])+'" aria-label="Audio">🔊</button></div>'}
    function done(L){cdMn().then(function(){fin(L)})}
    function fin(L){if(tok!==dictTok)return;box.innerHTML=L.length?'<div class="hzc-dh">📚 '+esc(T.dict)+' · '+L.length+'</div>'+L.map(row).join(''):''}
    var byLen=function(a,b){return a[0].length-b[0].length||(a[0]<b[0]?-1:1)};
    if(cjk){cdShard2(Array.from(q)[0].codePointAt(0)%64).then(function(sh){done(Object.keys(sh).filter(function(w){return w.indexOf(q)===0&&!D.wmap[w]}).map(function(w){return [w,sh[w]]}).sort(byLen).slice(0,30))});return}
    if(!/[a-z]/.test(lq)||lq.length<2)return;
    setTimeout(function(){
      if(tok!==dictTok)return;box.innerHTML='<div class="hzc-dh">📚 '+esc(T.dict)+' …</div>';
      cdAll2().then(function(m){
        if(tok!==dictTok)return;var L=[];
        for(var w in m){var e=m[w],h=false;for(var k=0;k<e.length;k+=2){if((qp&&pyn(e[k])===qp)||(lq.length>=3&&String(e[k+1]).toLowerCase().indexOf(lq)>-1)||(qp.length>=2&&pyn(e[k]).indexOf(qp)===0&&w.length<=3)){h=true;break}}
          if(h&&!D.wmap[w])L.push([w,e])}
        done(L.sort(byLen).slice(0,40));
      });
    },350);
  }
  function setMode(m){mode=m;Array.prototype.forEach.call(view.querySelectorAll('[data-hzm]'),function(x){x.classList.toggle('on',x.dataset.hzm===m)});$('.hzc-q',view).placeholder=m==='w'?T.phW:T.ph}
  function pickMode(q){
    var lq=q.toLowerCase(),zh=q.replace(/[^一-鿿]/g,''),m=(zh&&Array.from(zh).length===1&&Array.from(q).length===1)?'c':'w';
    if(m==='w'&&!D.words.some(function(o){return hit(o,lq)})&&D.arr.some(function(o){return hit(o,lq)}))m='c';
    setMode(m);
  }
  /* Виртуал цонх: зөвхөн харагдаж буй мөрүүд (+ нөөц) DOM дотор байна. 7000+ карт байсан ч хөнгөн. */
  function measure(){
    var g=$('.hzc-grid',view),c=g.querySelector('.hzcard');if(!c)return false;
    var cs=getComputedStyle(g);geo.cols=Math.max(1,cs.gridTemplateColumns.split(' ').length);
    geo.rowH=c.offsetHeight+(parseFloat(cs.rowGap)||0);return geo.rowH>20;
  }
  function renderWin(force,fresh){
    var sc=$('.hzc-scroll',view),g=$('.hzc-grid',view),n=list.length;
    if(!n){g.innerHTML='';g.style.paddingTop=g.style.paddingBottom='';win={a:0,b:0};return}
    if(!geo.rowH){
      var e=Math.min(n,36),h0='';for(var i=0;i<e;i++)h0+=card(list[i],i,fresh?i:null);
      g.style.paddingTop=g.style.paddingBottom='';g.innerHTML=h0;win={a:0,b:e};
      if(!measure())return;
    }
    var rows=Math.ceil(n/geo.cols),top=sc.getBoundingClientRect().top-g.getBoundingClientRect().top;
    var r0=Math.max(0,Math.floor(top/geo.rowH)-3),r1=Math.min(rows-1,Math.floor((top+sc.clientHeight)/geo.rowH)+3);
    var a=r0*geo.cols,b=Math.min(n,(r1+1)*geo.cols);
    if(!force&&a===win.a&&b===win.b)return;
    var h='';for(var k=a;k<b;k++)h+=card(list[k],k,fresh?k-a:null);
    g.style.paddingTop=r0*geo.rowH+'px';g.style.paddingBottom=Math.max(0,rows-1-r1)*geo.rowH+'px';
    g.innerHTML=h;win={a:a,b:b};
  }
  function ensure(k){
    if(k>=win.a&&k<win.b)return;
    var sc=$('.hzc-scroll',view),g=$('.hzc-grid',view),gt=g.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop;
    sc.scrollTop=Math.max(0,gt+Math.floor(k/geo.cols)*geo.rowH-sc.clientHeight/3);renderWin(true);
  }
  function stat(){var src=mode==='w'?D.words:D.arr,n=src.filter(function(o){return seen[sid(o)]}).length;$('.hzc-stat',view).textContent=n+' / '+src.length+' '+T.seen}
  /* ---- үндсэн дэлгэц ---- */
  function build(){
    view=document.createElement('div');view.id='hzcView';view.className='hzc-view';view.hidden=true;
    view.innerHTML='<div class="hzc-top"><b class="hzc-ttl">'+esc(T.title)+'</b><span class="hzc-stat"></span><button type="button" class="hzc-x hzc-mn" data-hzmenu aria-label="'+esc(T.menu)+'">☰</button><button type="button" class="hzc-x" data-hzx aria-label="'+esc(T.close)+'">×</button></div>'+
      '<div class="hzc-tools"><div class="hzc-mode"><button type="button" class="on" data-hzm="c">'+esc(T.modeC)+'</button><button type="button" data-hzm="w">'+esc(T.modeW)+'</button></div><div class="hzc-chips"><button type="button" class="on" data-hzl="0">'+esc(T.all)+'</button>'+[1,2,3,4,5,6].map(function(n){return '<button type="button" data-hzl="'+n+'" class="lv'+n+'">'+n+'</button>'}).join('')+'</div>'+
      '<input type="search" class="hzc-q" placeholder="'+esc(T.ph)+'" autocomplete="off" aria-label="'+esc(T.ph)+'"></div>'+
      '<div class="hzc-res" hidden><span class="hzc-rt"></span><button type="button" data-hzr>'+esc(T.clr)+' ×</button></div>'+
      '<div class="hzc-scroll"><div class="hzc-grid"></div><div class="hzc-empty" hidden>'+esc(T.none)+'</div><div class="hzc-dict"></div><div class="hzc-sent"></div></div><button type="button" class="hzc-up" data-hzup hidden aria-label="'+esc(T.top)+'">↑</button>';
    document.body.appendChild(view);
    view.addEventListener('click',function(e){
      var b;
      if(e.target.closest('[data-hzx]')){close();return}
      if(e.target.closest('[data-hzmenu]')){close();var mb=$('#menuBtn');if(mb)setTimeout(function(){mb.click()},reduce?0:230);return}
      if(e.target.closest('[data-hzup]')){$('.hzc-scroll',view).scrollTo({top:0,behavior:reduce?'auto':'smooth'});return}
      if((b=e.target.closest('.hzc-dict [data-hzsp]'))){speak(b.dataset.hzsp);return}
      if(e.target.closest('[data-hzr]')){flt.q='';$('.hzc-q',view).value='';apply();return}
      if((b=e.target.closest('[data-hzm]'))){setMode(b.dataset.hzm);$('.hzc-scroll',view).scrollTop=0;apply();return}
      if((b=e.target.closest('[data-hzl]'))){flt.lv=+b.dataset.hzl;Array.prototype.forEach.call(view.querySelectorAll('[data-hzl]'),function(x){x.classList.toggle('on',x===b)});apply();return}
      if((b=e.target.closest('[data-hzi]'))){openCard(+b.dataset.hzi,b);return}
    });
    var t=0;$('.hzc-q',view).addEventListener('input',function(e){clearTimeout(t);var v=e.target.value;t=setTimeout(function(){flt.q=v;apply()},160)});
    var sc=$('.hzc-scroll',view);
    var raf=0;sc.addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(function(){raf=0;renderWin(false)});var u=$('.hzc-up',view);if(u)u.hidden=sc.scrollTop<700},{passive:true});
    window.addEventListener('resize',function(){if(view.hidden)return;geo.rowH=0;renderWin(true)});
    document.addEventListener('keydown',function(e){
      if(view.hidden)return;
      if(e.key==='Escape'){e.stopPropagation();if($('#hzcDet')){if(stk.length)backNav();else closeDet()}else close()}
      else if($('#hzcDet')&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.stopPropagation();step(e.key==='ArrowRight'?1:-1)}
    },true);
  }
  function open(o){
    var pend=(o&&typeof o.q==='string')?o.q.trim():'';
    var m=$('#menuSheet');if(m&&!m.hidden){var c=m.querySelector('.mback');if(c)c.click()}
    getSeen();
    if(!view)build();
    flt.lv=0;flt.q=pend;$('.hzc-q',view).value=pend;
    Array.prototype.forEach.call(view.querySelectorAll('[data-hzl]'),function(x){x.classList.toggle('on',x.dataset.hzl==='0')});
    clearTimeout(view.__t);view.classList.remove('out');if(view.hidden)prevOv=document.body.style.overflow;view.hidden=false;document.body.style.overflow='hidden';
    if(!reduce){view.classList.remove('in');void view.offsetWidth;view.classList.add('in')}
    $('.hzc-grid',view).innerHTML='<div class="hint" style="grid-column:1/-1;padding:20px;text-align:center">'+esc(T.load)+'</div>';
    load().then(function(){
      if(view.hidden)return;
      if(pend)pickMode(pend);
      apply();
      if(pend&&list[0]&&(mode==='c'?list[0].c:list[0].w)===pend){var el=view.querySelector('[data-hzi="0"]');setTimeout(function(){if(!view.hidden&&el)openCard(0,el)},reduce?0:420)}
    });
  }
  /* Зурж хайх цонх гэх мэт бусад газарт: нэг мөр жижиг карт (ханз, үг), дарахад бүтэн цуглуулга нээгдэнэ */
  function peek(q,max){
    q=String(q||'').trim();if(!q)return Promise.resolve('');
    return load().then(function(){
      getSeen();
      var out=[],ks={};function add(o){var k=sid(o);if(!ks[k]){ks[k]=1;out.push(o)}}
      var ex=D.wmap[q];if(ex&&Array.from(q).length>1)add(ex);
      Array.from(q).forEach(function(c){if(D.map[c])add(D.map[c])});
      D.words.filter(function(w){return w.w!==q&&w.w.indexOf(q)>=0}).sort(function(a,b){return a.w.indexOf(q)-b.w.indexOf(q)||a.n-b.n||a.lv-b.lv}).forEach(add);
      if(!out.length)return '';
      var tot=out.length,sh=out.slice(0,max||9);
      return '<div class="hzq-h"><b>🃏 '+esc(T.peek)+' · '+tot+'</b><button type="button" class="hzq-all" data-hzq="'+esc(q)+'">'+esc(T.all)+' ›</button></div><div class="hzq-grid">'+
        sh.map(function(o){var t=o.k==='w'?o.w:o.c;return card(o,0).replace(/ data-hzi="[^"]*"/,' data-hzq="'+esc(t)+'"').replace(/ style="[^"]*"/,'')}).join('')+'</div>';
    });
  }
  function meta(chars){
    return load().then(function(){var m={};chars.forEach(function(c){var o=D.map[c];if(o)m[c]={p:o.p,m:((L==='mn'&&o.mn?o.mn:o.en)||'').split(/[,;]/)[0].trim(),lv:o.lv}});return m});
  }
  function search(q){q=String(q||'').trim();if(q)open({q:q})}
  function close(){
    closeDet(true);if(!view)return;document.body.style.overflow=prevOv;
    if(reduce){view.hidden=true;return}
    view.classList.add('out');view.__t=setTimeout(function(){view.hidden=true;view.classList.remove('out','in')},220);
  }
  /* ---- дэлгэрэнгүй: нисэх + эргэх анимаци ---- */
  function wordRow(w){return '<div class="hzd-w'+(D.wmap[w.w]?' lk':'')+'"'+(D.wmap[w.w]?' data-hzw="'+esc(w.w)+'"':'')+'><b lang="zh">'+esc(w.w)+'</b><span class="p">'+esc(w.p)+'</span><span class="m">'+esc(w.m)+'</span><i class="badge">'+T.lvl+' '+w.lv+'</i></div>'}
  function backW(o){
    var cs=Array.from(o.w).filter(function(c){return D.map[c]}).map(function(c){var x=D.map[c];return '<button type="button" class="hzd-ch" data-hzp="'+esc(c)+'"><b lang="zh">'+esc(c)+'</b><span>'+esc(x.p)+'</span><small>'+esc((L==='mn'&&x.mn?x.mn:x.en).split(/[,;]/)[0])+'</small></button>'}).join('');
    return '<div class="hzd-head"><div class="hzd-wd" lang="zh" style="font-size:'+(o.n<3?4.2:o.n<4?3.2:2.4)+'rem">'+esc(o.w)+'</div><div class="hzd-info"><div class="hzd-py">'+esc(o.p)+'</div>'+
      '<button type="button" class="hzd-sp" data-hzsp="'+esc(o.w)+'" aria-label="Audio">🔊</button><span class="badge r-'+RICH[o.lv]+'">'+T.lvl+' '+o.lv+'</span></div></div>'+
      (o.m&&L==='mn'?'<div class="hzd-m">'+esc(o.m)+'</div>':'')+(o.en?'<div class="hzd-en">'+esc(o.en)+'</div>':'')+
      (cs&&o.n>1?'<h4>'+esc(T.charsH)+'</h4><div class="hzd-chs">'+cs+'</div>':'')+'<div class="hzd-ex"></div>';
  }
  function back(o){
    if(o.k==='w')return backW(o);
    var m=L==='mn'?o.mn:'';var en=o.en;
    var parts=(o.parts||[]).map(function(p){return D.map[p]?'<button type="button" class="hzd-part" data-hzp="'+esc(p)+'" lang="zh">'+esc(p)+'</button>':'<span class="hzd-part" lang="zh">'+esc(p)+'</span>'}).join('');
    return '<div class="hzd-head"><div class="hzd-wr" id="hzdWr" data-c="'+esc(o.c)+'"></div><div class="hzd-info"><div class="hzd-py">'+esc(o.p)+'</div>'+
      '<button type="button" class="hzd-sp" data-hzsp="'+esc(o.c)+'" aria-label="Audio">🔊</button><span class="badge r-'+RICH[o.lv]+'">'+T.lvl+' '+o.lv+'</span></div></div>'+
      (m?'<div class="hzd-m">'+esc(m)+'</div>':'')+(en?'<div class="hzd-en">'+esc(en)+'</div>':'')+
      (parts?'<h4>'+esc(T.partsH)+'</h4><div class="hzd-parts">'+parts+'</div>':'')+
      '<h4>'+esc(T.wordsH)+' ('+o.n+')</h4><div class="hzd-ws">'+o.w.slice(0,12).map(wordRow).join('')+'</div><div class="hzd-ex"></div>';
  }
  function speak(t){try{var u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
  function animWr(el,c){
    function go(){
      var w;try{w=window.HanziWriter.create(el,c,{width:150,height:150,padding:6,showOutline:true,strokeColor:'#fff',outlineColor:'rgba(255,255,255,.22)',radicalColor:'#ffd34d',strokeAnimationSpeed:1.2,delayBetweenStrokes:170,onLoadCharDataError:function(){el.innerHTML='<b class="hzd-fallback" lang="zh">'+esc(c)+'</b>'}})}catch(x){el.innerHTML='<b class="hzd-fallback" lang="zh">'+esc(c)+'</b>';return}
      var run=function(){if(!document.body.contains(el))return;w.animateCharacter({onComplete:function(){setTimeout(run,1400)}})};run();
    }
    if(window.HanziWriter){go();return}
    var s=document.createElement('script');s.src='js/vendor/hanzi-writer.min.js';s.onload=go;s.onerror=function(){el.innerHTML='<b class="hzd-fallback" lang="zh">'+esc(c)+'</b>'};document.head.appendChild(s);
  }
  function sparks(host,col){
    if(reduce)return;
    for(var i=0;i<18;i++){
      var s=document.createElement('i');s.className='hzd-spk';s.style.background=col;host.appendChild(s);
      var a=Math.random()*Math.PI*2,d=90+Math.random()*120;
      s.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+Math.cos(a)*d+'px,'+Math.sin(a)*d+'px) scale(.2)',opacity:0}],{duration:650+Math.random()*350,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'}).onfinish=(function(n){return function(){n.remove()}})(s);
    }
  }
  var RCOL={common:'#6fd3ff',rare:'#ffb44d',epic:'#c27bff',legend:'#ffd84d',champ:'#7ff5ff'};
  var nav={};
  function backNav(){if(nav.back)nav.back()}
  function closeDet(now){
    var d=$('#hzcDet');if(!d)return;stk=[];nav={};
    var bd=d, fin=function(){bd.remove()};
    if(now||reduce){fin();return}
    d.classList.add('out');setTimeout(fin,220);
  }
  function validExample(key,row){
    return Array.isArray(row)&&!!row[0]&&!!row[1]&&String(row[0]).indexOf(key)>=0&&String(row[1]).trim().length>0;
  }
  function wordExamples(word,ex){
    var direct=ex[word],out=[];
    if(validExample(word,direct))out.push(direct);
    if(Array.from(word).length<2)return out;
    Object.keys(ex||{}).some(function(key){
      var row=ex[key];
      if(key===word||!validExample(key,row)||String(row[0]).indexOf(word)<0||out.some(function(x){return x[0]===row[0]}))return false;
      out.push(row);return out.length>=3;
    });
    return out.slice(0,3);
  }
  /* Ханз картын жишээг зөвхөн эхний 1–2 үгээр хязгаарлахгүй.
     Тухайн ханзыг агуулсан, өөрийн толгой үг нь өгүүлбэртээ бодитоор орсон
     хятад+монгол хос жишээг бүх сангаас хайж, давхардалгүй сонгоно. */
  function characterExamples(o,ex){
    var out=[],used={};
    function add(key,row){
      if(!key||String(key).indexOf(o.c)<0||!validExample(key,row)||used[row[0]])return;
      used[row[0]]=1;out.push(row);
    }
    add(o.c,ex[o.c]);
    (o.w||[]).forEach(function(item){
      if(out.length>=2)return;
      add(item.w,ex[item.w]);
    });
    if(out.length<2)Object.keys(ex||{}).some(function(key){
      if(out.length>=2)return true;
      if(String(key).indexOf(o.c)<0)return false;
      add(key,ex[key]);return out.length>=2;
    });
    return out.slice(0,2);
  }
  function fillBack(o){
    var b=$('.hzd-back .hzd-in'),n=$('#hzcDet');if(!b)return;
    b.innerHTML=back(o);
    if(o.k!=='w')animWr($('#hzdWr'),o.c);
    loadEx().then(function(ex){
      var out='',rows=o.k==='w'?wordExamples(o.w,ex):characterExamples(o,ex);
      rows.forEach(function(e){
        out+='<div class="hzd-s"><span lang="zh">'+esc(e[0])+'</span><br><span class="m">'+esc(e[1])+'</span></div>';
      });
      var box=$('.hzd-ex',n);
      if(box)box.innerHTML='<h4>'+esc(T.exH)+'</h4>'+(out||'<p class="hzd-noex">'+esc(T.noEx)+'</p>');
    });
  }
  function openCard(i,src,dir){
    var o=list[i];if(!o)return;cur=i;stk=[];curObj=o;putSeen(o);try{if(navigator.vibrate&&!dir)navigator.vibrate(10)}catch(x){}
    if(src){src.classList.add('seen');var u=$('u',src);if(u)u.textContent='✓'}stat();
    closeDet(true);
    var det=document.createElement('div');det.id='hzcDet';det.className='hzd';
    det.innerHTML='<div class="hzd-bg" data-hzdx></div><div class="hzd-card r-'+RICH[o.lv]+'"><div class="hzd-flip"><div class="hzd-face hzd-front">'+(src?src.outerHTML:card(o,i))+'<span class="hzd-shine"></span></div>'+
      '<div class="hzd-face hzd-back"><div class="hzd-in"></div></div></div></div>'+
      '<button type="button" class="hzd-nav prev" data-hzn="-1" aria-label="prev">‹</button><button type="button" class="hzd-nav next" data-hzn="1" aria-label="next">›</button>'+
      '<button type="button" class="hzd-bk" data-hzb hidden aria-label="'+esc(T.back)+'">‹ <span class="n"></span></button><button type="button" class="hzd-close" data-hzdx aria-label="'+esc(T.close)+'">×</button>';
    view.appendChild(det);
    var cardEl=$('.hzd-card',det),flip=$('.hzd-flip',det),shine=$('.hzd-shine',det);
    var inner=$('.hzd-front .hzcard',det);if(inner){inner.removeAttribute('data-hzi');inner.tabIndex=-1}
    det.addEventListener('click',function(e){
      var b;
      if(e.target.closest('[data-hzdx]')){closeDet();return}
      if((b=e.target.closest('[data-hzn]'))){step(+b.dataset.hzn);return}
      if((b=e.target.closest('[data-hzsp]'))){speak(b.dataset.hzsp);return}
      if(e.target.closest('[data-hzb]')){backNav();return}
      if((b=e.target.closest('[data-hzp]'))){var t=D.map[b.dataset.hzp];if(t)go(t);return}
      if((b=e.target.closest('[data-hzw]'))){var tw=D.wmap[b.dataset.hzw];if(tw)go(tw);return}
      if(e.target.closest('.hzd-front')&&!flipped)reveal();
    });
    var flipped=false;
    function updNav(){var bk=$('.hzd-bk',det);bk.hidden=!stk.length;$('.n',bk).textContent=stk.length||'';cardEl.dataset.depth=Math.min(stk.length,3)}
    function turn(sg,t){
      if(reduce){fillBack(t);return}
      var P='perspective(1100px) rotateY(';
      var a=cardEl.animate([{transform:P+'0deg)',opacity:1},{transform:P+(-sg*80)+'deg)',opacity:.35}],{duration:150,easing:'ease-in'});
      a.onfinish=function(){fillBack(t);cardEl.animate([{transform:P+(sg*80)+'deg)',opacity:.35},{transform:P+'0deg)',opacity:1}],{duration:240,easing:'cubic-bezier(.2,.9,.3,1)'})};
    }
    function go(t){if(t===curObj)return;stk.push(curObj);curObj=t;putSeen(t);stat();updNav();turn(1,t)}
    nav.go=go;nav.back=function(){if(!stk.length)return;var t=stk.pop();curObj=t;updNav();turn(-1,t)};
    function showBack(t,quick){fillBack(t);if(quick){flip.style.transform='rotateY(180deg)';flipped=true}}
    function reveal(){
      if(flipped)return;flipped=true;fillBack(o);
      if(reduce){flip.style.transform='rotateY(180deg)';return}
      flip.animate([{transform:'rotateY(0)'},{transform:'rotateY(180deg)'}],{duration:520,easing:'cubic-bezier(.3,.8,.3,1)',fill:'forwards'});
    }
    det.__reveal=reveal;
    if(reduce){reveal();return}
    var tx=0,ty=0;
    det.addEventListener('touchstart',function(e){var t=e.touches[0];tx=t.clientX;ty=t.clientY},{passive:true});
    det.addEventListener('touchend',function(e){var t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1)},{passive:true});
    if(dir){
      cardEl.animate([{transform:'translateX('+dir*70+'px) scale(.9) rotate('+dir*3+'deg)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:'cubic-bezier(.2,.9,.3,1)'});
      setTimeout(reveal,260);return;
    }
    var r=src?src.getBoundingClientRect():null,f=cardEl.getBoundingClientRect();
    if(r&&f.width){
      var dx=r.left+r.width/2-(f.left+f.width/2),dy=r.top+r.height/2-(f.top+f.height/2),sx=r.width/f.width,sy=r.height/f.height;
      var a=cardEl.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+') rotate(-4deg)'},{transform:'translate('+dx*.1+'px,'+dy*.1+'px) scale(1.07) rotate(2deg)',offset:.7},{transform:'translate(0,0) scale(1) rotate(0)'}],{duration:520,easing:'cubic-bezier(.25,.8,.3,1)'});
      $('.hzd-bg',det).animate([{opacity:0},{opacity:1}],{duration:320,fill:'both'});
      a.onfinish=function(){
        sparks(cardEl,RCOL[RICH[o.lv]]);
        shine.animate([{transform:'translateX(-120%) skewX(-20deg)'},{transform:'translateX(220%) skewX(-20deg)'}],{duration:700,easing:'ease-out'});
        setTimeout(reveal,650);
      };
    }else setTimeout(reveal,300);
  }
  function step(d){
    var k=cur+d;if(k<0||k>=list.length)return;
    ensure(k);
    var el=view.querySelector('[data-hzi="'+k+'"]');
    if(el){try{el.scrollIntoView({block:'nearest'})}catch(x){}}
    openCard(k,el,d);
  }
  /* ---- цэсний товч ---- */
  function addMenu(){
    var grid=$('#menuSheet .mgrid');if(!grid||$('#menuHzc'))return;
    var b=document.createElement('button');b.type='button';b.id='menuHzc';b.className='tab mi menu-hzc';
    b.innerHTML='<svg viewBox="0 0 24 24"><rect x="5" y="3" width="11" height="16" rx="2"/><path d="M8 21h10a2 2 0 0 0 2-2V8"/></svg><span class="mit"><b>🃏 '+esc(T.menu)+'</b><small>'+esc(T.menuD)+'</small></span>';
    b.addEventListener('click',function(){open()});
    if(HIDE_OLD_BANK){var old=$('#menuSheet .tab[data-t="hsk"]');if(old)old.hidden=true}
    var ex=$('#menuExtra');if(ex)grid.insertBefore(b,ex);else grid.appendChild(b);
  }
  addMenu();
  /* Хайлтын талбар ба сүүлд хайсан товчнууд: хуучин HSK таб биш, карт цуглуулга руу */
  var gf=$('#gsForm');
  if(gf)gf.addEventListener('submit',function(e){var gi=$('#gsQ'),v=gi?gi.value.trim():'';if(!v)return;e.preventDefault();e.stopImmediatePropagation();try{gi.blur()}catch(x){}search(v)},true);
  document.addEventListener('click',function(e){var b=e.target.closest('[data-gsq]');if(!b)return;e.preventDefault();e.stopPropagation();var gi=$('#gsQ');if(gi)gi.value=b.dataset.gsq;search(b.dataset.gsq)},true);
  /* Ном уншиж байхдаа (PDF / зурагт ном) хайх: Enter эсвэл үр дүнгийн мөр дарахад цуглуулга номын ДЭЭР нээгдэнэ, ном хаагдахгүй */
  document.addEventListener('keydown',function(e){
    if(e.key!=='Enter'||!e.target.classList||!e.target.classList.contains('rdq'))return;
    var v=e.target.value.trim();if(!v)return;e.preventDefault();e.stopPropagation();try{e.target.blur()}catch(x){}search(v);
  },true);
  document.addEventListener('click',function(e){
    var r=e.target.closest&&e.target.closest('.rdrow');if(!r||e.target.closest('[data-rdsp]'))return;
    var h=r.querySelector('.h');if(h){e.preventDefault();e.stopPropagation();search(h.textContent.trim())}
  },true);
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-hzq]');if(!b)return;e.preventDefault();e.stopPropagation();search(b.dataset.hzq)},true);
  window.HanziCollection={open:open,search:search,peek:peek,meta:meta};
})();
