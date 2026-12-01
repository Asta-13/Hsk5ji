/* HSK5ji learning tools: deterministic daily vocabulary + optional focus timer.
   Read-only with respect to learner progress and Supabase. */
(function(){
  'use strict';
  var mounted=false, timer=null, endAt=0, remaining=25*60, running=false;
  var $=function(id){return document.getElementById(id)};
  var copy={
    mn:{daily:'Өдрийн шинэ үг',hint:'Өнөөдрийн HSK түвшний нэг үгийг сурч, жишээг нь өөрөө зохио.',hide:'Утгыг нуух',show:'Утгыг харах',listen:'Дуудлага сонсох',open:'HSK үгийн сан',focus:'Төвлөрөх цаг',focusHint:'25 минут төвлөрөөд, дараа нь богино завсарлага аваарай.',start:'Эхлүүлэх',pause:'Түр зогсоох',resume:'Үргэлжлүүлэх',reset:'Дахин эхлүүлэх',done:'Сайн байна! Төвлөрөх хугацаа дууслаа.',ready:'Бэлэн',missing:'Өдрийн үгийг ачаалж чадсангүй.'},
    en:{daily:'Word of the day',hint:'Learn one word from your current HSK level and make your own example.',hide:'Hide meaning',show:'Show meaning',listen:'Listen',open:'HSK vocabulary',focus:'Focus timer',focusHint:'Focus for 25 minutes, then take a short break.',start:'Start',pause:'Pause',resume:'Resume',reset:'Reset',done:'Great work! Focus session complete.',ready:'Ready',missing:'Could not load today’s word.'},
    ru:{daily:'Слово дня',hint:'Выучите одно слово своего уровня HSK и составьте собственный пример.',hide:'Скрыть значение',show:'Показать значение',listen:'Слушать',open:'Словарь HSK',focus:'Таймер фокуса',focusHint:'Сосредоточьтесь на 25 минут, затем сделайте короткий перерыв.',start:'Начать',pause:'Пауза',resume:'Продолжить',reset:'Сбросить',done:'Отлично! Время занятия завершено.',ready:'Готово',missing:'Не удалось загрузить слово дня.'},
    ja:{daily:'今日の単語',hint:'今のHSKレベルから一語を学び、自分で例文を作りましょう。',hide:'意味を隠す',show:'意味を見る',listen:'発音を聞く',open:'HSK単語',focus:'集中タイマー',focusHint:'25分集中してから短い休憩を取りましょう。',start:'開始',pause:'一時停止',resume:'再開',reset:'リセット',done:'お疲れさま！集中セッションが完了しました。',ready:'準備完了',missing:'今日の単語を読み込めませんでした。'}
  };
  function lang(){return copy[document.documentElement.lang]||copy.mn}
  function safeText(el,value){if(el)el.textContent=value}
  function dayKey(){var d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
  function getLevel(){var t=$('lvTitle'),m=t&&t.textContent.match(/HSK\s*([1-6])/i);return m?m[1]:'1'}
  function parseMeanings(raw){
    var out={};String(raw||'').split('|').forEach(function(row){var i=row.indexOf('=');if(i>0){var k=row.slice(0,i).trim(),v=row.slice(i+1).trim();if(k&&v)out[k]=v}});return out;
  }
  function buildDailyWord(){
    var data=window.DATA||{},raw=data.HSKRAW||{},meanings=parseMeanings(data.HSKMN_RAW),lv=getLevel(),rows=[];
    String(raw[lv]||'').split(',').forEach(function(item){var p=item.trim().split('|'),h=p[0],py=p.slice(1).join('|');if(h&&py&&meanings[h])rows.push({h:h,p:py,m:meanings[h]})});
    if(!rows.length){var all=[];Object.keys(raw).forEach(function(level){String(raw[level]||'').split(',').forEach(function(item){var p=item.trim().split('|');if(p[0]&&p[1]&&meanings[p[0]])all.push({h:p[0],p:p.slice(1).join('|'),m:meanings[p[0]],l:level})})});rows=all}
    if(!rows.length)return null;
    var idx=dayKey()%rows.length;return rows[idx];
  }
  function mount(){
    if(mounted||!$('heroCard')||!window.DATA||!window.DATA.HSKRAW)return;
    mounted=true;
    var L=lang(),word=buildDailyWord(),host=document.createElement('section');
    host.className='learning-tools';
    host.id='dailyLearningTools';
    if(!word){host.textContent=L.missing;$('heroCard').insertAdjacentElement('afterend',host);return}
    var daily=document.createElement('article');daily.className='daily-word';
    var label=document.createElement('div');label.className='learning-kicker';safeText(label,'✦ '+L.daily);
    var han=document.createElement('div');han.className='daily-hanzi';han.lang='zh';safeText(han,word.h);
    var py=document.createElement('div');py.className='daily-pinyin';safeText(py,word.p);
    var meaning=document.createElement('p');meaning.className='daily-meaning';safeText(meaning,word.m);
    var hint=document.createElement('p');hint.className='daily-hint';safeText(hint,L.hint);
    var actions=document.createElement('div');actions.className='daily-actions';
    var listen=document.createElement('button');listen.type='button';listen.className='btn ghost small';safeText(listen,'🔊 '+L.listen);
    listen.addEventListener('click',function(){if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window)){safeText(hint,'Энэ төхөөрөмжид дуу хоолой дэмжигдэхгүй байна.');return}try{window.speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(word.h);u.lang='zh-CN';u.rate=.85;window.speechSynthesis.speak(u)}catch(e){safeText(hint,L.missing)}});
    var reveal=document.createElement('button');reveal.type='button';reveal.className='btn small';safeText(reveal,L.hide);
    reveal.setAttribute('aria-pressed','true');reveal.addEventListener('click',function(){var hidden=meaning.hidden;meaning.hidden=!hidden;reveal.setAttribute('aria-pressed',String(!hidden));safeText(reveal,hidden?L.hide:L.show)});
    var open=document.createElement('button');open.type='button';open.className='btn ghost small';safeText(open,L.open);open.addEventListener('click',function(){location.hash='hsk'});
    actions.appendChild(listen);actions.appendChild(reveal);actions.appendChild(open);
    daily.appendChild(label);daily.appendChild(han);daily.appendChild(py);daily.appendChild(meaning);daily.appendChild(hint);daily.appendChild(actions);
    var focus=document.createElement('details');focus.className='focus-tool';
    var summary=document.createElement('summary');safeText(summary,'⏱ '+L.focus);
    var fHint=document.createElement('p');fHint.className='daily-hint';safeText(fHint,L.focusHint);
    var clock=document.createElement('div');clock.className='focus-clock';clock.setAttribute('role','timer');clock.setAttribute('aria-live','off');safeText(clock,'25:00');
    var bar=document.createElement('div');bar.className='focus-track';var fill=document.createElement('i');bar.appendChild(fill);
    var status=document.createElement('p');status.className='focus-status';safeText(status,L.ready);
    var controls=document.createElement('div');controls.className='daily-actions';
    var toggle=document.createElement('button');toggle.type='button';toggle.className='btn';safeText(toggle,L.start);
    var reset=document.createElement('button');reset.type='button';reset.className='btn ghost small';safeText(reset,L.reset);
    function paint(){var mins=Math.floor(remaining/60),secs=remaining%60;safeText(clock,String(mins).padStart(2,'0')+':'+String(secs).padStart(2,'0'));fill.style.width=((25*60-remaining)/(25*60)*100)+'%';safeText(toggle,running?L.pause:(remaining===25*60?L.start:L.resume))}
    function stop(){if(timer){clearInterval(timer);timer=null}running=false}
    toggle.addEventListener('click',function(){
      if(running){remaining=Math.max(0,Math.ceil((endAt-Date.now())/1000));stop();paint();return}
      if(remaining<=0)remaining=25*60;
      running=true;endAt=Date.now()+remaining*1000;safeText(status,L.ready);paint();
      timer=setInterval(function(){remaining=Math.max(0,Math.ceil((endAt-Date.now())/1000));paint();if(remaining<=0){stop();safeText(status,L.done);paint()}},250);
    });
    reset.addEventListener('click',function(){stop();remaining=25*60;safeText(status,L.ready);paint()});
    controls.appendChild(toggle);controls.appendChild(reset);
    focus.appendChild(summary);focus.appendChild(fHint);focus.appendChild(clock);focus.appendChild(bar);focus.appendChild(status);focus.appendChild(controls);
    host.appendChild(daily);host.appendChild(focus);
    $('heroCard').insertAdjacentElement('afterend',host);
    paint();
    document.addEventListener('visibilitychange',function(){if(running){remaining=Math.max(0,Math.ceil((endAt-Date.now())/1000));paint();if(remaining<=0){stop();safeText(status,L.done);paint()}}});
  }
  window.addEventListener('hsk:data-ready',mount,{once:true});
  if(window.DATA&&window.DATA.HSKRAW)mount();
})();
