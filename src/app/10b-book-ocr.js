  /* ---------- Номын OCR давхарга: хуудас дээрх иероглифыг дарахад пиньинь + утга, номын текстээр хайх ---------- */
  var OCRC={};
  var OC_CJK=/[㐀-鿿]/;
  function ocrLoad(url){return OCRC[url]||(OCRC[url]=bkGet(url).catch(function(){return null}))}
  function ocrW(c){return /[　-鿿＀-￯]/.test(c)?1:.55}
  function ocrHide(o){var p=o.querySelector('.ocpop');if(p)p.hidden=true;o.querySelectorAll('.ochl').forEach(function(n){n.remove()})}
  function ocrCard(h){
    return Promise.all([hzLoad(),cdLoad(h)]).then(function(r){
      var hz=r[0]||{},sh=r[1]||{},chars=Array.from(h),hit=hskLookup(h),e=sh[h],py='',en='';
      if(hit)py=hP(h,hit.p);else if(e)py=e[0];else py=chars.map(function(x){return hz[x]?hz[x][0]:''}).join(' ');
      var mn=hM(h)||(chars.length===1&&HZMN&&HZMN[h])||'';
      if(!mn)en=e?(e[1]+(e[3]?' · '+e[2]+': '+e[3]:'')).slice(0,110):(chars.length===1&&hz[h]?hz[h][1]:'');
      var canAdd=hit&&hM(h)&&!haveSet()[h];
      return '<div class="between"><span class="h big" lang="zh">'+esc(h)+'</span><button class="btn small ghost" type="button" data-ocx="1" aria-label="close">×</button></div>'+
        '<div class="p">'+esc(py)+'</div>'+(mn?'<div class="m">'+esc(mn)+'</div>':(en?'<div class="m"><span class="badge en">EN</span> '+esc(en)+'</div>':''))+
        '<div class="row"><button class="btn ghost small" type="button" data-ocsp="'+esc(h)+'">🔊</button> <button class="btn ghost small" type="button" data-ocline="1">'+esc(T('ocLine'))+'</button>'+
        (canAdd?' <button class="btn small" type="button" data-ocadd="'+esc(h)+'">+ '+esc(T('mAddOne'))+'</button>':'')+'</div><div class="ocline" hidden></div>';
    });
  }
  /* мөрийг үгээр нь хувааж (хамгийн урт таарсан), үг бүрийн дээр пиньинь тавина */
  function ocrSeg(text){
    var ch=Array.from(text),need={};
    ch.forEach(function(c){if(OC_CJK.test(c))need[c.codePointAt(0)%64]=1});
    return Promise.all([hzLoad()].concat(Object.keys(need).map(function(k){return cdShard(+k)}))).then(function(r){
      var hz=r[0]||{},sh={},out=[],i=0;r.slice(1).forEach(function(m){Object.assign(sh,m)});
      while(i<ch.length){
        var c=ch[i];
        if(!OC_CJK.test(c)){out.push([c,'']);i++;continue}
        var hit=null;
        for(var n=Math.min(6,ch.length-i);n>=2;n--){var w=ch.slice(i,i+n).join(''),hs=hskLookup(w);
          if(hs){hit=[w,hP(w,hs.p)];break}if(sh[w]){hit=[w,sh[w][0]];break}}
        if(!hit){var z=hz[c];hit=[c,z?z[0]:'']}
        out.push(hit);i+=Array.from(hit[0]).length;
      }
      return out;
    });
  }
  function ocrShow(o,box,hit,ch,idx){
    ocrHide(o);
    if(!OC_CJK.test(ch[idx]||''))return;
    var starts=[];for(var s=Math.max(0,idx-3);s<=idx;s++)if(OC_CJK.test(ch[s]))starts.push(s);
    Promise.all(starts.map(function(s){return cdLoad(ch[s])})).then(function(shs){
      var best=null;
      starts.forEach(function(s,si){var sh=shs[si]||{};
        for(var n=Math.min(6,ch.length-s);n>=1;n--){
          if(s+n-1<idx)break;
          var w=ch.slice(s,s+n).join('');
          if(n>1&&!/^[㐀-鿿]+$/.test(w))continue;
          if(n===1||hskLookup(w)||sh[w]){if(!best||n>best.n||(n===best.n&&s<best.s))best={s:s,n:n,w:w};break}
        }});
      if(!best)best={s:idx,n:1,w:ch[idx]};
      var tot=0,cum=[];ch.forEach(function(c){cum.push(tot);tot+=ocrW(c)});cum.push(tot);
      var hl=document.createElement('i');hl.className='ochl';
      hl.style.cssText='left:'+((hit[0]+hit[2]*cum[best.s]/tot)/10)+'%;top:'+(hit[1]/10)+'%;width:'+(hit[2]*(cum[best.s+best.n]-cum[best.s])/tot/10)+'%;height:'+(hit[3]/10)+'%';
      box.appendChild(hl);
      var pop=o.querySelector('.ocpop');
      if(!pop){pop=document.createElement('div');pop.className='ocpop';o.appendChild(pop)}
      pop.hidden=false;pop.dataset.line=hit[4];pop.innerHTML='<div class="hint">…</div>';
      ocrCard(best.w).then(function(html){if(pop.hidden)return;pop.innerHTML=html;pop.dataset.line=hit[4]});
    });
  }
  function ocrTap(e,o,data){
    var box=e.target.closest&&e.target.closest('.pgbox');if(!box)return;
    var r=box.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*1000,py=(e.clientY-r.top)/r.height*1000,L=data.pages[+box.id.slice(2)+(o.__off||0)]||[],hit=null;
    for(var k=0;k<L.length;k++){var l=L[k];if(px>=l[0]-6&&px<=l[0]+l[2]+6&&py>=l[1]-8&&py<=l[1]+l[3]+8){hit=l;break}}
    if(!hit){ocrHide(o);return}
    var ch=Array.from(hit[4]),tot=0,f=Math.max(0,Math.min(.999,(px-hit[0])/Math.max(1,hit[2])));
    ch.forEach(function(c){tot+=ocrW(c)});
    var acc=0,idx=0;for(var i=0;i<ch.length;i++){acc+=ocrW(ch[i]);if(acc/tot>f){idx=i;break}idx=i}
    ocrShow(o,box,hit,ch,idx);
  }
  function ocrAttach(o,url,off){
    o.__off=off||0;
    ocrLoad(url).then(function(data){
      if(!data||!data.pages||!document.body.contains(o))return;
      o.__ocr=data;o.classList.add('hasocr');
      var sc=o.querySelector('#pgScroll');if(sc)sc.addEventListener('click',function(e){ocrTap(e,o,data)});
      toast(T('ocTap'),'think');
    });
    o.addEventListener('click',function(e){
      var b;
      if(e.target.closest('[data-ocx]')){ocrHide(o);return}
      if((b=e.target.closest('[data-ocsp]'))){try{speak(b.dataset.ocsp)}catch(x){}return}
      if((b=e.target.closest('[data-ocadd]'))){if(mediaAdd(b.dataset.ocadd)){syncSummary(TODAY);toast(T('tAdded'),'cheer');renderAll();b.disabled=true}return}
      if(e.target.closest('[data-ocline]')){
        var pop=o.querySelector('.ocpop'),box=pop&&pop.querySelector('.ocline');if(!box)return;
        if(!box.hidden){box.hidden=true;return}
        box.hidden=false;box.innerHTML='…';
        ocrSeg(pop.dataset.line||'').then(function(seg){box.innerHTML=seg.map(function(s){return s[1]?'<ruby lang="zh">'+esc(s[0])+'<rt>'+esc(s[1])+'</rt></ruby>':esc(s[0])}).join('')});
        return;
      }
      if((b=e.target.closest('[data-ocgo]'))){
        var sc=o.querySelector('#pgScroll'),el=document.getElementById('pg'+(b.dataset.ocgo-(o.__off||0))),go=document.getElementById('pgGo');
        if(sc&&el){sc.scrollTop=el.offsetTop-sc.offsetTop;if(go)go.value=b.dataset.ocgo-(o.__off||0);var sr=o.querySelector('.rdsrch');if(sr)sr.hidden=true}
      }
    });
  }
  /* номын текстээс хайх (иероглифээр): хуудас бүрийн таарсан мөр */
  function ocrSearchHtml(o,q){
    var d=o&&o.__ocr;if(!d||!OC_CJK.test(q))return '';
    var out=[],ps=Object.keys(d.pages).sort(function(a,b){return a-b});
    for(var i=0;i<ps.length&&out.length<30;i++){if(!document.getElementById('pg'+(ps[i]-(o.__off||0))))continue;d.pages[ps[i]].forEach(function(l){
      var k=l[4].indexOf(q);if(k<0||out.length>=30)return;
      var a=Math.max(0,k-8),sn=l[4].slice(a,k+q.length+14);
      out.push('<button type="button" class="rdrow ocgo" data-ocgo="'+ps[i]+'"><span class="badge">'+T('libGo')+' '+ps[i]+'</span><span lang="zh" class="ocsn">'+esc(sn.slice(0,k-a))+'<mark>'+esc(q)+'</mark>'+esc(sn.slice(k-a+q.length))+'</span></button>')})}
    return '<div class="hint" style="padding:8px 0 2px">📄 '+esc(T('ocBook'))+' ('+out.length+(out.length>=30?'+':'')+')</div>'+(out.join('')||'<div class="hint">—</div>');
  }
