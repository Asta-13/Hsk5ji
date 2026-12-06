/* First-sign-up placement: a few questions (how long studied, what they know) plus a 7-word check,
   then the matching HSK level chip is pressed for the user. Uses the existing #obLv chips; stores only
   one small localStorage value (hsk-placement). Does not touch profile, SRS or Supabase directly. */
(function(){
  'use strict';
  var onb=document.getElementById('onb'),more=document.getElementById('obMore'),save=document.getElementById('obSave');
  if(!onb||!more||!save)return;
  var L='mn';try{L=localStorage.getItem('hsk-lang')||document.documentElement.lang||'mn'}catch(e){}
  var C={
    mn:{h:'🎯 Түвшин тогтоох (1 минут)',d:'Хэдэн асуултад хариулбал тохирох HSK түвшинг санал болгоно.',go:'Эхлэх',skip:'Алгасах',
      q1:'Хятад хэлийг хэр удаан сурч байна вэ?',a1:['Огт сураагүй','3 сар хүртэл','3–12 сар','1 жилээс дээш'],
      q2:'Юу мэддэг вэ?',a2:['Юу ч үгүй','Мэндчилгээ, тоо','Өдөр тутмын энгийн өгүүлбэр','Богино текст уншина'],
      q3:'Энэ үгийн утга юу вэ?',n:'үгийн шалгалт',res:function(n){return 'Санал болгох түвшин: HSK '+n},ok:'Сонгогдлоо. Хүсвэл доороос солиорой.',redo:'Дахин',
      lv:{1:'Эхлэгч — HSK 1',2:'Энгийн — HSK 2',3:'Дунд — HSK 3',4:'Дунд+ — HSK 4',5:'Ахисан — HSK 5',6:'Дээд — HSK 6'}},
    en:{h:'🎯 Find your level (1 min)',d:'Answer a few questions and we will suggest the matching HSK level.',go:'Start',skip:'Skip',
      q1:'How long have you studied Chinese?',a1:['Not at all','Up to 3 months','3–12 months','Over a year'],
      q2:'What do you know?',a2:['Nothing yet','Greetings, numbers','Simple everyday sentences','Can read short texts'],
      q3:'What does this word mean?',n:'word check',res:function(n){return 'Suggested level: HSK '+n},ok:'Selected. You can change it below.',redo:'Retry',
      lv:{1:'Beginner — HSK 1',2:'Elementary — HSK 2',3:'Intermediate — HSK 3',4:'Upper-int. — HSK 4',5:'Advanced — HSK 5',6:'Mastery — HSK 6'}},
    ru:{h:'🎯 Определить уровень (1 мин)',d:'Ответьте на несколько вопросов — мы предложим подходящий уровень HSK.',go:'Начать',skip:'Пропустить',
      q1:'Как давно вы учите китайский?',a1:['Совсем не учил(а)','До 3 месяцев','3–12 месяцев','Больше года'],
      q2:'Что вы уже знаете?',a2:['Пока ничего','Приветствия, числа','Простые бытовые фразы','Читаю короткие тексты'],
      q3:'Что значит это слово?',n:'проверка слов',res:function(n){return 'Рекомендуемый уровень: HSK '+n},ok:'Выбрано. Можно изменить ниже.',redo:'Заново',lv:{}},
    ja:{h:'🎯 レベル診断（1分）',d:'いくつかの質問に答えると、合うHSKレベルを提案します。',go:'開始',skip:'スキップ',
      q1:'中国語の学習期間は？',a1:['未経験','3か月まで','3〜12か月','1年以上'],
      q2:'何ができますか？',a2:['まだ何も','挨拶・数字','簡単な日常文','短い文章が読める'],
      q3:'この単語の意味は？',n:'単語チェック',res:function(n){return '推奨レベル：HSK '+n},ok:'選択しました。下で変更できます。',redo:'やり直し',lv:{}}
  };
  var T=C[L]||C.mn;
  /* word check: [level, hanzi, correct, wrong1, wrong2, wrong3] in mn / en */
  var Q={
    mn:[[1,'谢谢','баярлалаа','уучлаарай','баяртай','сайн уу'],[1,'水','ус','гал','мод','хүн'],[2,'便宜','хямд','хол','удаан','аятайхан'],
        [3,'帮助','туслах','мартах','хүлээх','зөвшөөрөх'],[4,'举行','зохион явуулах','хойшлуулах','хаах','мэдүүлэх'],
        [5,'保证','баталгаа гаргах','хуурах','харьцуулах','төсөөлөх'],[6,'勉强','хүчлэн, зайлшгүй','чөлөөтэй','итгэлтэй','аяндаа']],
    en:[[1,'谢谢','thank you','sorry','goodbye','hello'],[1,'水','water','fire','tree','person'],[2,'便宜','cheap','far','slow','quiet'],
        [3,'帮助','to help','to forget','to wait','to allow'],[4,'举行','to hold (an event)','to postpone','to close','to report'],
        [5,'保证','to guarantee','to deceive','to compare','to imagine'],[6,'勉强','reluctantly; barely','freely','confidently','naturally']]
  };
  var words=Q[L]||Q.en;
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}

  var box=document.createElement('div');box.className='plc';box.id='plcBox';
  more.parentNode.insertBefore(box,more);
  var st;
  function intro(){
    st={exp:0,know:0,i:0,fail:0,done:[]};
    box.innerHTML='<b>'+esc(T.h)+'</b><div class="hint">'+esc(T.d)+'</div><div class="chips"><button class="btn small" type="button" data-pc-go>'+esc(T.go)+'</button></div>';
  }
  function pick(q,opts,key){
    box.innerHTML='<b>'+esc(q)+'</b><div class="chips">'+opts.map(function(o,i){return '<button class="chip" type="button" data-pc-'+key+'="'+i+'">'+esc(o)+'</button>'}).join('')+'</div>';
  }
  function word(){
    var w=words[st.i];
    var opts=shuf([w[2],w[3],w[4],w[5]]);
    box.innerHTML='<div class="plcprog" aria-hidden="true"><i style="width:'+Math.round(st.i/words.length*100)+'%"></i></div>'+
      '<div class="hint">'+esc(T.q3)+' ('+(st.i+1)+'/'+words.length+')</div><div class="plcw" lang="zh">'+esc(w[1])+'</div>'+
      '<div class="chips">'+opts.map(function(o){return '<button class="chip" type="button" data-pc-w="'+(o===w[2]?1:0)+'">'+esc(o)+'</button>'}).join('')+'</div>';
  }
  function result(){
    /* level = first word level the learner missed; capped by stated experience */
    var lvl=6;for(var i=0;i<st.done.length;i++){if(!st.done[i]){lvl=words[i][0];break}}
    var cap=st.exp===0?1:st.exp===1?2:st.exp===2?4:6;
    if(st.know===0)cap=Math.min(cap,1);else if(st.know===1)cap=Math.min(cap,2);
    var rec=Math.max(1,Math.min(lvl,cap));
    try{localStorage.setItem('hsk-placement',JSON.stringify({level:rec,exp:st.exp,know:st.know,date:new Date().toISOString().slice(0,10)}))}catch(e){}
    var chip=document.querySelector('#obLv [data-l="'+rec+'"]');if(chip)chip.click();
    more.open=true;
    box.innerHTML='<div class="plcres">✅ '+esc(T.res(rec))+'</div>'+(T.lv[rec]?'<div>'+esc(T.lv[rec])+'</div>':'')+'<div class="hint">'+esc(T.ok)+'</div><div class="chips"><button class="btn small ghost" type="button" data-pc-redo>'+esc(T.redo)+'</button></div>';
  }
  box.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;e.stopPropagation();
    if(b.hasAttribute('data-pc-go'))pick(T.q1,T.a1,'e');
    else if(b.hasAttribute('data-pc-e')){st.exp=+b.getAttribute('data-pc-e');pick(T.q2,T.a2,'k')}
    else if(b.hasAttribute('data-pc-k')){st.know=+b.getAttribute('data-pc-k');if(st.exp===0&&st.know===0)result();else word()}
    else if(b.hasAttribute('data-pc-w')){
      var ok=b.getAttribute('data-pc-w')==='1';st.done.push(ok);if(!ok)st.fail++;st.i++;
      if(st.fail>=2||st.i>=words.length)result();else word();
    }else if(b.hasAttribute('data-pc-redo'))intro();
  });
  intro();
})();
