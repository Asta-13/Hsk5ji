  /* ---------- HSK test mode (questions drawn from every word of a level) ---------- */
  var EX=null,exTimer=null,exSel={lv:5,n:20,mode:'word'};
  function exPool(lv){var o=[];(HR()[lv]||'').split(',').forEach(function(it){var a=it.split('|'),m=hM(a[0]);if(m)o.push({h:a[0],p:hP(a[0],a[1]),m:m})});return o}
  function exShow(id){['plMenu','plGame','exSetup','exRun','exDone'].forEach(function(k){$(k).hidden=k!==id})}
  function exReset(){clearInterval(exTimer);EX=null;['exSetup','exRun','exDone'].forEach(function(k){$(k).hidden=true})}
  function exTime(s){return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
  function exBuild(lv,fixed,n){
    var pool=exPool(lv),src=fixed||shuf(pool).slice(0,n),types=['zh2mn','mn2zh','listen'];
    return src.map(function(w){
      var opts=[w],g=0;
      while(opts.length<4&&g++<300){var r=pool[Math.floor(Math.random()*pool.length)];if(!opts.some(function(o){return o.h===r.h||mn(o.m)===mn(r.m)}))opts.push(r)}
      return {w:w,type:types[Math.floor(Math.random()*3)],opts:shuf(opts),pick:null};
    });
  }
  function mockBuild(lv,n){
    var X=(window.DATA&&DATA.EXD)||{},tts=!!window.speechSynthesis;
    var nR=Math.round(n/3),nL=tts?Math.round(n/3):0,used={},qs=[],pool=exPool(lv);
    function lvW(h){var it=hskLookup(h);return it?it.l:99}
    function wo(h){var it=hskLookup(h)||{};return {h:h,p:hP(h,it.p),m:hM(h)}}
    var keys=Object.keys(X).filter(function(h){return X[h]&&X[h][0]&&X[h][1]&&hM(h)&&lvW(h)<=lv});
    var cand=shuf(keys.filter(function(h){return lvW(h)===lv})).concat(shuf(keys.filter(function(h){return lvW(h)!==lv})));
    function take(k){var out=[];while(out.length<k&&cand.length){var h=cand.shift();if(used[h])continue;used[h]=1;out.push(h)}return out}
    function trOpts(h){
      var o=[{h:h,t:X[h][1]}],g=0;
      while(o.length<4&&g++<300){var r=keys[Math.floor(Math.random()*keys.length)];if(r!==h&&!o.some(function(x){return x.t===X[r][1]}))o.push({h:r,t:X[r][1]})}
      return o.length<4?null:shuf(o);
    }
    function wOpts(w,z){
      var o=[w],g=0;
      while(o.length<4&&g++<300){var r=pool[Math.floor(Math.random()*pool.length)];if(!o.some(function(x){return x.h===r.h||mn(x.m)===mn(r.m)})&&(!z||z.indexOf(r.h)<0))o.push(r)}
      return o.length<4?null:shuf(o);
    }
    take(nL).forEach(function(h){var o=trOpts(h);if(o)qs.push({w:wo(h),type:'sl',z:X[h][0],opts:o,pick:null,sec:'L'})});
    var nC=Math.ceil(nR/2),got=0;
    shuf(pool).forEach(function(w){
      if(got>=nC||used[w.h])return;
      var z=(X[w.h]&&X[w.h][0])||exSent(w.h);if(!z||z.indexOf(w.h)<0)return;
      var o=wOpts(w,z);if(!o)return;
      used[w.h]=1;got++;qs.push({w:w,type:'cloze',z:z.replace(w.h,'＿＿'),opts:o,pick:null,sec:'R'});
    });
    take(nR-got).forEach(function(h){var o=trOpts(h);if(o)qs.push({w:wo(h),type:'tr',z:X[h][0],opts:o,pick:null,sec:'R'})});
    var vt=['zh2mn','mn2zh'];
    shuf(pool.filter(function(w){return !used[w.h]})).some(function(w){
      if(qs.length>=n)return true;
      var o=wOpts(w);if(o){used[w.h]=1;qs.push({w:w,type:vt[Math.floor(Math.random()*2)],opts:o,pick:null,sec:'V'})}
      return false;
    });
    return qs;
  }
  function exSecHtml(){
    if(!EX||!EX.mock||!EX.secs)return '';
    var nm={L:'exSecL',R:'exSecR',V:'exSecV'};
    return '<div class="hint" style="text-align:center">'+['L','R','V'].filter(function(k){return EX.secs[k]}).map(function(k){return esc(T(nm[k]))+': '+EX.secs[k][0]+'/'+EX.secs[k][1]}).join(' · ')+'</div>';
  }
  function exOpen(){
    exSel.lv=exSel.lv||(S.profile&&S.profile.level)||5;
    exShow('exSetup');exSetup();
  }
  function exSetup(){
    var mk=exSel.mode==='mock',ns=mk?[15,30,45]:[10,20,40];
    if(ns.indexOf(exSel.n)<0)exSel.n=ns[1];
    $('exMode').innerHTML=[['word','exKW'],['mock','exKM']].map(function(k){return '<button class="chip" type="button" data-exmode="'+k[0]+'" aria-pressed="'+(exSel.mode===k[0])+'">'+esc(T(k[1]))+'</button>'}).join('');
    $('exHintT').textContent=T(mk?'exMockHint':'exHint');
    $('exLv').innerHTML=LEVELS.map(function(l){return '<button class="chip" type="button" data-exlv="'+l+'" aria-pressed="'+(exSel.lv===l)+'">HSK '+l+'</button>'}).join('');
    $('exN').innerHTML=ns.map(function(n){return '<button class="chip" type="button" data-exn="'+n+'" aria-pressed="'+(exSel.n===n)+'">'+n+'</button>'}).join('');
    var h=(S.profile&&S.profile.ex||[]).slice(-5).reverse();
    $('exHist').innerHTML=h.length?'<b>'+esc(T('exHistT'))+'</b><br>'+h.map(function(r){return (r.m?'🧪 ':'')+esc(fmt(parseIso(r.d)))+' · HSK '+r.lv+' · '+r.ok+'/'+r.n+' ('+Math.round(r.ok*100/r.n)+'%) · '+exTime(r.s)}).join('<br>'):'';
  }
  function exStart(fixed){
    var mock=exSel.mode==='mock'&&!fixed;
    if(mock&&!DATA.EXD&&window.ensureData){
      toast('Жишээ өгүүлбэр ачаалж байна…');
      window.ensureData('EXD').then(function(){exStart(fixed)}).catch(function(){toast('Шалгалтын өгөгдөл ачаалж чадсангүй. Дахин оролдоно уу.','oops')});
      return;
    }
    var qs=mock?mockBuild(exSel.lv,exSel.n):exBuild(exSel.lv,fixed,exSel.n);
    if(qs.length<(mock?6:2)){toast(T('tWords'),'oops');return}
    EX={lv:exSel.lv,qs:qs,i:0,t0:Date.now(),running:true,lock:0,mock:mock,limit:mock?qs.length*45:0};
    exShow('exRun');clearInterval(exTimer);
    function tick(){
      if(!EX||!EX.running)return;
      var el=Math.round((Date.now()-EX.t0)/1000);
      if(EX.limit){var left=Math.max(0,EX.limit-el);$('exT').textContent='⏳ '+exTime(left);$('exT').style.color=left<=60?'var(--bad)':'';if(left<=0)exFinish()}
      else $('exT').textContent='⏱ '+exTime(el);
    }
    exTimer=setInterval(tick,1000);$('exT').style.color='';
    $('exT').textContent=EX.limit?'⏳ '+exTime(EX.limit):'⏱ 0:00';exRender();
  }
  function exRender(){
    var q=EX.qs[EX.i],w=q.w,sc={L:'exSecL',R:'exSecR',V:'exSecV'},big='font-size:1.4rem;font-family:var(--font-han);font-weight:700;line-height:1.5';
    $('exQ').textContent=(EX.mock&&q.sec?T(sc[q.sec])+' · ':'')+(EX.i+1)+' / '+EX.qs.length;$('exBar').style.width=Math.round(EX.i/EX.qs.length*100)+'%';
    $('exPrompt').innerHTML=q.type==='sl'?'<button class="btn" type="button" data-speak="'+esc(q.z)+'">🔊</button>'
      :(q.type==='tr'||q.type==='cloze')?'<span lang="zh" style="'+big+'">'+esc(q.z)+'</span>'
      :q.type==='zh2mn'?'<span lang="zh">'+esc(w.h)+'</span>':q.type==='mn2zh'?'<span style="font-size:1.25rem;font-family:inherit;font-weight:700">'+esc(mn(w.m))+'</span>':'<button class="btn" type="button" data-speak="'+esc(w.h)+'">🔊</button>';
    if(q.type==='listen')speak(w.h);else if(q.type==='sl')speak(q.z);
    var zhO=q.type==='mn2zh'||q.type==='listen'||q.type==='cloze';
    $('exOpts').innerHTML=q.opts.map(function(o,k){return '<button class="btn ghost" type="button" data-exopt="'+k+'"'+(zhO?' lang="zh"':'')+'>'+esc((q.type==='sl'||q.type==='tr')?o.t:(zhO?o.h:mn(o.m)))+'</button>'}).join('');
  }
  function exRight(q){return q.pick!=null&&q.opts[q.pick].h===q.w.h}
  function exFinish(){
    if(!EX||!EX.running)return;
    clearInterval(exTimer);EX.running=false;try{speechSynthesis.cancel()}catch(e){}
    var n=EX.qs.length,ok=EX.qs.filter(exRight).length,sec=Math.round((Date.now()-EX.t0)/1000),pct=Math.round(ok*100/n);
    EX.ok=ok;EX.sec=sec;
    var hist=((S.profile&&S.profile.ex)||[]).slice(-29).concat([{d:TODAY,lv:EX.lv,n:n,ok:ok,s:sec,m:EX.mock?1:0}]);
    if(EX.mock){var secs={};EX.qs.forEach(function(q){var k=q.sec||'V';if(!secs[k])secs[k]=[0,0];secs[k][1]++;if(exRight(q))secs[k][0]++});EX.secs=secs}
    EX.qs.forEach(function(q){if(q.pick==null)return;if(exRight(q))missOk(q.w.h);else{missAdd(q.w);srsGrade(q.w.h,0)}});
    pPatch({ex:hist,miss:S.profile.miss||{},srs:S.profile.srs||{}});missDirty=false;var xp=ok*5+(EX.mock&&pct>=60?20:0);addXp(xp);
    exResult(pct,xp);
  }
  function exOptionLabel(q,o){
    if(!o)return T('exReviewUnanswered');
    if(q.type==='sl'||q.type==='tr')return o.t||o.m||o.h||'';
    if(q.type==='mn2zh'||q.type==='listen'||q.type==='cloze')return o.h||'';
    return mn(o.m||'');
  }
  function exReviewHtml(){
    if(!EX||!EX.qs||!EX.qs.length)return '';
    var sec={L:'exSecL',R:'exSecR',V:'exSecV'};
    var rows=EX.qs.map(function(q,i){
      var correct=q.opts.filter(function(o){return o.h===q.w.h})[0]||q.w;
      var prompt=q.type==='sl'||q.type==='tr'?q.z:
        q.type==='cloze'?(q.z||'').replace('＿＿',q.w.h):
        q.type==='mn2zh'?mn(q.w.m):q.w.h;
      var chosen=q.pick==null?T('exReviewUnanswered'):exOptionLabel(q,q.opts[q.pick]);
      var right=exOptionLabel(q,correct),ok=exRight(q);
      var status=ok?T('exReviewCorrect'):T('exReviewWrong');
      var promptLang=(q.type==='mn2zh')?'':' lang="zh"';
      return '<article class="exam-review-item '+(ok?'is-correct':'is-wrong')+'">'+
        '<div class="exam-review-top"><b>#'+(i+1)+' · '+esc(EX.mock&&q.sec?T(sec[q.sec]):'')+'</b><span>'+esc(status)+'</span></div>'+
        '<div class="exam-review-prompt"'+promptLang+'>'+esc(prompt||q.w.h)+'</div>'+
        '<div class="exam-review-answer"><small>'+esc(T('exReviewSelected'))+'</small><span>'+esc(chosen)+'</span></div>'+
        '<div class="exam-review-answer"><small>'+esc(T('exReviewAnswer'))+'</small><span>'+esc(right)+'</span></div>'+
        '<div class="exam-review-word" lang="zh">'+esc(T('exReviewWord',{h:q.w.h,p:q.w.p||'',m:q.w.m||''}))+'</div>'+
      '</article>';
    }).join('');
    return '<details class="exam-review"><summary>'+esc(T('exReviewTitle'))+' <span>＋</span></summary><div class="exam-review-list">'+rows+'</div></details>';
  }
  function exResult(pct,xp){
    if(pct>=80)fxWin(pct===100?'big':'small');
    var n=EX.qs.length,wrong=EX.qs.filter(function(q){return !exRight(q)}).map(function(q){return q.w});
    var own={};wordsArr().forEach(function(w){own[w.h]=1});
    var h='<div class="label">'+esc(T('exDoneT'))+' · HSK '+EX.lv+'</div>'+
      '<div style="text-align:center"><b style="font-family:var(--font-display);font-size:2.4rem">'+EX.ok+' / '+n+'</b><div class="muted">'+esc(T('exScore',{a:EX.ok,b:n,p:pct,t:exTime(EX.sec)}))+' · '+esc(T('exXp',{x:xp}))+'</div>'+
      '<div style="margin-top:6px">'+esc(wrong.length?T(pct>=60?'exPass':'exFail'):T('exAllRight'))+'</div></div>';
    h+=exSecHtml();
    if(wrong.length){
      h+='<h2>'+esc(T('exWrong',{n:wrong.length}))+'</h2><div class="list">'+wrong.map(function(w){
        return '<div class="w"><span class="h" lang="zh">'+esc(w.h)+'</span><span><span class="p">'+esc(w.p)+'</span><br><span class="m">'+esc(w.m)+'</span></span><span style="display:flex;flex-direction:column;gap:6px"><button class="x" type="button" data-speak="'+esc(w.h)+'">🔊</button>'+
          '<button class="x add'+(own[w.h]?' added':'')+'" type="button" data-exadd="'+esc(w.h)+'"'+(own[w.h]||!hasProfile()?' disabled':'')+'>'+(own[w.h]?'✓':'+')+'</button></span></div>';
      }).join('')+'</div>';
      h+='<button class="btn small" type="button" data-exam="addwrong" style="align-self:flex-start">'+esc(T('exAddAll'))+'</button><button class="btn" type="button" data-exam="retry">'+esc(T('exRetry'))+'</button>';
    }
    h+=exReviewHtml();
    h+='<div class="row"><button class="btn'+(wrong.length?' ghost':'')+'" type="button" data-exam="again">'+esc(T('exAgain'))+'</button><button class="btn ghost" type="button" data-exam="menu">'+esc(T('plBack'))+'</button></div>';
    $('exDone').innerHTML=h;exShow('exDone');
  }
  function exAdd(list){
    var own={},n=0;wordsArr().forEach(function(w){own[w.h]=1});
    list.forEach(function(w){if(own[w.h]||!w.h)return;own[w.h]=1;addWord(w.h,w.p||'',w.m,'',TODAY,EX.lv);n++});
    if(n){syncSummary(TODAY);renderAll();toast(T('tAddedN',{n:n}),'cheer')}
  }
  document.addEventListener('click',function(e){
    if(e.target.closest('#plBack'))exReset();
    var b=e.target.closest('[data-exam]');
    if(b){
      var a=b.dataset.exam;
      if(a==='open'){exOpen();return}
      if(a==='start'){exStart();return}
      if(a==='menu'){exReset();exShow('plMenu');return}
      if(a==='quit'){exReset();exShow('plMenu');return}
      if(a==='again'){exOpen();return}
      if(a==='retry'&&EX){var ws=EX.qs.filter(function(q){return !exRight(q)}).map(function(q){return q.w});exSel.lv=EX.lv;exStart(ws);return}
      if(a==='addwrong'&&EX){exAdd(EX.qs.filter(function(q){return !exRight(q)}).map(function(q){return q.w}));exResult(Math.round(EX.ok*100/EX.qs.length),EX.ok*5);return}
    }
    b=e.target.closest('[data-exmode]');if(b){exSel.mode=b.dataset.exmode;exSetup();return}
    b=e.target.closest('[data-exlv]');if(b){exSel.lv=+b.dataset.exlv;exSetup();return}
    b=e.target.closest('[data-exn]');if(b){exSel.n=+b.dataset.exn;exSetup();return}
    b=e.target.closest('[data-exadd]');
    if(b&&EX){var w=EX.qs.filter(function(q){return q.w.h===b.dataset.exadd})[0];if(w){exAdd([w.w]);b.textContent='✓';b.disabled=true;b.classList.add('added')}return}
    b=e.target.closest('[data-exopt]');
    if(b&&EX&&EX.running&&!EX.lock){
      EX.lock=1;EX.qs[EX.i].pick=+b.dataset.exopt;b.style.background='var(--accent)';b.style.color='var(--on-accent)';
      setTimeout(function(){if(!EX)return;EX.lock=0;EX.i++;if(EX.i>=EX.qs.length)exFinish();else exRender()},250);
    }
  });
  /* ---------- stroke order / writing practice (HanziWriter, loaded on demand) ---------- */
  var WR=null,wrChars=[];
  function loadHW(cb){
    if(window.HanziWriter){cb();return}
    var sc=document.createElement('script');sc.src='js/vendor/hanzi-writer.min.js';
    sc.onload=cb;sc.onerror=function(){toast(T('wrErr'),'oops')};document.head.appendChild(sc);
  }
  function cssv(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()||'#888'}
  function openWriter(t){
    wrChars=Array.from(t).filter(function(c){return /[\u4e00-\u9fff]/.test(c)});
    if(!wrChars.length)return;
    $('wrModal').hidden=false;loadHW(function(){showChar(0)});
  }
  function showChar(i){
    $('wrChips').innerHTML=wrChars.length>1?wrChars.map(function(c,k){return '<button class="btn small'+(k===i?'':' ghost')+'" type="button" data-wrc="'+k+'" lang="zh">'+esc(c)+'</button>'}).join(''):'';
    $('wrBox').innerHTML='';$('wrMsg').textContent='';
    WR=HanziWriter.create('wrBox',wrChars[i],{width:260,height:260,padding:14,showOutline:true,strokeColor:cssv('--fg'),outlineColor:cssv('--line'),radicalColor:cssv('--seal'),highlightColor:cssv('--accent'),strokeAnimationSpeed:1,delayBetweenStrokes:250,onLoadCharDataError:function(){$('wrMsg').textContent=T('wrErr')}});
    WR.animateCharacter();WR.cur=i;
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-write]');if(b){openWriter(b.dataset.write);return}
    if(e.target.id==='wrModal'||e.target.closest('#wrClose')){$('wrModal').hidden=true;WR=null;return}
    b=e.target.closest('[data-wrc]');if(b){showChar(+b.dataset.wrc);return}
    if(!WR)return;
    if(e.target.closest('#wrAnim')){WR.cancelQuiz();WR.animateCharacter();return}
    if(e.target.closest('#wrQuiz')){
      $('wrMsg').textContent=T('wrHint');
      WR.quiz({onComplete:function(){
        $('wrMsg').textContent=T('wrDone');if(hasProfile())addXp(5);
        var n=WR.cur+1;if(n<wrChars.length)setTimeout(function(){if(WR)showChar(n)},900);
      }});
    }
  });
  /* ---------- classes & tasks (admin = teacher) ---------- */
  var CL={classes:[],members:[],tasks:[],done:[]},clOpen={};
  function renderClasses(){
    var el=$('clsAdmin');if(!el)return;if(!isOwner){el.hidden=true;return}el.hidden=false;
    var h='<h2>'+T('clsTitle')+'</h2><div class="row"><input id="clName" type="text" placeholder="'+esc(T('clName'))+'"><button class="btn" id="clAdd" type="button">+</button></div>';
    CL.classes.forEach(function(c){
      var mem=CL.members.filter(function(m){return m.class_id===c.id});
      h+='<div class="gm"><div class="between"><b>'+esc(c.name)+'</b><span class="badge">'+T('clCode')+': '+esc(c.code)+'</span></div><button class="btn ghost small" type="button" data-cmem="'+esc(c.id)+'">👥 '+mem.length+' '+T('clStud')+'</button>';
      if(clOpen[c.id])mem.forEach(function(m){
        var pp=P[m.uid]||{},dn=CL.tasks.filter(function(t){return t.class_id===c.id&&CL.done.some(function(x){return x.task_id===t.id&&x.uid===m.uid})}).length;
        h+='<div class="w" style="grid-template-columns:1fr auto"><span><b>'+esc(pp.nick||'?')+'</b><br><span class="hint">'+weekXp(pp.xpd)+' XP / 7 · ✓ '+dn+'</span></span><button class="btn small ghost" type="button" data-mdel="'+esc(c.id)+'|'+esc(m.uid)+'">✕</button></div>';
      });
      CL.tasks.filter(function(t){return t.class_id===c.id}).forEach(function(t){
        var d=CL.done.filter(function(x){return x.task_id===t.id});
        h+='<div class="w" style="grid-template-columns:1fr auto"><span><b>'+esc(t.title)+'</b> <span class="badge">'+t.xp+' XP</span><br><span class="hint">'+d.length+'/'+mem.length+' ✓ '+esc(d.map(function(x){return (P[x.uid]||{}).nick||'?'}).join(', '))+'</span></span><span><button class="btn small ghost" type="button" data-tedit="'+esc(t.id)+'">✎</button> <button class="btn small ghost" type="button" data-tdel="'+esc(t.id)+'">✕</button></span></div>';
      });
      h+='<button class="btn ghost small" type="button" data-tnew="'+esc(c.id)+'">+ '+T('tNew')+'</button></div>';
    });
    el.innerHTML=h;
  }
  function renderCls(){
    updateRemind();
    var el=$('taskCard');if(!el)return;
    if(!hasProfile()||mode!=='db'||isOwner){el.hidden=true;return}
    el.hidden=false;
    var mine=CL.members.filter(function(m){return m.uid===uid}).map(function(m){return m.class_id});
    var h='<h2>'+T('myTasks')+'</h2>';
    if(!mine.length)h+='<div class="hint">'+T('tNoCls')+'</div><div class="row"><input id="jcCode" type="text" autocapitalize="characters" placeholder="'+esc(T('joinPh'))+'"><button class="btn" id="jcBtn" type="button">'+T('joinBtn')+'</button></div>';
    CL.tasks.filter(function(t){return mine.indexOf(t.class_id)>-1}).forEach(function(t){
      var done=CL.done.some(function(x){return x.task_id===t.id&&x.uid===uid});
      h+='<div class="w" style="grid-template-columns:1fr auto"><span><b>'+esc(t.title)+'</b> <span class="badge">'+t.xp+' XP</span>'+(t.due?'<br><span class="hint">⏰ '+esc(t.due)+'</span>':'')+'</span>'+
        (done?'<span class="badge">✓</span>':'<button class="btn small" type="button" data-tdo="'+esc(t.id)+'">'+T(t.kind==='quiz'?'tStart':'tFinish')+'</button>')+'</div>';
    });
    el.innerHTML=h;
  }
  async function finishTask(t,score){
    try{
      var x=await sb.from('task_done').insert({task_id:t.id,score:score});
      if(x.error){toast(T('tAuthErr')+x.error.message,'oops');return}
      CL.done.push({task_id:t.id,uid:uid,score:score});addXp(t.xp);toast(T('tDone',{x:t.xp}),'cheer');renderCls();
    }catch(e){toast(T('tConnErr'),'oops')}
  }
  function taskResult(t,ok,n){if(ok/n>=.8)finishTask(t,ok);else toast(T('tFail'),'oops')}
  function doTask(t){
    if(t.kind!=='quiz'){finishTask(t,null);return}
    var src=String(t.words||'').split(/[\s,，、]+/).filter(function(h){return h&&hM(h)}).map(function(h){var l=hskLookup(h)||{};return {h:h,p:hP(h,l.p),m:hM(h)}});
    if(src.length<3){toast(T('tWords'),'oops');return}
    GM={mode:'mean',src:shuf(src),i:0,ok:0,all:gPool().all,task:t};
    showTab('play');$('plMenu').hidden=true;$('plGame').hidden=false;nextQ();
  }
  function askTask(cid,t){t=t||{};
    var title=prompt('Даалгаврын нэр',t.title||'');if(!title)return;
    var kind=prompt('Төрөл: quiz (үгийн тест) эсвэл free (чөлөөтэй)',t.kind||'quiz');if(kind===null)return;kind=kind.trim()==='free'?'free':'quiz';
    var words='';if(kind==='quiz'){words=prompt('Үгс таслалаар (жишээ: 爱,八,苹果)',t.words||'');if(words===null)return}
    var xp=prompt('XP',t.xp||20);if(xp===null)return;var due=prompt('Дуусах огноо YYYY-MM-DD (хоосон байж болно)',t.due||'');if(due===null)return;
    q(async function(){
      var pl={class_id:cid,title:title.trim(),kind:kind,words:words.trim(),xp:Math.max(1,+xp||20),due:/^\d{4}-\d{2}-\d{2}$/.test(due.trim())?due.trim():null};var r=t.id?await sb.from('tasks').update(pl).eq('id',t.id):await sb.from('tasks').insert(pl);
      if(r.error)throw r.error;refresh();
    });
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-tdo]');
    if(b){var t=CL.tasks.filter(function(x){return x.id===b.dataset.tdo})[0];if(t)doTask(t);return}
    if(e.target.closest('#jcBtn')){
      var c=$('jcCode').value.trim();if(!c)return;
      q(async function(){var r=await sb.rpc('join_class',{p_code:c});if(r.error)throw r.error;refresh()});return;
    }
    if(!isOwner)return;
    if(e.target.closest('#clAdd')){
      var n=$('clName').value.trim();if(!n)return;
      var code='';for(var i=0;i<6;i++)code+='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)];
      q(async function(){var r=await sb.from('classes').insert({name:n,code:code});if(r.error)throw r.error;refresh()});return;
    }
    b=e.target.closest('[data-tedit]');
    if(b){var tt=CL.tasks.filter(function(x){return x.id===b.dataset.tedit})[0];if(tt)askTask(tt.class_id,tt);return}
    b=e.target.closest('[data-cmem]');if(b){clOpen[b.dataset.cmem]=!clOpen[b.dataset.cmem];renderClasses();return}
    b=e.target.closest('[data-mdel]');
    if(b){var pr=b.dataset.mdel.split('|');if(confirm('?'))q(async function(){var r=await sb.from('class_members').delete().eq('class_id',pr[0]).eq('uid',pr[1]);if(r.error)throw r.error;refresh()});return}
    b=e.target.closest('[data-tnew]');if(b){askTask(b.dataset.tnew);return}
    b=e.target.closest('[data-tdel]');
    if(b&&confirm('?'))q(async function(){var r=await sb.from('tasks').delete().eq('id',b.dataset.tdel);if(r.error)throw r.error;refresh()});
  });
  /* ---------- зурж хайх: хайлтын логик (UI нь js/hw-lite.js-д) ---------- */
  window.HWL=window.HWL||{};
  window.HWL.lookup=function(q){
    var out=[],seen={};
    [HSKRAW].forEach(function(R){LEVELS.forEach(function(lv){(R[lv]||'').split(',').forEach(function(it){
      var p=it.split('|'),h=p[0];if(!h||h.indexOf(q)<0||seen[h])return;seen[h]=1;
      out.push({h:h,p:hP(h,p[1]),m:hM(h),l:lv,x:h===q?1:0})})})});
    out.sort(function(x,y){return (y.x-x.x)||(x.h.length-y.h.length)||(x.l-y.l)});
    var none='<div class="hint">'+esc(window.HWL.t?window.HWL.t('hwNone'):'—')+'</div>';
    var hsk=out.length?'<div class="list">'+out.slice(0,20).map(function(x){
      return '<div class="w"><span class="h" lang="zh">'+hl(x.h,q)+'</span><span><span class="p">'+esc(x.p)+'</span> <span class="badge">HSK '+x.l+'</span><br><span class="m">'+(x.m?esc(x.m):'<span class="hint">'+T('hskNoTr')+'</span>')+'</span></span><span><button class="btn small ghost" type="button" data-speak="'+esc(x.h)+'" aria-label="Audio">🔊</button> <button class="btn small ghost" type="button" data-write="'+esc(x.h)+'" aria-label="Write">✍</button></span>'+exHtml(x.h)+'</div>'}).join('')+'</div>':'';
    /* HSK-д олдохгүй иероглиф/үгийг бүтэн толь (CC-CEDICT)-оос нэмж харуулна */
    var seenH={};out.forEach(function(x){seenH[x.h]=1});
    var first=Array.from(q)[0];
    if(first&&/[\u4e00-\u9fff]/.test(first)){
      cdLoad(first).then(function(sh){
        var box=document.getElementById('hwDict');if(!box||box.dataset.q!==q)return;
        var L=Object.keys(sh).filter(function(w){return w.indexOf(q)===0&&!seenH[w]}).sort(function(a,b){return (b===q)-(a===q)||a.length-b.length||(a<b?-1:1)}).slice(0,12);
        if(!L.length){box.innerHTML=out.length?'':none;return}
        box.innerHTML='<div class="hint" style="margin:8px 0 4px">📚 '+esc(T('cdTitle'))+'</div><div class="list">'+L.map(function(w){var e=sh[w];
          return '<div class="w"><span class="h" lang="zh">'+hl(w,q)+'</span><span><span class="p">'+esc(e[0])+'</span><br><span class="m">'+esc(e[1])+'</span></span><span><button class="btn small ghost" type="button" data-speak="'+esc(w)+'" aria-label="Audio">🔊</button> <button class="btn small ghost" type="button" data-write="'+esc(w)+'" aria-label="Write">✍</button></span></div>'}).join('')+'</div>';
      });
    }
    return hsk+'<div id="hwDict" data-q="'+esc(q)+'">'+(out.length?'':'<div class="hint">…</div>')+'</div>';
  };
  if(window.HWL.ready)window.HWL.ready();
  /* ---------- beginner course ---------- */
  CI18N=DATA.CI18N||null;
  LESSONS=DATA.LESSONS,lrnOpen=-1;
  function lrnDoneArr(){return (S.profile&&S.profile.lrn)||[]}
