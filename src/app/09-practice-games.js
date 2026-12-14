  /* Сонсголын диктант: зөвхөн ханз тэмдэгтийг харьцуулна. */
  function dictationNormalize(s){return String(s||'').normalize('NFKC').replace(/[^\u3400-\u9fff]/g,'')}
  function dictationCheck(){
    var q=GM&&GM.q;if(!q||GM.lock)return;
    var input=$('plDictInput'),answer=dictationNormalize(input&&input.value),target=dictationNormalize(q.h);
    if(!answer){if(input)input.focus();return}
    GM.lock=1;
    var ok=answer===target;
    $('plBuilt').style.color=ok?'var(--ok)':'var(--bad)';
    $('plBuilt').innerHTML=(ok?'✓ ':'✗ ')+revHtml(q);
    if(ok){GM.ok++;gCorrect(q);cmb(true);$('plScore').textContent=scoreTxt();setTimeout(function(g0){return function(){if(GM!==g0)return;g0.lock=0;g0.i++;nextQ()}}(GM),1200)}
    else{gMiss(q);srsGrade(q.h,0);cmb(false);$('plScore').textContent=scoreTxt();holdNext(GM)}
  }
  /* ---------- Бичих дасгал: иероглифыг зураасны дарааллаар, гаргалгүйгээр бичнэ ---------- */
  function wrStop(){try{if(GM&&GM.hw)GM.hw.cancelQuiz()}catch(e){}if(GM)GM.hw=null}
  function wrWrite(){
    var g=GM;if(!g||g.mode!=='write')return;
    loadHW(function(){
      if(GM!==g)return;
      var ch=g.chars[g.wi],box=$('wBox');if(!box||!ch)return;
      box.innerHTML='';g.hinted=false;
      $('plBuilt').style.color='';
      $('plBuilt').textContent=(g.chars.length>1?(g.wi+1)+' / '+g.chars.length+' · ':'')+T('wrHint');
      try{
        var nx=g.src[g.i+1],nc=g.wi+1<g.chars.length?g.chars[g.wi+1]:(nx?Array.from(nx.h)[0]:null);
        if(nc&&window.HanziWriter&&HanziWriter.loadCharacterData)HanziWriter.loadCharacterData(nc).catch(function(){});
      }catch(e){}
      g.hw=HanziWriter.create('wBox',ch,{width:240,height:240,padding:12,showOutline:false,showCharacter:false,strokeColor:cssv('--fg'),outlineColor:cssv('--line'),highlightColor:cssv('--accent'),drawingColor:cssv('--fg'),
        onLoadCharDataError:function(){if(GM===g){$('plBuilt').style.color='var(--bad)';$('plBuilt').textContent=T('wrErr')}}});
      g.hw.quiz({showHintAfterMisses:3,onComplete:function(sm){
        if(GM!==g)return;
        g.wm+=(sm&&sm.totalMistakes)||0;g.wi++;
        if(g.wi<g.chars.length){setTimeout(function(){if(GM===g)wrWrite()},500);return}
        var ok=g.wm<=2*g.chars.length;
        $('plBuilt').style.color=ok?'var(--ok)':'var(--bad)';
        $('plBuilt').textContent=(ok?'✓ ':'✗ ')+g.q.h+(g.wm?' · '+g.wm+'×':'');
        if(ok){g.ok++;gCorrect(g.q)}else{gMiss(g.q);srsGrade(g.q.h,0)}
        g.lock=1;setTimeout(function(){if(GM!==g)return;g.lock=0;g.i++;nextQ()},ok?900:1700);
      }});
    });
  }
  /* ---------- Хэлэх дасгал: микрофоноор хятад дуудлага шалгах ---------- */
  var SRC=window.SpeechRecognition||window.webkitSpeechRecognition;
  (function(){var sp=document.querySelector('[data-game="speak"]');if(sp&&!SRC)sp.hidden=true})();
  function micStop(){try{if(GM&&GM.rec)GM.rec.abort()}catch(e){}if(GM)GM.rec=null}
  function micNext(g,ms){setTimeout(function(){if(GM!==g)return;g.lock=0;g.i++;nextQ()},ms)}
  function micJudge(al){
    var g=GM,t=g.q.h.replace(/[^\u4e00-\u9fff]/g,''),best=0,heard=al[0]||'';
    al.forEach(function(s){
      var c=s.replace(/[^\u4e00-\u9fff]/g,'');if(!c)return;
      var sc=c.indexOf(t)>-1?1:dkLcs(c,t).n/Math.max(t.length,c.length);
      if(sc>best){best=sc;heard=s}
    });
    var need=t.length<=2?1:.75,ok=!t||best>=need;g.rec=null;
    $('plBuilt').style.color=ok?'var(--ok)':'var(--bad)';
    if(ok){$('plBuilt').textContent='✓ '+heard;g.ok++;gCorrect(g.q);g.lock=1;micNext(g,900)}
    else if(++g.tries<2){g.lock=0;$('plBuilt').textContent=T('micHeard')+' '+(heard||'—')+' · '+T('micRetry')}
    else{gMiss(g.q);srsGrade(g.q.h,0);g.lock=1;$('plBuilt').textContent=(heard||'—')+'  →  '+g.q.h;micNext(g,1800)}
  }
  function micStart(){
    if(!SRC){toast(T('micErr'),'oops');return}
    var g=GM,r=new SRC(),got=false;
    r.lang='zh-CN';r.interimResults=false;r.maxAlternatives=5;r.continuous=false;
    g.rec=r;g.lock=1;$('plBuilt').style.color='';$('plBuilt').textContent=T('micListen');
    r.onresult=function(ev){
      if(GM!==g)return;got=true;var al=[];
      try{for(var i=0;i<ev.results[0].length;i++)al.push(ev.results[0][i].transcript)}catch(x){}
      micJudge(al);
    };
    r.onerror=function(ev){
      if(GM!==g||ev.error==='no-speech'||ev.error==='aborted')return;
      got=true;g.lock=0;g.rec=null;toast(T('micErr'),'oops');$('plBuilt').textContent=T('micTap');
    };
    r.onend=function(){if(GM!==g||got)return;g.lock=0;g.rec=null;$('plBuilt').textContent=T('micRetry')};
    try{r.start()}catch(x){g.lock=0;g.rec=null;toast(T('micErr'),'oops')}
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-goplay]');if(b){showTab('play');return}
    b=e.target.closest('[data-game]');if(b){startGame(b.dataset.game);return}
    if(e.target.closest('#plBack')){micStop();wrStop();GM=null;$('plGame').hidden=true;$('plMenu').hidden=false;showTab('today');return}
    if(e.target.closest('#plQuit')){micStop();wrStop();clearInterval(SPT);var qw=GM&&GM.wrong;GM=null;missFlush();if(qw&&qw.length)showWrong(qw);$('plGame').hidden=true;$('plMenu').hidden=false;return}
    if(!GM)return;
    b=e.target.closest('[data-dictplay]');if(b&&GM.mode==='dictation'){try{speak(GM.q.h)}catch(x){}return}
    b=e.target.closest('[data-dictcheck]');if(b&&GM.mode==='dictation'){dictationCheck();return}
    b=e.target.closest('[data-wskip]');if(b&&GM.mode==='write'){wrStop();GM.lock=0;GM.i++;nextQ();return}
    b=e.target.closest('[data-whint]');if(b&&GM.mode==='write'){if(GM.hw&&!GM.hinted){GM.hinted=true;GM.wm+=2;try{GM.hw.showOutline()}catch(x){}}return}
    b=e.target.closest('[data-micskip]');if(b&&GM.mode==='speak'){micStop();GM.lock=0;GM.i++;nextQ();return}
    b=e.target.closest('[data-mic]');if(b&&GM.mode==='speak'){if(!GM.lock)micStart();return}
    b=e.target.closest('[data-opt]');
    if(b&&!GM.lock){
      GM.lock=1;var ok=b.dataset.opt===GM.q.h;b.style.background=ok?'var(--ok)':'var(--bad)';b.style.color='#fff';
      if(!ok)document.querySelectorAll('#plOpts [data-opt]').forEach(function(x){if(x.dataset.opt===GM.q.h){x.style.background='var(--ok)';x.style.color='#fff'}});
      if(ok){GM.ok++;gCorrect(GM.q)}else{gMiss(GM.q);srsGrade(GM.q.h,0)}
      cmb(ok);b.classList.add(ok?'gpop':'gshake');
      if(GM.mode==='sprint'&&ok&&GM.combo>0&&GM.combo%5===0){GM.end+=3000;toast(T('sprBonus'),'cheer')}
      if(GM.mode!=='sprint'){$('plScore').textContent=scoreTxt();if(ok&&GM.combo>=3&&GM.combo%3===0)fxTone([784,988])}
      if(GM.mode==='cloze'){$('plBuilt').style.color=ok?'var(--ok)':'var(--bad)';$('plBuilt').textContent=(ok?'✓ ':'✗ ')+GM.q.z;try{speak(GM.q.z)}catch(e){}}
      else if(GM.mode==='mean'||GM.mode==='listen'){$('plBuilt').style.color='';$('plBuilt').innerHTML=revHtml(GM.q)}
      if(!ok&&GM.mode!=='sprint'){holdNext(GM);return}
      setTimeout(function(g0){return function(){if(GM!==g0)return;GM.lock=0;GM.i++;nextQ()}}(GM),GM.mode==='sprint'?(ok?150:600):GM.mode==='cloze'?(ok?1700:2700):(ok?900:1700));return;
    }
  });
  /* ---------- Laoshi-тай ярих: багш асууна, сурагч зөв хариултыг сонгоно (үнэгүй, AI биш) ---------- */
  var TKD=null,TK=null,TKS={py:true,tr:true},TKDONE={};
  try{var _t=JSON.parse(lget('hsk-tk')||'{}');if(typeof _t.py==='boolean')TKS.py=_t.py;if(typeof _t.tr==='boolean')TKS.tr=_t.tr;TKDONE=JSON.parse(lget('hsk-tkdone')||'{}')}catch(e){}
  function tkSave(){try{localStorage.setItem('hsk-tk',JSON.stringify(TKS));localStorage.setItem('hsk-tkdone',JSON.stringify(TKDONE))}catch(e){}}
  function tkClose(){var o=$('talkView');if(o)o.remove();document.body.style.overflow='';TK=null;try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}
  function tkLine(z,p,m){return '<span class="tkz" lang="zh">'+esc(z)+'</span>'+(p?'<span class="tkp">'+esc(p)+'</span>':'')+(m?'<span class="tkm">'+esc(m)+'</span>':'')}
  function tkView(){
    var o=$('talkView');if(!o){o=document.createElement('div');o.id='talkView';o.className='pdfview tkview';document.body.appendChild(o);document.body.style.overflow='hidden'}
    o.classList.toggle('nopy',!TKS.py);o.classList.toggle('notr',!TKS.tr);return o;
  }
  function tkBar(title){
    return '<div class="pdfbar"><b class="pdft">'+esc(title)+'</b><button class="btn small ghost" type="button" data-tkt="py" aria-pressed="'+TKS.py+'">拼</button><button class="btn small ghost" type="button" data-tkt="tr" aria-pressed="'+TKS.tr+'">译</button><button class="btn small" type="button" data-tkx="1" aria-label="close">✕</button></div>';
  }
  function tkList(){
    TK=null;var o=tkView();
    o.innerHTML=tkBar(T('talkT'))+'<div class="pgscroll tkscroll"><div class="hint" style="padding:4px 2px 10px">'+esc(T('talkSub'))+'</div><div class="tkgrid">'+TKD.map(function(sc){
      var d=TKDONE[sc.id];
      return '<button class="tkcard" type="button" data-tks="'+esc(sc.id)+'"><span class="tki">'+sc.i+'</span><b>'+esc(sc.t)+'</b><span class="hint">'+esc(T('talkLv',{l:sc.lv}))+' · '+sc.turns.length+(d!=null?' · ✓ '+d+'/'+sc.turns.length:'')+'</span></button>'}).join('')+'</div></div>';
  }
  function tkBub(side,html,cls){
    var sc=$('tkChat');if(!sc)return null;var d=document.createElement('div');d.className='tkb '+side+(cls?' '+cls:'');d.innerHTML=html;sc.appendChild(d);sc.scrollTop=sc.scrollHeight;return d;
  }
  function tkStart(id){
    var sc=TKD.filter(function(x){return x.id===id})[0];if(!sc)return;
    TK={sc:sc,i:0,first:0,tries:0,lock:0};var o=tkView();
    o.innerHTML=tkBar(sc.i+' '+sc.t)+'<div class="pgscroll tkscroll" id="tkChat"></div><div class="tkopts" id="tkOpts"></div>';
    tkAsk();
  }
  function tkAsk(){
    var t=TK.sc.turns[TK.i];TK.tries=0;TK.lock=0;
    var b=tkBub('t','<span class="tkav">老师</span><div>'+tkLine(t.z,t.p,t.m)+'<button class="tkspk" type="button" data-tksp="'+esc(t.z)+'" aria-label="listen">🔊</button></div>');
    try{speak(t.z)}catch(e){}
    $('tkOpts').innerHTML=shuf(t.o.slice()).map(function(x,k){return '<button class="tkopt" type="button" data-tko="'+(t.o.indexOf(x))+'">'+tkLine(x.z,x.p,x.m)+'</button>'}).join('');
  }
  function tkPick(k,btn){
    if(!TK||TK.lock)return;var t=TK.sc.turns[TK.i],x=t.o[k];
    if(x.ok){
      TK.lock=1;if(!TK.tries)TK.first++;
      tkBub('u',tkLine(x.z,x.p,x.m));$('tkOpts').innerHTML='';
      var re=['很好！','对了！','说得好！','没错！'][Math.floor(Math.random()*4)];
      setTimeout(function(){if(!TK)return;
        tkBub('t','<span class="tkav">老师</span><div>'+tkLine(re,'',TK.tries?'':'👍')+'</div>');
        setTimeout(function(){if(!TK)return;TK.i++;if(TK.i<TK.sc.turns.length)tkAsk();else tkEnd()},800)},500);
    }else{
      TK.tries++;btn.disabled=true;btn.classList.add('bad','gshake');
      tkBub('t','<span class="tkav">老师</span><div class="tkh">'+esc(x.h||T('talkHint'))+'</div>','hint');
    }
  }
  /* ---------- Story-based learning: reading, audio, vocabulary and comprehension ---------- */
  var STORY=null,STORYDATA=null,STORYLEVEL=0,STORYPROGRESS={};
  try{STORYPROGRESS=JSON.parse(lget('hsk-story-progress')||'{}')||{}}catch(e){STORYPROGRESS={}}
  function storyText(a){var i=['mn','en','ru','ja'].indexOf(document.documentElement.lang);return a&&a[i>=0?i:0]||''}
  function storySave(){try{lset('hsk-story-progress',JSON.stringify(STORYPROGRESS))}catch(e){}}
  function storyOpen(){
    $('plMenu').hidden=true;$('plGame').hidden=true;$('storyView').hidden=false;
    if(STORYDATA){storyList();return}
    $('storyContent').innerHTML='<p class="hint">'+esc(T('libLoading'))+'</p>';
    fetch('data/graded-stories.json').then(function(r){if(!r.ok)throw Error('story data');return r.json()}).then(function(d){STORYDATA=d.stories||[];storyList()}).catch(function(){ $('storyContent').textContent=T('tConnErr')});
  }
  function storyBack(){STORY=null;$('storyView').hidden=true;$('plMenu').hidden=false}
  function storyList(){
    STORY=null;var levels=[0,1,2,3],items=STORYDATA.filter(function(s){return !STORYLEVEL||s.level===STORYLEVEL});
    $('storyContent').innerHTML='<p class="hint">'+esc(T('storyIntro'))+'</p><div class="chips">'+levels.map(function(l){return '<button type="button" class="chip" data-story-level="'+l+'" aria-pressed="'+(STORYLEVEL===l)+'">'+(l?'HSK '+l:T('all'))+'</button>'}).join('')+'</div><div class="story-list">'+(items.length?items.map(function(s){var d=STORYPROGRESS[s.id];return '<button class="story-card" type="button" data-story-id="'+esc(s.id)+'"><b>'+esc(storyText(s.title))+'</b><div class="story-meta">HSK '+s.level+' · '+s.lines.length+' '+esc(T('storyRead'))+' · '+s.quiz.length+' '+esc(T('storyQuiz'))+(d!=null?' · ✓ '+d+'/'+s.quiz.length:'')+'</div><div class="hint">'+esc(storyText(s.intro))+'</div></button>'}).join(''):'<p class="hint">'+esc(T('storyNo'))+'</p>')+'</div>';
  }
  function storyStart(id){
    var s=STORYDATA.filter(function(x){return x.id===id})[0];if(!s)return;
    STORY={data:s,q:0,correct:0,answered:false,showPy:false,showMn:false,known:{}};
    storyRender();
  }
  function storyRender(){
    var s=STORY.data;
    var lines=s.lines.map(function(x,i){return '<div class="story-line"><div class="story-cn" lang="zh">'+esc(x.z)+'</div>'+(STORY.showPy?'<div class="story-py">'+esc(x.p)+'</div>':'')+(STORY.showMn?'<div class="story-mn">'+esc(x.m)+'</div>':'')+'<div class="story-actions"><button class="btn small ghost" type="button" data-story-speak="'+i+'">🔊</button></div></div>'}).join('');
    var vocab=s.vocab.map(function(v){var done=STORY.known[v.h],saved=wordsArr().some(function(w){return w.h===v.h});return '<div><button type="button" data-story-speak-word="'+esc(v.h)+'"><b lang="zh">'+esc(v.h)+'</b><br><small>'+esc(v.p)+' · '+esc(v.m)+'</small></button><div class="story-actions"><button class="btn small ghost" type="button" data-story-save="'+esc(v.h)+'" '+(saved?'disabled':'')+'>'+esc(saved?T('myWords'):T('addBtn'))+'</button><button class="btn small ghost" type="button" data-story-known="'+esc(v.h)+'" '+(done?'disabled':'')+'>'+esc(T('storyKnown'))+'</button><button class="btn small ghost" type="button" data-story-review="'+esc(v.h)+'">'+esc(T('storyReview'))+'</button></div></div>'}).join('');
    $('storyContent').innerHTML='<button class="chip" type="button" data-story-list="1">← '+esc(T('storyList'))+'</button><div class="story-meta">HSK '+s.level+'</div><h3>'+esc(storyText(s.title))+'</h3><p class="hint">'+esc(storyText(s.intro))+'</p><div class="story-actions"><button class="chip" type="button" data-story-py="1" aria-pressed="'+STORY.showPy+'">'+esc(T('storyPinyin'))+'</button><button class="chip" type="button" data-story-mn="1" aria-pressed="'+STORY.showMn+'">'+esc(T('storyMeaning'))+'</button><button class="btn small" type="button" data-story-audio="1">🔊 '+esc(T('storyRead'))+'</button></div>'+lines+'<h3>'+esc(T('storyWords'))+'</h3><div class="story-vocab">'+vocab+'</div><h3>'+esc(T('storyQuiz'))+'</h3><div id="storyQuizBox"></div>';
    storyQuizRender();
  }
  function storyQuizRender(){
    var g=STORY,s=g.data.quiz[g.q],box=$('storyQuizBox');if(!box)return;
    if(!s){storyFinish();return}
    box.innerHTML='<p><b>'+(g.q+1)+' / '+g.data.quiz.length+' · '+esc(storyText(s.q))+'</b></p>'+s.o.map(function(o,i){return '<button class="btn ghost story-quiz-opt" type="button" data-story-answer="'+i+'" '+(g.answered?'disabled':'')+'>'+esc(storyText(o))+'</button>'}).join('')+(g.answered?'<p class="'+(g.lastCorrect?'story-good':'story-bad')+'">'+(g.lastCorrect?'✓ ':'✗ ')+esc(storyText(s.w))+'</p><button class="btn" type="button" data-story-next="1">'+esc(T('storyNext'))+'</button>':'');
  }
  function storyAnswer(i){
    var g=STORY,s=g.data.quiz[g.q];if(!s||g.answered)return;
    g.answered=true;g.lastCorrect=i===s.a;if(g.lastCorrect)g.correct++;
    storyQuizRender();
  }
  function storyFinish(){
    var g=STORY,s=g.data,n=s.quiz.length,old=STORYPROGRESS[s.id]||0,xp=g.correct*5+(g.correct===n?10:0);
    if(g.correct>old){STORYPROGRESS[s.id]=g.correct;storySave()}
    if(hasProfile()&&g.correct>0)addXp(xp);
    $('storyQuizBox').innerHTML='<h3>'+esc(T('storyDone'))+'</h3><p class="story-good">'+esc(T('storyResult',{a:g.correct,b:n,x:hasProfile()?xp:0}))+'</p><div class="story-actions"><button class="btn" type="button" data-story-again="'+esc(s.id)+'">'+esc(T('storyAgain'))+'</button><button class="btn ghost" type="button" data-story-list="1">'+esc(T('storyList'))+'</button></div>';
  }
  function storySaveWord(h){
    if(!STORY)return;var v=STORY.data.vocab.filter(function(x){return x.h===h})[0];if(!v)return;
    if(wordsArr().some(function(w){return w.h===h})){storyRender();toast(T('tDupMine'),'think');return}
    var hit=hskLookup(h),level=hit?hit.l:STORY.data.level;
    addWord(v.h,v.p,v.m,'',TODAY,level);syncSummary(TODAY);missFlush();
    renderAll();storyRender();toast(T('tAdded'),'cheer');
  }
  function storyVocabulary(h,known){
    if(!STORY)return;var v=STORY.data.vocab.filter(function(x){return x.h===h})[0];if(!v)return;
    if(known){gCorrect({h:v.h,p:v.p,m:v.m});STORY.known[h]=1}
    else{missAdd({h:v.h,p:v.p,m:v.m});srsGrade(v.h,0)}
    missFlush();storyRender();
    if(!known)toast(T('storySaved'),'think');
  }
  document.addEventListener('click',function(e){
    var b;
    if((b=e.target.closest('[data-story-open]'))){STORYLEVEL=0;storyOpen();return}
    if((b=e.target.closest('[data-story-back]'))){storyBack();return}
    if((b=e.target.closest('[data-story-level]'))){STORYLEVEL=+b.dataset.storyLevel;storyList();return}
    if((b=e.target.closest('[data-story-id]'))){storyStart(b.dataset.storyId);return}
    if((b=e.target.closest('[data-story-list]'))){storyList();return}
    if((b=e.target.closest('[data-story-py]'))){STORY.showPy=!STORY.showPy;storyRender();return}
    if((b=e.target.closest('[data-story-mn]'))){STORY.showMn=!STORY.showMn;storyRender();return}
    if((b=e.target.closest('[data-story-audio]'))){var seq=STORY.data.lines.map(function(x){return x.z}),n=0;(function play(){if(n>=seq.length)return;speak(seq[n++],function(){setTimeout(play,350)})})();return}
    if((b=e.target.closest('[data-story-speak]'))){speak(STORY.data.lines[+b.dataset.storySpeak].z);return}
    if((b=e.target.closest('[data-story-speak-word]'))){speak(b.dataset.storySpeakWord);return}
    if((b=e.target.closest('[data-story-save]'))){storySaveWord(b.dataset.storySave);return}
    if((b=e.target.closest('[data-story-known]'))){storyVocabulary(b.dataset.storyKnown,true);return}
    if((b=e.target.closest('[data-story-review]'))){storyVocabulary(b.dataset.storyReview,false);return}
    if((b=e.target.closest('[data-story-answer]'))){storyAnswer(+b.dataset.storyAnswer);return}
    if((b=e.target.closest('[data-story-next]'))){STORY.q++;STORY.answered=false;storyQuizRender();return}
    if((b=e.target.closest('[data-story-again]'))){storyStart(b.dataset.storyAgain);return}
  });
  function tkEnd(){
    var sc=TK.sc,n=sc.turns.length,a=TK.first,xp=a*10+(a===n?10:0);
    if(hasProfile())addXp(xp);if(a===n)fxWin('small');
    if(TKDONE[sc.id]==null||TKDONE[sc.id]<a){TKDONE[sc.id]=a;tkSave()}
    tkBub('t','<span class="tkav">老师</span><div><b>'+esc(T('talkRes',{a:a,b:n,x:hasProfile()?xp:0}))+'</b></div>');
    $('tkOpts').innerHTML='<div class="row"><button class="btn" type="button" data-tks="'+esc(sc.id)+'">'+esc(T('talkAgain'))+'</button><button class="btn ghost" type="button" data-tkl="1">'+esc(T('talkBack'))+'</button></div>';
  }
  function talkOpen(){
    var go=function(){tkList()};
    if(TKD){go();return}
    fetch('data/talk.json').then(function(r){return r.json()}).then(function(d){TKD=d.sc;go()}).catch(function(){toast(T('tConnErr'),'oops')});
  }
  document.addEventListener('click',function(e){
    var b;
    if(e.target.closest('[data-talk]')){talkOpen();return}
    if(!$('talkView'))return;
    if(e.target.closest('[data-tkx]')){tkClose();return}
    if(e.target.closest('[data-tkl]')){tkList();return}
    if((b=e.target.closest('[data-tkt]'))){var k=b.dataset.tkt;TKS[k]=!TKS[k];tkSave();$('talkView').classList.toggle(k==='py'?'nopy':'notr',!TKS[k]);b.setAttribute('aria-pressed',String(TKS[k]));return}
    if((b=e.target.closest('[data-tks]'))){tkStart(b.dataset.tks);return}
    if((b=e.target.closest('[data-tksp]'))){try{speak(b.dataset.tksp)}catch(x){}return}
    if((b=e.target.closest('[data-tko]'))){tkPick(+b.dataset.tko,b)}
  });
  /* гараас хариулах: 1-4 (эсвэл a-d) сонголт, Esc гарах — компьютер дээр хурдан тоглоход */
  document.addEventListener('keydown',function(e){
    if(!GM||GM.lock||e.ctrlKey||e.metaKey||e.altKey)return;
    if(GM.mode==='dictation'&&e.key==='Enter'&&(e.target||{}).id==='plDictInput'){
      e.preventDefault();var dictBtn=document.querySelector('#plOpts [data-dictcheck]');if(dictBtn)dictBtn.click();return;
    }
    if(GM.mode==='type'&&e.key==='Enter'&&(e.target||{}).id==='plTypeInput'){
      e.preventDefault();var check=document.querySelector('#plOpts [data-typecheck]');if(check)check.click();return;
    }
    if(/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||''))return;
    var k=e.key,n=/^[1-4]$/.test(k)?+k-1:'abcd'.indexOf(String(k).toLowerCase());
    if(n<0||String(k).length!==1)return;
    var bs=document.querySelectorAll('#plOpts [data-opt],#plOpts [data-topt]');
    if(bs[n]){e.preventDefault();bs[n].click()}
  });
  $('plBack')&&0;
  function gMiss(q){missAdd(q);if(GM&&q&&q.h){var a=GM.wrong=GM.wrong||[];if(!a.some(function(x){return x.h===q.h}))a.push(q)}}
  /* Тоглоом бүрийн зөв хариултыг SRS-д ижил түвшнээр бүртгэнэ. */
  function gCorrect(q){if(!q||!q.h)return;missOk(q.h);srsGrade(q.h,2)}
  var WRONG=[];
  function showWrong(a){var el=$('plWrong');if(!el)return;WRONG=(a||[]).slice(0,12);if(!WRONG.length){el.hidden=true;return}
    el.innerHTML='<b>'+esc(T('plWrongT'))+'</b>'+WRONG.map(function(q){return '<div class="pw"><span lang="zh" class="pwh">'+esc(q.h||q.z||'')+'</span><span class="pwp">'+esc(q.p||'')+'</span><span class="pwm">'+esc(mn(q.m)||'')+'</span></div>'}).join('')+'<button class="btn small" type="button" data-wrong-practice="1">'+esc(T('lsPractice'))+'</button>';el.hidden=false}
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-wrong-practice]');if(!b||!WRONG.length)return;
    var retry=WRONG.slice();showTab('play');startGame('mean',retry,'play');
  });
  function scoreTxt(){return '✓ '+GM.ok+((GM.combo||0)>=3?' · 🔥 '+GM.combo:'')}
  function cmb(ok){if(GM)GM.combo=ok?(GM.combo||0)+1:0}

  /* ---------- Өгүүлбэр угсрах: өгүүлбэрийг үгээр нь хувааж, санамсаргүй дарааллаар гаргана. Дарж зөв дарааллаар нь байрлуулна ---------- */
  var SBW=null;
  function sbWords(){
    if(!SBW){SBW={};try{hskPool().forEach(function(x){var h=String(x.h||'').replace(/[^一-鿿]/g,'');if(h.length>1&&h.length<=4)SBW[h]=1})}catch(e){}}
    return SBW;
  }
  function sbSplit(z){
    var s=String(z).replace(/[^一-鿿]/g,''),W=sbWords(),out=[],i=0;
    while(i<s.length){
      var w=null;
      for(var n=Math.min(4,s.length-i);n>=2;n--){if(W[s.substr(i,n)]){w=s.substr(i,n);break}}
      if(!w)w=s.charAt(i);
      out.push(w);i+=w.length;
    }
    /* хэт олон хэсэг болбол хамгийн богино хоёр зэрэгцээг нэгтгэнэ (дээд тал нь 9 хэсэг) */
    while(out.length>9){
      var bi=0,bl=99;
      for(var k=0;k<out.length-1;k++){var l=out[k].length+out[k+1].length;if(l<bl){bl=l;bi=k}}
      out.splice(bi,2,out[bi]+out[bi+1]);
    }
    if(out.length<3&&s.length>=3)out=Array.from(s);
    return out;
  }
  function sbPool(){
    var sel=plLvSel(),lv=sel||(S.profile&&S.profile.level)||3,L={},out=[],seen={},X=(window.DATA&&DATA.EXD)||{};
    try{hskPool().forEach(function(x){L[x.h]=x.l})}catch(e){}
    function add(z,m,l,ex){
      var a=String(z||'').replace(/[^一-鿿]/g,'');
      if(a.length<4||seen[a])return;seen[a]=1;
      var o=ex||{};o.z=z;o.m=m;o.l=l;out.push(o);
    }
    Object.keys(X).forEach(function(h){var l=L[h];if(l&&l<=lv&&X[h]&&X[h][0])add(X[h][0],X[h][1],l)});
    gramList().forEach(function(g){if(g.z&&g.l<=lv)add(g.z,g.t,g.l,{k:g.k,t:g.t})});
    var inBand=function(o){return sel?o.l===lv:o.l>=lv-1},near=out.filter(inBand),far=out.filter(function(o){return !inBand(o)}),res=shuf(near).slice(0,6);
    if(res.length<6)res=res.concat(shuf(far).slice(0,6-res.length));
    return res;
  }
  function sbStart(q){
    var g=GM;
    if(!q.tl){q.a=String(q.z).replace(/[^一-鿿]/g,'');q.tl=sbSplit(q.z)}
    g.q=q;g.ans=q.a;g.hint=0;g.placed=[];g.last=-1;g.lock=0;g.state='';
    var tiles=q.tl.map(function(t,k){return {id:k,t:t}}),sh=shuf(tiles),n=0;
    while(n++<6&&tiles.length>1&&sh.map(function(x){return x.t}).join('')===q.a)sh=shuf(tiles);
    g.tiles=sh;
    $('plPrompt').innerHTML='<span class="sb-tr">'+esc((q.k?gLoc(q,'t'):q.m)||'')+'</span>';
    sbRender();
  }
  function sbRender(){
    var g=GM;if(!g||g.mode!=='build')return;
    var by={},used={},dis=g.lock?' disabled':'';
    g.tiles.forEach(function(x){by[x.id]=x});g.placed.forEach(function(id){used[id]=1});
    var sl=g.placed.length?g.placed.map(function(id){return '<button class="tile'+(id===g.last?' in':'')+'" type="button" data-sbp="'+id+'" lang="zh"'+dis+'>'+esc(by[id].t)+'</button>'}).join(''):'<span class="sb-ph">'+esc(T('sbTap'))+'</span>';
    var bk=g.tiles.map(function(x){return used[x.id]?'<span class="tile ghost" aria-hidden="true">'+esc(x.t)+'</span>':'<button class="tile" type="button" data-sbt="'+x.id+'" lang="zh"'+dis+'>'+esc(x.t)+'</button>'}).join('');
    $('plOpts').innerHTML='<div class="sb-slots'+(g.state?' '+g.state:'')+'" lang="zh">'+sl+'</div><div class="sb-bank">'+bk+'</div>'+
      '<div class="sb-tools"><button class="btn ghost small" type="button" data-sbundo="1" aria-label="↩"'+dis+'>↩</button><button class="btn ghost small" type="button" data-sbreset="1" aria-label="⟲"'+dis+'>⟲</button><button class="btn ghost small" type="button" data-sbhint="1" aria-label="💡"'+dis+'>💡</button></div>';
  }
  function sbText(g){var by={};g.tiles.forEach(function(x){by[x.id]=x});return g.placed.map(function(id){return by[id].t}).join('')}
  /* Буруу хариулсны дараа автоматаар шилжихгүй: сурагч алдаагаа уншаад «Дараагийнх» дарна */
  function holdNext(g){
    var b=document.createElement('button');b.type='button';b.className='btn small';b.id='plNext';
    b.style.cssText='display:block;margin:10px auto 0;font-family:inherit;font-size:1rem';
    b.textContent=T('plNext');
    b.addEventListener('click',function(){if(GM!==g||!g.lock)return;g.lock=0;g.state='';g.i++;nextQ()});
    $('plBuilt').appendChild(b);
    try{b.focus({preventScroll:true})}catch(e){}
  }
  function sbCheck(){
    var g=GM,ok=sbText(g)===g.ans;
    g.lock=1;g.state=ok?'ok':'no';
    if(ok&&!g.hint)g.ok++;
    cmb(ok&&!g.hint);$('plScore').textContent=scoreTxt();
    $('plBuilt').style.color=ok?'var(--ok)':'var(--bad)';
    $('plBuilt').textContent=(ok?'✓ ':'✗ ')+g.q.z;
    if(ok){fxTone([659,880]);try{speak(g.q.z)}catch(e){}}
    sbRender();
    if(ok)setTimeout(function(){if(GM!==g)return;g.lock=0;g.state='';g.i++;nextQ()},1600);
    else{
      var mm=(g.q.k?gLoc(g.q,'t'):g.q.m)||'';
      if(mm){var sp=document.createElement('div');sp.style.cssText='font-size:.95rem;color:var(--muted,inherit);font-family:inherit;margin-top:4px';sp.textContent=mm;$('plBuilt').appendChild(sp)}
      holdNext(g);
    }
  }
  document.addEventListener('click',function(e){
    var g=GM;if(!g||g.mode!=='build'||g.lock||!e.target.closest)return;
    var t=e.target.closest('[data-sbt],[data-sbp],[data-sbundo],[data-sbreset],[data-sbhint]');if(!t)return;
    if(t.dataset.sbt!=null){var id=+t.dataset.sbt;g.placed.push(id);g.last=id;sbRender();if(g.placed.length===g.tiles.length)sbCheck();return}
    if(t.dataset.sbp!=null){var id2=+t.dataset.sbp;g.placed=g.placed.filter(function(x){return x!==id2});g.last=-1;sbRender();return}
    if(t.dataset.sbundo!=null){g.placed.pop();g.last=-1;sbRender();return}
    if(t.dataset.sbreset!=null){g.placed=[];g.last=-1;sbRender();return}
    if(t.dataset.sbhint!=null){
      var cur=sbText(g);if(g.ans.indexOf(cur)!==0){g.placed=[];cur=''}
      var need=null;
      g.tiles.forEach(function(x){if(need===null&&g.placed.indexOf(x.id)<0&&g.ans.substr(cur.length,x.t.length)===x.t)need=x.id});
      if(need!==null){g.placed.push(need);g.last=need;g.hint++;sbRender();if(g.placed.length===g.tiles.length)sbCheck()}
    }
  });
  /* ---------- Тоглоомын түвшин сонгогч ---------- */
  function renderPlLv(){
    var el=$('plLv');if(!el)return;var s=plLvSel();
    el.innerHTML=['0','1','2','3','4','5','6'].map(function(v){return '<button class="chip" type="button" data-pl="'+v+'" aria-pressed="'+(String(s)===v?'true':'false')+'">'+(v==='0'?esc(T('plLvAuto')):'HSK '+v)+'</button>'}).join('');
  }
  /* хариулсны дараа иероглиф · пиньин(тоны өнгөтэй) · утгыг харуулна */
  function revHtml(q){return '<span lang="zh">'+esc(q.h)+'</span> <span class="rvb">'+toneHtml(q.p||'')+' · '+esc(mn(q.m))+'</span>'}

  /* ---------- Пиньиний тон солих (тон таах тоглоомд зориулсан төөрөгдүүлэгч хариулт) ---------- */
  var TMARK={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù','ü':'ǖǘǚǜ'};
  function toneSyl(plain,t){
    if(!t)return plain;
    var idx=plain.indexOf('a');
    if(idx<0)idx=plain.indexOf('e');
    if(idx<0&&plain.indexOf('ou')>-1)idx=plain.indexOf('ou');
    if(idx<0){for(var k=plain.length-1;k>=0;k--){if('iouü'.indexOf(plain.charAt(k))>-1){idx=k;break}}}
    if(idx<0)return plain;
    var ch=plain.charAt(idx);
    return plain.slice(0,idx)+TMARK[ch][t-1]+plain.slice(idx+1);
  }
  /* py → {parts, syl:[{k,plain,tone}]} эсвэл null (слог тусгаарлаж чадахгүй бол) */
  function pyParse(py){
    var parts=String(py).normalize('NFC').split(/([A-Za-zÀ-ɏḿ]+)/),syl=[],bad=false;
    parts.forEach(function(p,k){
      if(k%2===0||bad)return;
      var pl=Array.from(p.toLowerCase()).map(function(c){return PY_TONE[c]||c}).join('').replace(/([jqxy])u(?=e|an|n|$)/g,'$1ü'),
          sg=(pl.length===p.length&&/^[a-zü]+$/.test(pl))?pySeg(pl):null;
      if(!sg||!sg.a.length){bad=true;return}
      var pos=0;
      sg.a.forEach(function(x){var L=x[0].length+x[1].length;syl.push({k:k,plain:pl.substr(pos,L),tone:toneOfStr(p.substr(pos,L))});pos+=L});
    });
    return bad||!syl.length?null:{parts:parts,syl:syl};
  }
  function pyBuild(ps,tones){
    var out=ps.parts.slice(),by={};
    ps.syl.forEach(function(s,i){(by[s.k]=by[s.k]||[]).push(toneSyl(s.plain,tones[i]))});
    Object.keys(by).forEach(function(k){
      var t=by[k].join(''),o=ps.parts[k];
      if(o.charAt(0)!==o.charAt(0).toLowerCase())t=t.charAt(0).toUpperCase()+t.slice(1);
      out[k]=t;
    });
    return out.join('');
  }
  function pyVariants(py){
    var ps=pyParse(py);if(!ps||ps.syl.length>3||ps.syl.every(function(s){return !s.tone}))return null;
    var base=ps.syl.map(function(s){return s.tone}),set={},list=[];
    function add(tones){var s=pyBuild(ps,tones);if(s!==py&&!set[s]){set[s]=1;list.push(s)}}
    ps.syl.forEach(function(s,i){
      if(!s.tone)return;
      for(var t=1;t<=4;t++){if(t!==s.tone){var a=base.slice();a[i]=t;add(a)}}
    });
    if(ps.syl.length>1){
      var tries=0;
      while(list.length<6&&tries++<30){var b=base.map(function(t){return t?1+Math.floor(Math.random()*4):0});add(b)}
    }
    return list.length>=3?shuf(list).slice(0,3):null;
  }

  /* ---------- 🎼 Тон таах ---------- */
  function tnPool(P){
    var pool=shuf(P.all.filter(function(w){return w.p&&w.m})),out=[],n=0;
    for(var i=0;i<pool.length&&out.length<10&&n<600;i++,n++){
      var v=pyVariants(pool[i].p);
      if(v)out.push({h:pool[i].h,p:pool[i].p,m:pool[i].m,v:v});
    }
    return out;
  }
  function tnStart(q){
    GM.q=q;GM.lock=0;
    $('plPrompt').innerHTML='<span lang="zh">'+esc(q.h)+'</span><div class="sb-tr" style="font-weight:600;color:var(--muted)">'+esc(mn(q.m))+'</div><button class="btn ghost small" type="button" data-speak="'+esc(q.h)+'" aria-label="🔊">🔊</button>';
    $('plOpts').innerHTML=shuf([q.p].concat(q.v)).map(function(o){return '<button class="btn ghost" type="button" data-topt="'+esc(o)+'">'+esc(o)+'</button>'}).join('');
    try{speak(q.h)}catch(e){}
  }

  /* ---------- ✏️ Хоосон нөхөх ---------- */
  function clPool(){
    var X=(window.DATA&&DATA.EXD)||{};
    function build(lvs){
      var L={},byLen={},out=[];
      hskPool().forEach(function(x){L[x.h]=x;if(lvs.indexOf(x.l)>-1&&hM(x.h))(byLen[x.h.length]=byLen[x.h.length]||[]).push(x)});
      Object.keys(X).forEach(function(h){
        var x=L[h];
        if(x&&lvs.indexOf(x.l)>-1&&X[h]&&X[h][0]&&X[h][0].indexOf(h)>-1&&hM(h))out.push({h:h,p:hP(h,x.p),m:hM(h),z:X[h][0],zt:X[h][1],l:x.l});
      });
      out=shuf(out).slice(0,8);
      var all=[].concat.apply([],Object.keys(byLen).map(function(k){return byLen[k]}));
      out.forEach(function(q){
        var same=byLen[q.h.length]||[],opts=[q.h],t=0;
        while(opts.length<4&&t++<60){var r=(same.length>4?same:all)[Math.floor(Math.random()*(same.length>4?same:all).length)];if(r&&opts.indexOf(r.h)<0&&q.z.indexOf(r.h)<0)opts.push(r.h)}
        q.opts=opts;
      });
      return out.filter(function(q){return q.opts.length===4});
    }
    var r=build(gLevels());
    return r.length>=4?r:build([1,2,3,4,5,6]);
  }
  function clStart(q){
    GM.q=q;GM.lock=0;
    $('plPrompt').innerHTML='<div lang="zh" style="font-size:1.7rem;line-height:1.5;font-weight:700">'+esc(q.z.replace(q.h,'＿＿'))+'</div><div class="sb-tr" style="font-weight:600;color:var(--muted)">'+esc(q.zt||'')+'</div>';
    $('plOpts').innerHTML=shuf(q.opts).map(function(o){return '<button class="btn ghost" type="button" data-opt="'+esc(o)+'" lang="zh">'+esc(o)+'</button>'}).join('');
  }

  /* ---------- 🃏 Хос олох (санах ойн тоглоом) ---------- */
  function mcPool(P){
    var base=P.mine.length>=12?P.mine:P.all,seenH={},seenM={},out=[];
    gSelect(base,base.length).forEach(function(w){
      var m=mn(w.m);
      if(out.length>=12||!w.h||!m||seenH[w.h]||seenM[m]||m.length>28)return;
      seenH[w.h]=1;seenM[m]=1;out.push(w);
    });
    return out;
  }
  function mcStart(round){
    var cards=[];
    round.forEach(function(w){cards.push({id:w.h,t:'h',w:w});cards.push({id:w.h,t:'m',w:w})});
    GM.mc={cards:shuf(cards),open:[],done:0,moves:0,lock:0};GM.lock=0;
    mcRender();
  }
  function mcRender(){
    var g=GM&&GM.mc;if(!g)return;
    $('plPrompt').innerHTML='<span class="sb-tr">'+esc(T('mcHint'))+' · '+esc(T('mcMoves'))+': '+g.moves+'</span>';
    $('plOpts').innerHTML='<div class="mgrid">'+g.cards.map(function(c,i){
      var on=c.open||c.ok;
      return '<button type="button" class="mc'+(c.ok?' ok':c.open?' on':'')+(c.bad?' bad':'')+'" data-mc="'+i+'"'+(c.t==='h'?' lang="zh"':'')+'>'+(on?(c.t==='h'?'<span class="mh">'+esc(c.w.h)+'</span>':'<span class="mm">'+esc(mn(c.w.m))+'</span>'):'<span class="mq">?</span>')+'</button>';
    }).join('')+'</div>';
  }

  document.addEventListener('click',function(e){
    var t=e.target;if(!t||!t.closest)return;
    var pl=t.closest('[data-pl]');
    if(pl){lset('hsk-pl',pl.dataset.pl);renderPlLv();return}
    var g=GM;if(!g)return;
    /* Идэвхтэй санах: утгыг хараад ханзыг өөрөө бичнэ. */
    var typeCheck=t.closest('[data-typecheck]');
    if(typeCheck&&g.mode==='type'&&!g.lock){
      var typed=$('plTypeInput'),answer=typed?typed.value.normalize('NFC').replace(/[\s，。！？、,.!?]/g,''):'';
      var expected=String(g.q.h||'').normalize('NFC').replace(/\s/g,'');
      g.lock=1;
      var ok=!!answer&&answer===expected;
      if(ok){
        g.ok++;g.earned+=10;gCorrect(g.q);cmb(true);
        $('plBuilt').style.color='var(--ok)';$('plBuilt').innerHTML=revHtml(g.q);
        $('plScore').textContent=scoreTxt();
        setTimeout(function(){if(GM!==g)return;g.lock=0;g.i++;nextQ()},1000);
      }else{
        gMiss(g.q);srsGrade(g.q.h,0);cmb(false);
        $('plBuilt').style.color='var(--bad)';$('plBuilt').innerHTML='✗ '+revHtml(g.q);
        $('plScore').textContent=scoreTxt();holdNext(g);
      }
      return;
    }
    /* Тон таах */
    var to=t.closest('[data-topt]');
    if(to&&g.mode==='tone'&&!g.lock){
      g.lock=1;var ok=to.dataset.topt===g.q.p;
      document.querySelectorAll('#plOpts [data-topt]').forEach(function(x){if(x.dataset.topt===g.q.p){x.style.background='var(--ok)';x.style.color='#fff'}});
      if(!ok){to.style.background='var(--bad)';to.style.color='#fff'}
      to.classList.add(ok?'gpop':'gshake');
      if(ok){g.ok++;gCorrect(g.q)}else{gMiss(g.q);srsGrade(g.q.h,0)}
      cmb(ok);$('plScore').textContent=scoreTxt();if(ok&&g.combo>=3&&g.combo%3===0)fxTone([784,988]);
      $('plBuilt').style.color='';$('plBuilt').innerHTML=revHtml(g.q);
      if(!ok){holdNext(g);return}
      setTimeout(function(){if(GM!==g)return;g.lock=0;g.i++;nextQ()},1100);
      return;
    }
    /* Хос олох */
    var mc=t.closest('[data-mc]');
    if(mc&&g.mode==='match'&&g.mc&&!g.mc.lock){
      var m=g.mc,c=m.cards[+mc.dataset.mc];
      if(!c||c.ok||c.open)return;
      c.open=true;m.open.push(+mc.dataset.mc);
      if(c.t==='h'){try{speak(c.w.h)}catch(err){}}
      if(m.open.length===2){
        m.moves++;
        var a=m.cards[m.open[0]],b=m.cards[m.open[1]];
        if(a.id===b.id&&a.t!==b.t){
          a.ok=b.ok=true;a.open=b.open=false;m.open=[];m.done++;g.ok++;cmb(true);
          gCorrect(a.w);fxTone([659,880]);
          mcRender();$('plScore').textContent=scoreTxt();
          if(m.done===m.cards.length/2){
            setTimeout(function(){if(GM!==g)return;g.i++;nextQ()},1000);
          }
        }else{
          gMiss(a.w);srsGrade(a.w.h,0);gMiss(b.w);srsGrade(b.w.h,0);cmb(false);
          m.lock=1;a.bad=b.bad=true;mcRender();
          setTimeout(function(){if(GM!==g)return;a.open=b.open=false;a.bad=b.bad=false;m.open=[];m.lock=0;mcRender()},850);
        }
        return;
      }
      mcRender();
    }
  });


  /* ---------- 🧩 Ханзны эвлүүлэг: утгыг хараад ханзны хэсгүүдийг зөв дарааллаар байрлуулах ---------- */
  function scrambleStart(q){
    var chars=Array.from(String(q.h||''));
    if(chars.length<2){GM.i++;nextQ();return}
    var tiles=chars.map(function(t,id){return {id:id,t:t}}),mixed=shuf(tiles.slice()),tries=0;
    while(tries++<8&&mixed.map(function(x){return x.t}).join('')===q.h)mixed=shuf(tiles.slice());
    GM.q=q;GM.lock=0;GM.scramble={tiles:mixed,placed:[],state:''};
    $('plPrompt').innerHTML='<div class="sb-tr">'+esc(mn(q.m))+'</div><div class="sc-sub">'+esc(q.p||'')+'</div>';
    scrambleRender();
  }
  function scrambleRender(){
    var g=GM&&GM.scramble;if(!g)return;
    var used={},by={},disabled=GM.lock?' disabled':'';
    g.tiles.forEach(function(x){by[x.id]=x});
    g.placed.forEach(function(id){used[id]=1});
    var answer=g.placed.length?g.placed.map(function(id){return '<button type="button" class="sc-tile placed" data-sc-remove="'+id+'" lang="zh"'+disabled+'>'+esc(by[id].t)+'</button>'}).join(''):'<span class="sc-placeholder">'+esc(T('scTap'))+'</span>';
    var bank=g.tiles.map(function(x){return used[x.id]?'<span class="sc-tile ghost" aria-hidden="true">'+esc(x.t)+'</span>':'<button type="button" class="sc-tile" data-sc-tile="'+x.id+'" lang="zh"'+disabled+'>'+esc(x.t)+'</button>'}).join('');
    $('plOpts').innerHTML='<div class="sc-board"><div class="sc-answer" lang="zh">'+answer+'</div><div class="sc-bank">'+bank+'</div><div class="sc-actions"><button type="button" class="btn ghost small" data-sc-undo="1"'+disabled+'>'+esc(T('scUndo'))+'</button><button type="button" class="btn ghost small" data-sc-reset="1"'+disabled+'>'+esc(T('scReset'))+'</button><button type="button" class="btn small" data-sc-check="1"'+disabled+'>'+esc(T('scCheck'))+'</button></div></div>';
  }
  function scrambleCheck(){
    var g=GM,sc=g&&g.scramble;if(!sc||g.lock)return;
    if(sc.placed.length!==sc.tiles.length){$('plBuilt').textContent=T('scIncomplete');return}
    var by={};sc.tiles.forEach(function(x){by[x.id]=x});
    var answer=sc.placed.map(function(id){return by[id].t}).join(''),ok=answer===g.q.h;
    g.lock=1;sc.state=ok?'ok':'no';cmb(ok);
    $('plBuilt').style.color=ok?'var(--ok)':'var(--bad)';
    $('plBuilt').innerHTML=(ok?'✓ ':'✗ ')+revHtml(g.q);
    if(ok){
      g.ok++;gCorrect(g.q);$('plScore').textContent=scoreTxt();
      try{speak(g.q.h)}catch(e){}
      setTimeout(function(){if(GM!==g)return;g.lock=0;g.i++;nextQ()},1000);
    }else{
      gMiss(g.q);srsGrade(g.q.h,0);$('plScore').textContent=scoreTxt();holdNext(g);
    }
    scrambleRender();
  }
  document.addEventListener('click',function(e){
    var g=GM;if(!g||g.mode!=='scramble'||!g.scramble||g.lock||!e.target.closest)return;
    var b=e.target.closest('[data-sc-tile],[data-sc-remove],[data-sc-undo],[data-sc-reset],[data-sc-check]');
    if(!b)return;
    if(b.hasAttribute('data-sc-tile')){
      var id=+b.dataset.scTile;if(g.scramble.placed.indexOf(id)<0)g.scramble.placed.push(id);
      scrambleRender();if(g.scramble.placed.length===g.scramble.tiles.length)scrambleCheck();return;
    }
    if(b.hasAttribute('data-sc-remove')){var rid=+b.dataset.scRemove;g.scramble.placed=g.scramble.placed.filter(function(x){return x!==rid});scrambleRender();return}
    if(b.hasAttribute('data-sc-undo')){g.scramble.placed.pop();scrambleRender();return}
    if(b.hasAttribute('data-sc-reset')){g.scramble.placed=[];$('plBuilt').textContent='';scrambleRender();return}
    if(b.hasAttribute('data-sc-check')){scrambleCheck();return}
  });

  /* тоглоомын цэсийн товчнуудыг «дүрс + нэр» тайл болгоно */
  function decorateMenu(){
    try{document.querySelectorAll('#plMenu [data-game]').forEach(function(b){
      var m=/^(\p{Extended_Pictographic}️?)\s*([\s\S]*)$/u.exec(b.textContent||'');
      if(!m)return;
      b.textContent='';
      var a=document.createElement('span');a.className='gi';a.textContent=m[1];
      var c=document.createElement('span');c.textContent=m[2];
      b.appendChild(a);b.appendChild(c);
    })}catch(err){}
  }
