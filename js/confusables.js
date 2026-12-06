/* Confusable-words trainer: fill the blank with 的/得/地, 在/再, 不/没 ... + cheat sheet.
   Self-contained: reads data/confusables.json on demand, keeps only a tiny weak-spot counter
   in localStorage ("hsk-confusable-weak"). It does not touch profile, SRS, auth or Supabase data. */
(function(){
  'use strict';
  var root=document.getElementById('confusableCard');
  if(!root)return;
  var N=10,WEAK_KEY='hsk-confusable-weak',DATA=null,loading=false,state=null;
  var C={
    mn:{k:'АНДУУРДАГ ҮГС',t:'的 得 地 · 在 再 · 不 没',intro:'Төстэй мэт санагддаг үгсийг өгүүлбэр дотор нь ялгаж сур. 10 өгүүлбэрийн хоосон зайг зөв үгээр бөглө.',start:'Дасгал эхлүүлэх',sheet:'Дүрмийн хүснэгт',back:'Буцах',q:'Хоосон зайд аль үг тохирох вэ?',yes:'Зөв!',no:'Буруу. Зөв хариулт:',also:'Мөн зөвшөөрөгдөнө:',picked:'Таны сонгосон',next:'Дараах',done:'Дууслаа',score:'Таны оноо',again:'Дахин оролдох',review:'Давтах дүрмүүд',perfect:'Алдаагүй! Маш сайн.',err:'Өгөгдөл ачаалж чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.',load:'Ачаалж байна…',ex:'Жишээ',foot:'Алдсан дүрмүүд дараагийн дасгалд илүү олон гарна.'},
    en:{k:'CONFUSABLE WORDS',t:'的 得 地 · 在 再 · 不 没',intro:'Learn to tell look-alike words apart inside real sentences. Fill the blank in 10 sentences.',start:'Start practice',sheet:'Rule sheet',back:'Back',q:'Which word fits the blank?',yes:'Correct!',no:'Not quite. Correct answer:',also:'Also accepted:',picked:'You chose',next:'Next',done:'Finished',score:'Your score',again:'Try again',review:'Rules to review',perfect:'No mistakes! Excellent.',err:'Could not load the data. Check your connection and try again.',load:'Loading…',ex:'Example',foot:'Rules you miss will appear more often next time.'},
    ru:{k:'ПОХОЖИЕ СЛОВА',t:'的 得 地 · 在 再 · 不 没',intro:'Учитесь различать похожие слова в предложениях. Заполните пропуск в 10 предложениях.',start:'Начать',sheet:'Шпаргалка',back:'Назад',q:'Какое слово подходит?',yes:'Верно!',no:'Неверно. Правильно:',also:'Также допустимо:',picked:'Вы выбрали',next:'Далее',done:'Готово',score:'Ваш результат',again:'Ещё раз',review:'Правила для повторения',perfect:'Без ошибок! Отлично.',err:'Не удалось загрузить данные. Проверьте соединение и повторите.',load:'Загрузка…',ex:'Пример',foot:'Правила, в которых вы ошиблись, будут чаще появляться в следующий раз.'},
    ja:{k:'紛らわしい語',t:'的 得 地 · 在 再 · 不 没',intro:'似ている語を文の中で使い分ける練習です。10問の空欄を埋めましょう。',start:'練習を始める',sheet:'ルール一覧',back:'戻る',q:'空欄に入る語はどれですか？',yes:'正解！',no:'不正解。正解：',also:'他にも可：',picked:'あなたの選択',next:'次へ',done:'完了',score:'スコア',again:'もう一度',review:'復習するルール',perfect:'ノーミス！すばらしい。',err:'データを読み込めませんでした。接続を確認してもう一度お試しください。',load:'読み込み中…',ex:'例',foot:'間違えたルールは次回より多く出題されます。'}
  };
  function lang(){var v='mn';try{v=localStorage.getItem('hsk-lang')||document.documentElement.lang||'mn'}catch(e){}return C[v]?v:'mn'}
  function tr(k){return C[lang()][k]||C.mn[k]||k}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function rule(g){var d=DATA.groups[g]||{};return lang()==='mn'?d.mn:d.en}
  function meaning(it){return lang()==='mn'?it[4]:it[5]}
  function full(it,w){return it[1].replace('＿',w)}
  function weak(){try{return JSON.parse(localStorage.getItem(WEAK_KEY)||'{}')||{}}catch(e){return {}}}
  function saveWeak(w){try{localStorage.setItem(WEAK_KEY,JSON.stringify(w))}catch(e){}}
  function speak(text){
    if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window))return;
    try{window.speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(text);u.lang='zh-CN';u.rate=.82;window.speechSynthesis.speak(u)}catch(e){}
  }
  function load(cb){
    if(DATA){cb(true);return}
    if(loading)return;
    loading=true;root.innerHTML='<p class="guided-copy">'+esc(tr('load'))+'</p>';
    fetch('data/confusables.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(d){
      if(!d||!d.groups||!d.items||!d.items.length)throw new Error('bad data');
      DATA=d;loading=false;cb(true);
    }).catch(function(){loading=false;root.innerHTML='<p class="guided-copy">'+esc(tr('err'))+'</p><div class="guided-actions"><button class="btn" type="button" data-cf-intro>'+esc(tr('back'))+'</button></div>';bindIntro()});
  }
  function bindIntro(){var b=root.querySelector('[data-cf-intro]');if(b)b.addEventListener('click',intro)}
  function intro(){
    state=null;
    root.innerHTML='<div class="guided-head"><div><div class="guided-kicker">'+esc(tr('k'))+'</div><h3 lang="zh">'+esc(tr('t'))+'</h3></div><span class="guided-mark" lang="zh" aria-hidden="true">辨</span></div><p class="guided-copy">'+esc(tr('intro'))+'</p><div class="guided-actions"><button class="btn guided-start" type="button" data-cf-start>'+esc(tr('start'))+' <span aria-hidden="true">→</span></button><button class="btn" type="button" data-cf-sheet>'+esc(tr('sheet'))+'</button></div>';
    root.querySelector('[data-cf-start]').addEventListener('click',function(){load(begin)});
    root.querySelector('[data-cf-sheet]').addEventListener('click',function(){load(sheet)});
  }
  function pick(){
    var w=weak(),all=shuffle(DATA.items),hard=all.filter(function(it){return w[it[0]]>0}).slice(0,4),
        rest=all.filter(function(it){return hard.indexOf(it)<0}).slice(0,N-hard.length);
    return shuffle(hard.concat(rest));
  }
  function begin(){
    var q=pick();
    state={q:q,n:q.length,i:0,score:0,miss:[],checked:false,choice:null,opts:shuffle(q[0][2])};
    question();
  }
  function question(){
    var it=state.q[state.i],ok=[it[3]].concat(it[6]||[]),fb='',n=state.i+1;
    if(state.checked){
      var good=ok.indexOf(state.choice)>-1;
      fb='<div class="guided-feedback '+(good?'good':'bad')+'"><div>'+esc(good?tr('yes'):tr('no'))+' <b lang="zh">'+esc(full(it,it[3]))+'</b> <button class="btn" type="button" data-cf-say aria-label="Audio">🔊</button></div><div>'+esc(meaning(it))+'</div>';
      if(good&&state.choice!==it[3])fb+='<div>'+esc(tr('also'))+' <b lang="zh">'+esc(full(it,state.choice))+'</b></div>';
      if(!good)fb+='<div>'+esc(tr('picked'))+' <b lang="zh">'+esc(full(it,state.choice))+'</b> ✗</div>';
      fb+='<div class="guided-foot"><b lang="zh">'+esc(DATA.groups[it[0]].t)+'</b> — '+esc(rule(it[0]))+'</div></div>';
    }
    root.innerHTML='<div class="guided-progress"><span>'+esc(tr('k'))+'</span><b>'+n+'/'+state.n+'</b></div><div class="guided-track"><i style="width:'+(n/state.n*100)+'%"></i></div><p class="guided-copy">'+esc(tr('q'))+'</p><div class="guided-meaning"><span class="guided-hanzi" lang="zh">'+esc(it[1])+'</span></div><div class="guided-options">'+state.opts.map(function(m,k){
      return '<button class="guided-option" type="button" data-cf-opt="'+k+'"'+(state.checked?' disabled':'')+'><b lang="zh">'+esc(m)+'</b></button>';
    }).join('')+'</div>'+fb+(state.checked?'<button class="btn guided-start" type="button" data-cf-next>'+esc(tr('next'))+' →</button>':'');
    root.querySelectorAll('[data-cf-opt]').forEach(function(b){b.addEventListener('click',function(){
      if(state.checked)return;
      var m=state.opts[+b.dataset.cfOpt],good=ok.indexOf(m)>-1,w=weak();
      state.checked=true;state.choice=m;
      if(good){state.score++;if(w[it[0]]>0){w[it[0]]--;saveWeak(w)}}
      else{state.miss.push(it);w[it[0]]=(w[it[0]]||0)+1;saveWeak(w)}
      question();
      var nb=root.querySelector('[data-cf-next]');if(nb)nb.focus();
    })});
    var s=root.querySelector('[data-cf-say]');if(s)s.addEventListener('click',function(){speak(full(it,it[3]))});
    var nx=root.querySelector('[data-cf-next]');if(nx)nx.addEventListener('click',function(){
      state.i++;
      if(state.i>=state.n){finish();return}
      state.checked=false;state.choice=null;state.opts=shuffle(state.q[state.i][2]);question();
    });
  }
  function finish(){
    var seen={},list=state.miss.filter(function(it){if(seen[it[0]])return false;seen[it[0]]=1;return true});
    var rev=list.length?'<p class="guided-copy"><b>'+esc(tr('review'))+'</b></p>'+list.map(function(it){return '<div class="guided-feedback bad"><b lang="zh">'+esc(DATA.groups[it[0]].t)+'</b> — '+esc(rule(it[0]))+'</div>'}).join('')+'<p class="guided-foot">'+esc(tr('foot'))+'</p>':'<div class="guided-feedback good">'+esc(tr('perfect'))+'</div>';
    root.innerHTML='<div class="guided-kicker">'+esc(tr('done'))+'</div><h3>'+esc(tr('score'))+'</h3><div class="guided-score">'+state.score+'<small>/ '+state.n+'</small></div>'+rev+'<div class="guided-actions"><button class="btn guided-start" type="button" data-cf-again>'+esc(tr('again'))+'</button><button class="btn" type="button" data-cf-sheet>'+esc(tr('sheet'))+'</button><button class="btn" type="button" data-cf-intro>'+esc(tr('back'))+'</button></div>';
    root.querySelector('[data-cf-again]').addEventListener('click',begin);
    root.querySelector('[data-cf-sheet]').addEventListener('click',function(){sheet()});
    bindIntro();
  }
  function sheet(){
    var html='<div class="guided-head"><div><div class="guided-kicker">'+esc(tr('k'))+'</div><h3>'+esc(tr('sheet'))+'</h3></div><button class="btn" type="button" data-cf-intro>'+esc(tr('back'))+'</button></div>';
    Object.keys(DATA.groups).forEach(function(g){
      var it=DATA.items.filter(function(x){return x[0]===g})[0];
      html+='<div class="guided-feedback"><div><b class="guided-hanzi" lang="zh">'+esc(DATA.groups[g].t)+'</b></div><div>'+esc(rule(g))+'</div>'+(it?'<div class="guided-foot">'+esc(tr('ex'))+': <span lang="zh">'+esc(full(it,it[3]))+'</span> — '+esc(meaning(it))+'</div>':'')+'</div>';
    });
    root.innerHTML=html;bindIntro();
  }
  root.hidden=false;
  intro();
})();
