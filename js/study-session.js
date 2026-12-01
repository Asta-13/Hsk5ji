/* Guided daily HSK session: active recall + listening, using bundled vocabulary only. */
(function(){
  'use strict';
  var root=null,mounted=false,state=null;
  var C={
    mn:{k:'ӨДӨР ТУТМЫН БЭЛТГЭЛ',t:'10 минутын ухаалаг бэлтгэл',intro:'5 үгийг утгаар нь санаж бичээд, 3 сонсголын асуултаар бататгаарай.',start:'Бэлтгэл эхлүүлэх',r:'1-р хэсэг · Санаж бичих',l:'2-р хэсэг · Сонсголоор таних',meaning:'Энэ утгад тохирох хятад үгийг бичээрэй:',ph:'Ханз бичнэ үү…',check:'Шалгах',next:'Дараагийнх',yes:'Зөв байна!',no:'Одоохондоо буруу байна. Зөв хариулт:',listen:'Дууг сонсоод зөв утгыг сонгоорой.',play:'🔊 Дахин сонсох',noAudio:'Энэ төхөөрөмжид хятад дуу хоолой алга байна. Сонголтоо үргэлжлүүлж болно.',done:'Бэлтгэл дууслаа!',score:'Таны үр дүн',rs:'Санаж бичих',ls:'Сонсгол',time:'Зарцуулсан хугацаа',retry:'Өнөөдрийн бэлтгэлийг дахин хийх',vocab:'Үгийн сан руу орох',foot:'Энэ үр дүн зөвхөн тухайн дасгалын хугацаанд тооцогдоно; профайлд хадгалахгүй.',empty:'Энэ түвшний үгийн өгөгдөл ачаалагдсангүй.'},
    en:{k:'DAILY PRACTICE',t:'10-minute guided session',intro:'Recall 5 words from their meanings, then reinforce them with 3 listening questions.',start:'Start session',r:'Part 1 · Active recall',l:'Part 2 · Listening',meaning:'Type the Chinese word for this meaning:',ph:'Type the Hanzi…',check:'Check answer',next:'Next',yes:'Correct!',no:'Not quite. The correct answer is:',listen:'Listen and choose the correct meaning.',play:'🔊 Play again',noAudio:'Chinese speech is unavailable on this device. You can still answer the choices.',done:'Session complete!',score:'Your result',rs:'Recall',ls:'Listening',time:'Time spent',retry:'Repeat today’s session',vocab:'Open vocabulary',foot:'This result is temporary and is not saved to your profile.',empty:'Vocabulary data for this level is not available.'},
    ru:{k:'ЕЖЕДНЕВНАЯ ПРАКТИКА',t:'План занятия на 10 минут',intro:'Вспомните 5 слов по значению, затем закрепите их 3 заданиями на аудирование.',start:'Начать занятие',r:'Часть 1 · Вспоминание',l:'Часть 2 · Аудирование',meaning:'Напишите китайское слово с этим значением:',ph:'Введите иероглифы…',check:'Проверить',next:'Далее',yes:'Верно!',no:'Пока неверно. Правильный ответ:',listen:'Прослушайте и выберите правильное значение.',play:'🔊 Повторить',noAudio:'На устройстве недоступен китайский голос. Можно продолжить с вариантами.',done:'Занятие завершено!',score:'Ваш результат',rs:'Вспоминание',ls:'Аудирование',time:'Затраченное время',retry:'Повторить сегодняшнее занятие',vocab:'Открыть словарь',foot:'Результат временный и не сохраняется в профиле.',empty:'Данные словаря этого уровня не загружены.'},
    ja:{k:'毎日の練習',t:'10分間のガイド学習',intro:'意味から5語を思い出して入力し、3問のリスニングで定着させましょう。',start:'学習を始める',r:'パート1 · 思い出して入力',l:'パート2 · リスニング',meaning:'この意味に合う中国語を入力してください：',ph:'漢字を入力…',check:'答えを確認',next:'次へ',yes:'正解です！',no:'残念。正しい答え：',listen:'音声を聞いて正しい意味を選んでください。',play:'🔊 もう一度聞く',noAudio:'この端末では中国語音声を利用できません。選択問題は続けられます。',done:'学習完了！',score:'結果',rs:'想起',ls:'リスニング',time:'学習時間',retry:'今日の学習をもう一度',vocab:'単語帳を開く',foot:'この結果は一時的なもので、プロフィールには保存されません。',empty:'このレベルの単語データを読み込めませんでした。'}
  };
  function language(){var v='mn';try{v=localStorage.getItem('hsk-lang')||document.documentElement.lang||'mn'}catch(e){}return C[v]?v:'mn'}
  function tr(k){return C[language()][k]||C.mn[k]||k}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function level(){var e=document.getElementById('lvTitle'),m=e&&e.textContent.match(/HSK\s*([1-6])/i);return m?m[1]:'1'}
  function day(){var d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
  function meanings(raw){var o={};String(raw||'').split('|').forEach(function(x){var i=x.indexOf('=');if(i>0){var h=x.slice(0,i).trim(),m=x.slice(i+1).trim();if(h&&m)o[h]=m}});return o}
  function rows(){
    var d=window.DATA||{},raw=d.HSKRAW||{},mn=meanings(d.HSKMN_RAW),lv=level(),a=[];
    String(raw[lv]||'').split(',').forEach(function(x){var p=x.trim().split('|'),h=p[0];if(h&&p[1]&&mn[h])a.push({h:h,p:p.slice(1).join('|'),m:mn[h]})});
    if(a.length<4)Object.keys(raw).forEach(function(k){if(k===lv)return;String(raw[k]||'').split(',').forEach(function(x){var p=x.trim().split('|'),h=p[0];if(h&&p[1]&&mn[h]&&!a.some(function(w){return w.h===h}))a.push({h:h,p:p.slice(1).join('|'),m:mn[h]})})});
    return a;
  }
  function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function mount(){if(mounted||!root||!window.DATA||!window.DATA.HSKRAW)return;mounted=true;root.hidden=false;intro()}
  function intro(){root.innerHTML='<div class="guided-head"><div><div class="guided-kicker">'+esc(tr('k'))+'</div><h3>'+esc(tr('t'))+'</h3></div><span class="guided-mark" aria-hidden="true">✦</span></div><p class="guided-copy">'+esc(tr('intro'))+'</p><button class="btn guided-start" type="button" data-start>'+esc(tr('start'))+' <span aria-hidden="true">→</span></button><p class="guided-foot">HSK '+esc(level())+' · 5 recall + 3 listening · Offline-friendly</p>';root.querySelector('[data-start]').addEventListener('click',begin)}
  function begin(){
    var all=rows();if(all.length<4){root.textContent=tr('empty');return}
    var first=day()%all.length,words=[];for(var i=0;i<5;i++)words.push(all[(first+i)%all.length]);
    state={all:all,words:words,stage:'recall',i:0,r:0,l:0,checked:false,start:Date.now(),q:null};
    render();
  }
  function progress(){return state.stage==='recall'?state.i+1:5+state.i+1}
  function listenQ(){var w=state.words[state.i%5],wrong=shuffle(state.all.filter(function(x){return x.h!==w.h&&x.m!==w.m})).slice(0,3);state.q={w:w,opts:shuffle([w].concat(wrong))}}
  function speak(){
    if(!state.q)return;
    if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window)){var n=root.querySelector('[data-audio-note]');if(n)n.textContent=tr('noAudio');return}
    try{window.speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(state.q.w.h);u.lang='zh-CN';u.rate=.82;window.speechSynthesis.speak(u)}catch(e){}
  }
  function render(){if(state.stage==='recall')recall();else if(state.stage==='listen')listening();else finish()}
  function recall(){
    var w=state.words[state.i],feedback='';
    if(state.checked)feedback='<div class="guided-feedback '+(state.ok?'good':'bad')+'">'+esc(state.ok?tr('yes'):tr('no'))+' <b lang="zh">'+esc(w.h)+'</b> · '+esc(w.p)+'</div>';
    root.innerHTML='<div class="guided-progress"><span>'+esc(tr('r'))+'</span><b>'+progress()+'/8</b></div><div class="guided-track"><i style="width:'+(progress()/8*100)+'%"></i></div><p class="guided-copy">'+esc(tr('meaning'))+'</p><div class="guided-meaning">'+esc(w.m)+'</div>'+feedback+(state.checked?'<button class="btn guided-start" type="button" data-next>'+esc(tr('next'))+' →</button>':'<form class="guided-answer" data-answer><input id="guidedInput" type="text" lang="zh" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="24" placeholder="'+esc(tr('ph'))+'"><button class="btn" type="submit">'+esc(tr('check'))+'</button></form>');
    var f=root.querySelector('[data-answer]');if(f)f.addEventListener('submit',function(e){e.preventDefault();var v=root.querySelector('#guidedInput').value.trim().replace(/\s/g,'');state.checked=true;state.ok=v===w.h;if(state.ok)state.r++;recall()});
    var n=root.querySelector('[data-next]');if(n)n.addEventListener('click',function(){state.i++;state.checked=false;if(state.i>=5){state.stage='listen';state.i=0;listenQ()}render()});
  }
  function listening(){
    if(!state.q)listenQ();var q=state.q,w=q.w,fb='';
    if(state.checked)fb='<div class="guided-feedback '+(state.ok?'good':'bad')+'">'+esc(state.ok?tr('yes'):tr('no'))+(state.ok?'':' <b>'+esc(w.m)+'</b>')+'</div>';
    root.innerHTML='<div class="guided-progress"><span>'+esc(tr('l'))+'</span><b>'+progress()+'/8</b></div><div class="guided-track"><i style="width:'+(progress()/8*100)+'%"></i></div><p class="guided-copy">'+esc(tr('listen'))+'</p><div class="guided-audio"><button class="btn guided-play" type="button" data-play>'+esc(tr('play'))+'</button><span class="guided-hanzi" lang="zh">'+(state.checked?esc(w.h):'？')+'</span></div><p class="guided-foot" data-audio-note></p><div class="guided-options">'+q.opts.map(function(x,i){return '<button class="guided-option" type="button" data-opt="'+i+'" '+(state.checked?'disabled':'')+'>'+esc(x.m)+'</button>'}).join('')+'</div>'+fb+(state.checked?'<button class="btn guided-start" type="button" data-next>'+esc(state.i===2?tr('done'):tr('next'))+' →</button>':'');
    root.querySelector('[data-play]').addEventListener('click',speak);if(!state.checked)speak();
    root.querySelectorAll('[data-opt]').forEach(function(b){b.addEventListener('click',function(){var x=q.opts[+b.dataset.opt];state.checked=true;state.ok=x.h===w.h;if(state.ok)state.l++;listening()})});
    var n=root.querySelector('[data-next]');if(n)n.addEventListener('click',function(){state.i++;state.checked=false;state.q=null;if(state.i>=3)state.stage='done';render()});
  }
  function finish(){
    var sec=Math.max(0,Math.round((Date.now()-state.start)/1000)),score=state.r+state.l;
    root.innerHTML='<div class="guided-kicker">'+esc(tr('done'))+'</div><h3>'+esc(tr('score'))+'</h3><div class="guided-score">'+score+'<small>/ 8</small></div><div class="guided-result-grid"><div><b>'+state.r+'/5</b><span>'+esc(tr('rs'))+'</span></div><div><b>'+state.l+'/3</b><span>'+esc(tr('ls'))+'</span></div><div><b>'+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+'</b><span>'+esc(tr('time'))+'</span></div></div><div class="guided-actions"><button class="btn" type="button" data-retry>'+esc(tr('retry'))+'</button><button class="btn ghost" type="button" data-vocab>'+esc(tr('vocab'))+'</button></div><p class="guided-foot">'+esc(tr('foot'))+'</p>';
    root.querySelector('[data-retry]').addEventListener('click',begin);root.querySelector('[data-vocab]').addEventListener('click',function(){var b=document.querySelector('.tab[data-t="hsk"]');if(b)b.click()});
  }
  function wait(){var n=0,t=setInterval(function(){n++;var e=document.getElementById('lvTitle');if(e&&/HSK\s*[1-6]/i.test(e.textContent)){clearInterval(t);mount()}else if(n>100)clearInterval(t)},150)}
  root=document.getElementById('guidedSessionCard');
  if(root){window.addEventListener('hsk:data-ready',wait,{once:true});if(window.DATA&&window.DATA.HSKRAW)wait()}
})();
