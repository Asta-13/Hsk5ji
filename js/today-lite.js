/* Today page tidy-up + shell extras: collapses secondary Today cards, adds a "Beginner" menu entry,
   an "About us" footbar button and remembered searches. DOM-only; touches no profile/SRS/Supabase data. */
(function(){
  'use strict';
  var $=function(s,r){return (r||document).querySelector(s)};
  var L='mn';try{L=localStorage.getItem('hsk-lang')||document.documentElement.lang||'mn'}catch(e){}
  var C={
    mn:{more:'🧰 Нэмэлт дасгал',beg:'Анхан шат',begD:'Тон, дуудлага, тоо — хүснэгтээс эхэл',about:'Бидний тухай',clear:'Цэвэрлэх'},
    en:{more:'🧰 Extra practice',beg:'Beginner',begD:'Tones, sounds, numbers — start here',about:'About us',clear:'Clear'},
    ru:{more:'🧰 Доп. практика',beg:'Новичкам',begD:'Тоны, звуки, числа — начните здесь',about:'О нас',clear:'Очистить'},
    ja:{more:'🧰 追加練習',beg:'初級',begD:'声調・発音・数字からスタート',about:'私たちについて',clear:'消去'}
  };
  var T=C[L]||C.mn;

  /* 1. Today keeps the core cards; secondary cards live in a sheet opened from the menu. */
  var anchor=$('#examGoalCard'),sheet=$('#extraSheet');
  if(anchor&&!sheet){
    sheet=document.createElement('div');sheet.id='extraSheet';sheet.className='msheet';sheet.hidden=true;
    sheet.innerHTML='<div class="mback" data-xclose="1"></div><div class="mpanel mdrop" role="dialog" aria-modal="true" aria-labelledby="xTtl"><div class="mdhead"><h3 id="xTtl"></h3><button class="btn small ghost" type="button" data-xclose="1" aria-label="×">×</button></div><div id="xBody" class="xbody"></div></div>';
    document.body.appendChild(sheet);
    sheet.addEventListener('click',function(e){if(e.target.closest('[data-xclose]'))closeX()});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!sheet.hidden)closeX()});
  }
  var xBody=$('#xBody'),EX=['measureCard','confusableCard','examGoalCard','worldCard','dayCard','phaseCard'];
  if(xBody&&!xBody.children.length)EX.forEach(function(id){var n=document.getElementById(id);if(n)xBody.appendChild(n)});
  function openX(view){
    var about=$('#aboutCard');if(!sheet)return;
    $('#xTtl').textContent=view==='about'?T.about:T.more;
    if(about&&xBody&&about.parentNode!==xBody)xBody.appendChild(about);
    Array.prototype.forEach.call(xBody.children,function(c){c.classList.toggle('x-off',view==='about'?c!==about:c===about)});
    if(view==='about'&&about)about.open=true;
    var m=$('#menuSheet');if(m&&!m.hidden){var cl=m.querySelector('[data-menuclose]');if(cl)cl.click()}
    sheet.hidden=false;document.body.classList.add('menuopen');
  }
  function closeX(){if(sheet){sheet.hidden=true;document.body.classList.remove('menuopen')}}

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

  /* 3. Menu bottom: Extra practice + About us. */
  if(grid&&!$('#menuAbout')){
    var mk=function(id,svg,label,view){
      var x=document.createElement('button');x.type='button';x.id=id;x.className='tab mi menu-extra';
      x.innerHTML='<svg viewBox="0 0 24 24">'+svg+'</svg><span class="mit"><b>'+label+'</b></span>';
      x.addEventListener('click',function(){openX(view)});grid.appendChild(x);
    };
    mk('menuExtra','<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',T.more,'extras');
    mk('menuAbout','<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',T.about,'about');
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
