/* HSK5ji shell enhancements: navigation helpers and network status.
   Kept separate from app.js so shell UX can be tested and rolled back independently. */
(function(){
  'use strict';
  var $=function(s,root){return (root||document).querySelector(s)};
  var $$=function(s,root){return Array.prototype.slice.call((root||document).querySelectorAll(s))};
  var menu=$('#menuSheet'),menuGrid=$('.mgrid',menu),menuInput=null,noResults=null;
  var lang='mn';
  try{lang=localStorage.getItem('hsk-lang')||document.documentElement.lang||'mn'}catch(e){}
  var words={
    mn:{menu:'Хэсэг хайх…',empty:'Тохирох хэсэг олдсонгүй',offline:'Интернэт холболтгүй байна',online:'Интернэт холболт сэргэлээ',top:'Дээш буцах'},
    en:{menu:'Find a section…',empty:'No matching sections',offline:'You are offline',online:'Connection restored',top:'Back to top'},
    ru:{menu:'Найти раздел…',empty:'Разделы не найдены',offline:'Нет подключения к интернету',online:'Подключение восстановлено',top:'Наверх'},
    ja:{menu:'セクションを検索…',empty:'一致する項目がありません',offline:'オフラインです',online:'接続が復旧しました',top:'ページの先頭へ'}
  };
  var W=words[lang]||words.mn;

  /* Network status is informational only; it never blocks learning or changes data. */
  var wrap=$('.wrap'),topbar=$('.topbar'),status=null,statusTimer=0;
  if(wrap&&topbar){
    status=document.createElement('div');
    status.className='app-status';
    status.id='appNetworkStatus';
    status.setAttribute('role','status');
    status.setAttribute('aria-live','polite');
    status.hidden=true;
    topbar.insertAdjacentElement('afterend',status);
  }
  function showStatus(message,kind,persist){
    if(!status)return;
    status.textContent=message;
    status.dataset.state=kind||'info';
    status.hidden=false;
    if(statusTimer)clearTimeout(statusTimer);
    if(!persist)statusTimer=setTimeout(function(){if(status)status.hidden=true},4200);
  }
  function networkState(){
    if(!navigator.onLine)showStatus('● '+W.offline,'offline',true);
    else if(status&&status.dataset.state==='offline')showStatus('✓ '+W.online,'online',false);
  }
  window.addEventListener('offline',networkState);
  window.addEventListener('online',networkState);
  if(!navigator.onLine)networkState();

  /* Searchable navigation menu; filters the existing tabs without changing tab permissions. */
  if(menu&&menuGrid){
    menuInput=document.createElement('input');
    menuInput.type='search';
    menuInput.id='menuSearch';
    menuInput.className='menu-search';
    menuInput.placeholder=W.menu;
    menuInput.setAttribute('aria-label',W.menu);
    menuInput.setAttribute('autocomplete','off');
    menuInput.setAttribute('enterkeyhint','search');
    menuGrid.insertAdjacentElement('beforebegin',menuInput);
    noResults=document.createElement('p');
    noResults.className='menu-empty';
    noResults.textContent=W.empty;
    noResults.hidden=true;
    menuGrid.insertAdjacentElement('afterend',noResults);

    /* Organize the existing destinations into a simple learning journey.
       Buttons remain direct descendants so the app's existing tab/permission logic is preserved. */
    var navGroups=[
      {id:'learn',tabs:['today','words','hsk','gram','book']},
      {id:'practice',tabs:['cards','play']},
      {id:'review',tabs:['list','media']},
      {id:'progress',tabs:['group','me','admin']}
    ];
    var navLabels={
      mn:{learn:'СУРАХ',practice:'ДАСГАЛ',review:'ДАВТАХ · СОНСОХ',progress:'АХИЦ · ПРОФАЙЛ',extras:'НЭМЭЛТ ХИЧЭЭЛ · ХЭРЭГСЭЛ'},
      en:{learn:'LEARN',practice:'PRACTICE',review:'REVIEW · LISTEN',progress:'PROGRESS · PROFILE',extras:'MORE LEARNING · TOOLS'},
      ru:{learn:'ОБУЧЕНИЕ',practice:'ПРАКТИКА',review:'ПОВТОРЕНИЕ · АУДИО',progress:'ПРОГРЕСС · ПРОФИЛЬ',extras:'ДОПОЛНИТЕЛЬНОЕ ОБУЧЕНИЕ · ИНСТРУМЕНТЫ'},
      ja:{learn:'学習',practice:'練習',review:'復習・リスニング',progress:'進捗・プロフィール',extras:'追加学習・ツール'}
    };
    var headings={};
    function organizeMenu(){
      navGroups.forEach(function(group){
        var h=headings[group.id];
        if(!h){h=document.createElement('div');h.className='menu-group-title';h.dataset.navHeading=group.id;headings[group.id]=h}
        h.textContent=(navLabels[lang]||navLabels.mn)[group.id];
        menuGrid.appendChild(h);
        group.tabs.forEach(function(id){
          var tab=$('.tab[data-t="'+id+'"]',menuGrid);
          if(tab)menuGrid.appendChild(tab);
        });
      });
      var extraHeading=headings.extras;
      if(!extraHeading){extraHeading=document.createElement('div');extraHeading.className='menu-group-title';extraHeading.dataset.navHeading='extras';headings.extras=extraHeading}
      extraHeading.textContent=(navLabels[lang]||navLabels.mn).extras;
      menuGrid.appendChild(extraHeading);
      $$('.tab.mi[href]',menuGrid).forEach(function(link){menuGrid.appendChild(link)});
    }
    organizeMenu();
    function filterMenu(){
      var q=menuInput.value.trim().toLocaleLowerCase();
      var shown=0;
      $$('.tab[data-t],.tab.mi[href]',menuGrid).forEach(function(tab){
        /* Never override the app's own hidden state (for example owner-only admin tab). */
        var available=!tab.hidden;
        var match=available&&(!q||(tab.textContent||'').toLocaleLowerCase().indexOf(q)>-1);
        tab.classList.toggle('menu-filter-hidden',!match);
        if(match)shown++;
      });
      navGroups.forEach(function(group){
        var heading=headings[group.id];
        var visible=group.tabs.some(function(id){var tab=$('.tab[data-t="'+id+'"]',menuGrid);return tab&&!tab.hidden&&!tab.classList.contains('menu-filter-hidden')});
        if(heading)heading.hidden=!visible;
      });
      var extrasVisible=$$('.tab.mi[href]',menuGrid).some(function(link){return !link.hidden&&!link.classList.contains('menu-filter-hidden')});
      if(headings.extras)headings.extras.hidden=!extrasVisible;
      noResults.hidden=shown>0;
    }
    function resetMenu(){
      menuInput.value='';
      filterMenu();
    }
    menuInput.addEventListener('input',filterMenu);
    filterMenu();
    menu.addEventListener('click',function(e){
      if(e.target.closest('[data-menuclose]')||e.target.closest('.tab[data-t],.tab.mi[href]'))resetMenu();
    });
    menu.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&menuInput.value){e.stopPropagation();resetMenu();menuInput.blur()}
    });
  }

  /* Compact back-to-top control; respects reduced-motion preferences. */
  var topBtn=document.createElement('button');
  topBtn.type='button';
  topBtn.id='backToTop';
  topBtn.className='back-to-top';
  topBtn.textContent='↑';
  topBtn.setAttribute('aria-label',W.top);
  topBtn.title=W.top;
  topBtn.hidden=true;
  document.body.appendChild(topBtn);
  function updateTop(){topBtn.hidden=window.scrollY<560}
  window.addEventListener('scroll',updateTop,{passive:true});
  topBtn.addEventListener('click',function(){
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});
  });
  updateTop();
  var langSelect=$('#lang');
  if(langSelect)langSelect.addEventListener('change',function(){
    lang=this.value;W=words[lang]||words.mn;organizeMenu();
    if(menuInput){menuInput.placeholder=W.menu;menuInput.setAttribute('aria-label',W.menu)}
    if(noResults)noResults.textContent=W.empty;
    topBtn.setAttribute('aria-label',W.top);topBtn.title=W.top;
    if(status&&status.dataset.state==='offline')showStatus('● '+W.offline,'offline',true);
  });

  /* Keyboard shortcuts: / focuses global search, Ctrl/Cmd+K opens the existing menu. */
  document.addEventListener('keydown',function(e){
    if(e.defaultPrevented||e.altKey)return;
    var target=e.target,tag=target&&target.tagName?target.tagName.toLowerCase():'';
    var editing=tag==='input'||tag==='textarea'||tag==='select'||(target&&target.isContentEditable);
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
      if(editing&&target!==menuInput)return;
      var menuButton=$('#menuBtn');
      if(menuButton){e.preventDefault();menuButton.click()}
      return;
    }
    if(e.key==='/'&&!editing&&!e.ctrlKey&&!e.metaKey){
      var search=$('#gsQ');
      if(search){e.preventDefault();search.focus()}
    }

  /* URL-backed tab navigation: browser Back/Forward now follows in-app navigation. */
  var routeTabs=['today','words','hsk','gram','book','play','learn','cards','list','group','me','admin','media'];
  var restoringRoute=false;
  function tabButton(id){return $('.tab[data-t="'+id+'"]')}
  function routeId(){var id=(location.hash||'').replace(/^#/,'').split(/[?&]/)[0];return routeTabs.indexOf(id)>-1?id:''}
  function writeRoute(id,replace){
    if(!id||routeTabs.indexOf(id)<0)return;
    var url=location.pathname+location.search+'#'+id;
    try{history[replace?'replaceState':'pushState']({hskTab:id},'',url)}catch(e){}
  }
  function applyRoute(){
    var id=routeId(),tab=id&&tabButton(id);
    if(!tab||tab.hidden)return;
    restoringRoute=true;
    if(tab.getAttribute('aria-selected')!=='true')tab.click();
    restoringRoute=false;
  }
  /* Observe selected-tab changes, including internal shortcuts and contextual links. */
  var routeTabObserver=new MutationObserver(function(records){
    if(restoringRoute)return;
    records.forEach(function(record){
      var tab=record.target;
      if(tab.getAttribute('aria-selected')!=='true'||tab.hidden)return;
      var id=tab.dataset.t;
      if(routeTabs.indexOf(id)>-1&&routeId()!==id)writeRoute(id,false);
    });
  });
  $$('.tab[data-t]').forEach(function(tab){routeTabObserver.observe(tab,{attributes:true,attributeFilter:['aria-selected']})});
  window.addEventListener('popstate',applyRoute);
  window.addEventListener('hashchange',applyRoute);
  /* Wait until the boot overlay disappears so app.js has registered its tab handlers. */
  var bootNode=$('#boot');
  if(bootNode){
    var bootObserver=new MutationObserver(function(){
      if(!$('#boot')){bootObserver.disconnect();applyRoute()}
    });
    bootObserver.observe(document.body,{childList:true});
    window.setTimeout(function(){if($('#boot'))return;bootObserver.disconnect();applyRoute()},14000);
  }else if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',applyRoute,{once:true});
  }else applyRoute();

  /* Keyboard navigation inside the menu grid. */
  if(menuGrid)menuGrid.addEventListener('keydown',function(e){
    var current=e.target.closest('.tab[data-t],.tab.mi[href]');
    if(!current||['ArrowDown','ArrowUp','Home','End'].indexOf(e.key)<0)return;
    var items=$$('.tab[data-t],.tab.mi[href]',menuGrid).filter(function(x){return !x.hidden&&!x.classList.contains('menu-filter-hidden')});
    var at=items.indexOf(current);if(at<0||!items.length)return;
    e.preventDefault();
    var next=e.key==='Home'?0:e.key==='End'?items.length-1:e.key==='ArrowDown'?(at+1)%items.length:(at-1+items.length)%items.length;
    items[next].focus();
  });
  /* Focus stays inside the modal menu while it is open. */
  document.addEventListener('keydown',function(e){
    if(e.key!=='Tab'||!menu||menu.hidden)return;
    var panel=$('.mpanel',menu);
    var focusable=$$('button:not([disabled]),input:not([disabled]),select:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])',panel)
      .filter(function(x){return !x.hidden&&x.getClientRects().length});
    if(!focusable.length)return;
    var first=focusable[0],last=focusable[focusable.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  });

  /* Short, low-cost pane transition; hidden panels remain untouched. */
  var panes=$$('.wrap>.pane');
  if(typeof MutationObserver!=='undefined'&&panes.length){
    var paneObserver=new MutationObserver(function(records){
      records.forEach(function(record){
        if(record.attributeName!=='hidden')return;
        var pane=record.target;
        if(!pane.hidden){
          pane.classList.remove('nav-enter');
          window.requestAnimationFrame(function(){
            pane.classList.add('nav-enter');
            window.setTimeout(function(){pane.classList.remove('nav-enter')},260);
          });
        }
      });
    });
    panes.forEach(function(pane){paneObserver.observe(pane,{attributes:true,attributeFilter:['hidden']})});
  }
  });
})();
