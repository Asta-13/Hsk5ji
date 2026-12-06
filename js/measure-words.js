/* Measure-word (量词) trainer: multiple-choice practice + cheat sheet.
   Self-contained: reads data/measure-words.json on demand, keeps only a tiny weak-spot counter
   in localStorage ("hsk-measure-weak"). It does not touch profile, SRS, auth or Supabase data. */
(function(){
  'use strict';
  var root=document.getElementById('measureCard');
  if(!root)return;
  var N=10,WEAK_KEY='hsk-measure-weak',DATA=null,loading=false,state=null;
  var C={
    mn:{k:'ХЭМЖИХ ҮГ · 量词',t:'Хэмжих үгийн дасгал',intro:'Хятад хэлэнд тоо ба нэр үгийн хооронд хэмжих үг заавал орно: 一本书, 一杯茶. Зөв хэмжих үгийг 10 асуултаар бататгаарай.',start:'Дасгал эхлүүлэх',sheet:'Хэмжих үгийн хүснэгт',back:'Буцах',q:'Аль хэмжих үг тохирох вэ?',yes:'Зөв!',no:'Буруу. Зөв хариулт:',also:'Мөн зөвшөөрөгдөнө:',picked:'Таны сонгосон',next:'Дараах',done:'Дууслаа',score:'Таны оноо',again:'Дахин оролдох',review:'Давтах хэмжих үгс',perfect:'Алдаагүй! Маш сайн.',err:'Өгөгдөл ачаалж чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.',load:'Ачаалж байна…',ex:'Жишээ',foot:'Алдсан хэмжих үгс дараагийн дасгалд илүү олон гарна.'},
    en:{k:'MEASURE WORDS · 量词',t:'Measure-word trainer',intro:'In Chinese a measure word goes between a number and a noun: 一本书, 一杯茶. Practise picking the right one in 10 questions.',start:'Start practice',sheet:'Cheat sheet',back:'Back',q:'Which measure word fits?',yes:'Correct!',no:'Not quite. Correct answer:',also:'Also accepted:',picked:'You chose',next:'Next',done:'Finished',score:'Your score',again:'Try again',review:'Measure words to review',perfect:'No mistakes! Excellent.',err:'Could not load the data. Check your connection and try again.',load:'Loading…',ex:'Examples',foot:'Measure words you miss will appear more often next time.'},
    ru:{k:'СЧЁТНЫЕ СЛОВА · 量词',t:'Тренажёр счётных слов',intro:'В китайском между числом и существительным стоит счётное слово: 一本书, 一杯茶. Потренируйтесь выбирать нужное за 10 вопросов.',start:'Начать',sheet:'Шпаргалка',back:'Назад',q:'Какое счётное слово подходит?',yes:'Верно!',no:'Неверно. Правильно:',also:'Также допустимо:',picked:'Вы выбрали',next:'Далее',done:'Готово',score:'Ваш результат',again:'Ещё раз',review:'Слова для повторения',perfect:'Без ошибок! Отлично.',err:'Не удалось загрузить данные. Проверьте соединение и повторите.',load:'Загрузка…',ex:'Примеры',foot:'Слова, в которых вы ошиблись, будут чаще появляться в следующий раз.'},
    ja:{k:'量詞 · MEASURE WORDS',t:'量詞トレーナー',intro:'中国語では数字と名詞の間に量詞を入れます：一本书、一杯茶。10問で正しい量詞を選ぶ練習をしましょう。',start:'練習を始める',sheet:'量詞一覧',back:'戻る',q:'どの量詞が合いますか？',yes:'正解！',no:'不正解。正解：',also:'他にも使えます：',picked:'あなたの選択',next:'次へ',done:'完了',score:'スコア',again:'もう一度',review:'復習する量詞',perfect:'ノーミス！すばらしい。',err:'データを読み込めませんでした。接続を確認してもう一度お試しください。',load:'読み込み中…',ex:'例',foot:'間違えた量詞は次回より多く出題されます。'}
  };
  function lang(){var v='mn';try{v=localStorage.getItem('hsk-lang')||document.documentElement.lang||'mn'}catch(e){}return C[v]?v:'mn'}
  function tr(k){return C[lang()][k]||C.mn[k]||k}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function rule(m){var d=DATA.measures[m]||{};return lang()==='mn'?d.mn:d.en}
  function noun(it){return lang()==='mn'?it[2]:it[3]}
  /* tone of the first syllable: 1-4, 0 = neutral */
  function toneOf(p){
    var s=String(p||'').toLowerCase(),g=['āēīōūǖ','áéíóúǘ','ǎěǐǒǔǚ','àèìòùǜ'];
    for(var i=0;i<s.length;i++)for(var t=0;t<4;t++)if(g[t].indexOf(s.charAt(i))>-1)return t+1;
    return 0;
  }
  /* 一 changes tone before a measure word: yí before 4th tone, yì otherwise */
  function phrase(it,m){
    var mp=DATA.measures[m].p,yi=toneOf(mp)===4?'yí':'yì';
    return {zh:'一'+m+it[0],py:yi+' '+mp+' '+it[1]};
  }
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
    fetch('data/measure-words.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(d){
      if(!d||!d.measures||!d.items||!d.items.length)throw new Error('bad data');
      DATA=d;loading=false;cb(true);
    }).catch(function(){loading=false;root.innerHTML='<p class="guided-copy">'+esc(tr('err'))+'</p><div class="guided-actions"><button class="btn" type="button" data-mw-intro>'+esc(tr('back'))+'</button></div>';bindIntro()});
  }
  function bindIntro(){var b=root.querySelector('[data-mw-intro]');if(b)b.addEventListener('click',intro)}
  function intro(){
    state=null;
    root.innerHTML='<div class="guided-head"><div><div class="guided-kicker">'+esc(tr('k'))+'</div><h3>'+esc(tr('t'))+'</h3></div><span class="guided-mark" lang="zh" aria-hidden="true">量</span></div><p class="guided-copy">'+esc(tr('intro'))+'</p><div class="guided-actions"><button class="btn guided-start" type="button" data-mw-start>'+esc(tr('start'))+' <span aria-hidden="true">→</span></button><button class="btn" type="button" data-mw-sheet>'+esc(tr('sheet'))+'</button></div>';
    root.querySelector('[data-mw-start]').addEventListener('click',function(){load(begin)});
    root.querySelector('[data-mw-sheet]').addEventListener('click',function(){load(sheet)});
  }
  function pick(){
    var w=weak(),all=shuffle(DATA.items),hard=all.filter(function(it){return w[it[4]]>0}).slice(0,4),
        rest=all.filter(function(it){return hard.indexOf(it)<0}).slice(0,N-hard.length);
    return shuffle(hard.concat(rest));
  }
  function options(it){
    var ok=[it[4]].concat(it[5]||[]),pool=Object.keys(DATA.measures).filter(function(m){return m!=='个'&&ok.indexOf(m)<0});
    return shuffle([it[4]].concat(shuffle(pool).slice(0,3)));
  }
  function begin(){
    var q=pick();
    state={q:q,i:0,score:0,miss:[],checked:false,choice:null,opts:options(q[0])};
    question();
  }
  function question(){
    var it=state.q[state.i],ok=[it[4]].concat(it[5]||[]),fb='',n=state.i+1;
    if(state.checked){
      var good=ok.indexOf(state.choice)>-1,ph=phrase(it,it[4]);
      fb='<div class="guided-feedback '+(good?'good':'bad')+'"><div>'+esc(good?tr('yes'):tr('no'))+' <b lang="zh">'+esc(ph.zh)+'</b> <span>'+esc(ph.py)+'</span> <button class="btn" type="button" data-mw-say aria-label="Audio">🔊</button></div>';
      if(good&&state.choice!==it[4])fb+='<div>'+esc(tr('also'))+' <b lang="zh">'+esc(phrase(it,state.choice).zh)+'</b>; <b lang="zh">'+esc(ph.zh)+'</b></div>';
      fb+='<div><b lang="zh">'+esc(it[4])+'</b> — '+esc(rule(it[4]))+'</div>';
      if(!good)fb+='<div>'+esc(tr('picked'))+' <b lang="zh">'+esc(state.choice)+'</b> — '+esc(rule(state.choice))+'</div>';
      fb+='</div>';
    }
    root.innerHTML='<div class="guided-progress"><span>'+esc(tr('k'))+'</span><b>'+n+'/'+N+'</b></div><div class="guided-track"><i style="width:'+(n/N*100)+'%"></i></div><p class="guided-copy">'+esc(tr('q'))+'</p><div class="guided-meaning"><span class="guided-hanzi" lang="zh">一 ＿ '+esc(it[0])+'</span><br><span>'+esc(it[1])+' · '+esc(noun(it))+'</span></div><div class="guided-options">'+state.opts.map(function(m,k){
      return '<button class="guided-option" type="button" data-mw-opt="'+k+'"'+(state.checked?' disabled':'')+'><b lang="zh">'+esc(m)+'</b> <small>'+esc(DATA.measures[m].p)+'</small></button>';
    }).join('')+'</div>'+fb+(state.checked?'<button class="btn guided-start" type="button" data-mw-next>'+esc(tr('next'))+' →</button>':'');
    root.querySelectorAll('[data-mw-opt]').forEach(function(b){b.addEventListener('click',function(){
      if(state.checked)return;
      var m=state.opts[+b.dataset.mwOpt],good=ok.indexOf(m)>-1,w=weak();
      state.checked=true;state.choice=m;
      if(good){state.score++;if(w[it[4]]>0){w[it[4]]--;saveWeak(w)}}
      else{state.miss.push({it:it,m:m});w[it[4]]=(w[it[4]]||0)+1;saveWeak(w)}
      question();
      var nb=root.querySelector('[data-mw-next]');if(nb)nb.focus();
    })});
    var s=root.querySelector('[data-mw-say]');if(s)s.addEventListener('click',function(){speak(phrase(it,it[4]).zh)});
    var nx=root.querySelector('[data-mw-next]');if(nx)nx.addEventListener('click',function(){
      state.i++;
      if(state.i>=N){finish();return}
      state.checked=false;state.choice=null;state.opts=options(state.q[state.i]);question();
    });
  }
  function finish(){
    var seen={},list=state.miss.filter(function(x){if(seen[x.it[4]])return false;seen[x.it[4]]=1;return true});
    var rev=list.length?'<p class="guided-copy"><b>'+esc(tr('review'))+'</b></p>'+list.map(function(x){var m=x.it[4];return '<div class="guided-feedback bad"><b lang="zh">'+esc(m)+'</b> '+esc(DATA.measures[m].p)+' — '+esc(rule(m))+'</div>'}).join('')+'<p class="guided-foot">'+esc(tr('foot'))+'</p>':'<div class="guided-feedback good">'+esc(tr('perfect'))+'</div>';
    root.innerHTML='<div class="guided-kicker">'+esc(tr('done'))+'</div><h3>'+esc(tr('score'))+'</h3><div class="guided-score">'+state.score+'<small>/ '+N+'</small></div>'+rev+'<div class="guided-actions"><button class="btn guided-start" type="button" data-mw-again>'+esc(tr('again'))+'</button><button class="btn" type="button" data-mw-sheet>'+esc(tr('sheet'))+'</button><button class="btn" type="button" data-mw-intro>'+esc(tr('back'))+'</button></div>';
    root.querySelector('[data-mw-again]').addEventListener('click',begin);
    root.querySelector('[data-mw-sheet]').addEventListener('click',function(){sheet()});
    bindIntro();
  }
  function sheet(){
    var ms=Object.keys(DATA.measures),html='<div class="guided-head"><div><div class="guided-kicker">'+esc(tr('k'))+'</div><h3>'+esc(tr('sheet'))+'</h3></div><button class="btn" type="button" data-mw-intro>'+esc(tr('back'))+'</button></div>';
    ms.forEach(function(m){
      var ex=DATA.items.filter(function(it){return it[4]===m}).slice(0,4).map(function(it){return '<span lang="zh">'+esc(it[0])+'</span> '+esc(noun(it))}).join(' · ');
      html+='<div class="guided-feedback"><div><b class="guided-hanzi" lang="zh">'+esc(m)+'</b> <span>'+esc(DATA.measures[m].p)+'</span></div><div>'+esc(rule(m))+'</div><div class="guided-foot">'+esc(tr('ex'))+': '+ex+'</div></div>';
    });
    root.innerHTML=html;bindIntro();
  }
  root.hidden=false;
  intro();
})();
