/* Today page tidy-up + shell extras: collapses secondary Today cards, adds a "Beginner" menu entry,
   an "About us" footbar button and remembered searches. DOM-only; touches no profile/SRS/Supabase data. */
(function(){
  'use strict';
  var $=function(s,r){return (r||document).querySelector(s)};
  var L='mn';try{L=localStorage.getItem('hsk-lang')||document.documentElement.lang||'mn'}catch(e){}
  var C={
    mn:{more:'🧰 Нэмэлт дасгал, өдрийн үг',beg:'Анхан шат',begD:'Тон, дуудлага, тоо — хүснэгтээс эхэл',about:'Бидний тухай',clear:'Цэвэрлэх'},
    en:{more:'🧰 Extra practice & word of the day',beg:'Beginner',begD:'Tones, sounds, numbers — start here',about:'About us',clear:'Clear'},
    ru:{more:'🧰 Доп. практика и слово дня',beg:'Новичкам',begD:'Тоны, звуки, числа — начните здесь',about:'О нас',clear:'Очистить'},
    ja:{more:'🧰 追加練習・今日の単語',beg:'初級',begD:'声調・発音・数字からスタート',about:'私たちについて',clear:'消去'}
  };
  var T=C[L]||C.mn;

  /* 1. Today: keep the core cards, tuck secondary ones into one collapsible block. */
  var today=$('#p-today'),anchor=$('#examGoalCard');
  if(today&&anchor&&!$('#moreToday')){
    var box=document.createElement('details');
    box.id='moreToday';box.className='more-today';
    var sum=document.createElement('summary');sum.textContent=T.more;box.appendChild(sum);
    anchor.parentNode.insertBefore(box,anchor);
    ['measureCard','confusableCard','examGoalCard','worldCard','dayCard','phaseCard'].forEach(function(id){
      var n=document.getElementById(id);if(n)box.appendChild(n);
    });
  }

  /* 2. Menu: own "Beginner" destination (existing pane p-learn, opened by the app's data-golearn handler). */
  var grid=$('#menuSheet .mgrid');
  if(grid&&!$('#menuBeginner')){
    var b=document.createElement('button');
    b.type='button';b.id='menuBeginner';b.className='tab mi menu-beginner';b.setAttribute('data-golearn','1');
    b.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 20V10M12 10c0-3 2-5 6-5 0 4-2 6-6 5zM12 13c0-2.5-1.7-4-5-4 0 3.3 1.7 5 5 4z"/></svg><span class="mit"><b>🌱 '+T.beg+'</b><small>'+T.begD+'</small></span>';
    var first=grid.querySelector('.menu-group-title');
    if(first)first.insertAdjacentElement('afterend',b);else grid.insertBefore(b,grid.firstChild);
    var q=$('#menuSearch');
    if(q)q.addEventListener('input',function(){var v=q.value.trim().toLowerCase();b.hidden=!!v&&b.textContent.toLowerCase().indexOf(v)<0});
  }

  /* 3. Footbar: About-us button -> Today, About card open. */
  var fb=$('#footbar');
  if(fb&&!$('#fbAbout')){
    var a=document.createElement('button');
    a.type='button';a.id='fbAbout';a.className='fbdraw fbabout';a.setAttribute('aria-label',T.about);a.title=T.about;
    a.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg><span>'+T.about+'</span>';
    fb.insertBefore(a,fb.firstChild);
    a.addEventListener('click',function(){
      var t=$('.tab[data-t="today"]');if(t&&!t.disabled)t.click();
      setTimeout(function(){var d=$('#aboutCard');if(d){d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'})}},120);
    });
  }

  /* 4. Search: remember the last queries as native suggestions. */
  var form=$('#gsForm'),inp=$('#gsQ'),KEY='hsk-recent-search';
  if(form&&inp){
    var dl=document.createElement('datalist');dl.id='gsRecent';document.body.appendChild(dl);inp.setAttribute('list','gsRecent');
    var get=function(){try{var v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v.filter(function(x){return typeof x==='string'}).slice(0,6):[]}catch(e){return[]}};
    var paint=function(){dl.innerHTML='';get().forEach(function(s){var o=document.createElement('option');o.value=s;dl.appendChild(o)})};
    paint();
    form.addEventListener('submit',function(){
      var s=inp.value.trim();if(!s||s.length>40)return;
      var l=get().filter(function(x){return x!==s});l.unshift(s);
      try{localStorage.setItem(KEY,JSON.stringify(l.slice(0,6)))}catch(e){}paint();
    },true);
  }
})();
