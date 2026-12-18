/* HSK5ji shell enhancements: navigation helpers and network status.
   Kept separate from app.js so shell UX can be tested and rolled back independently. */
(function(){
  'use strict';
  var $=function(s,root){return (root||document).querySelector(s)};
  var $$=function(s,root){return Array.prototype.slice.call((root||document).querySelectorAll(s))};
  var menu=$('#menuSheet'),menuGrid=$('.mgrid',menu),menuInput=null,noResults=null,externalHeading=null;
  var lang='mn';
  try{lang=localStorage.getItem('hsk-lang')||document.documentElement.lang||'mn'}catch(e){}
  var words={
    mn:{menu:'Хэсэг хайх…',empty:'Тохирох хэсэг олдсонгүй',offline:'Интернэт холболтгүй байна',online:'Интернэт холболт сэргэлээ',top:'Дээш буцах',back:'Буцах'},
    en:{menu:'Find a section…',empty:'No matching sections',offline:'You are offline',online:'Connection restored',top:'Back to top',back:'Back'},
    ru:{menu:'Найти раздел…',empty:'Разделы не найдены',offline:'Нет подключения к интернету',online:'Подключение восстановлено',top:'Наверх',back:'Назад'},
    ja:{menu:'セクションを検索…',empty:'一致する項目がありません',offline:'オフラインです',online:'接続が復旧しました',top:'ページの先頭へ',back:'戻る'}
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
    /* Reuse the accessible search field already present in index.html.
       Creating another #menuSearch here caused duplicate IDs and split filtering
       between the shell and Today enhancements. */
    menuInput=$('#menuSearch',menu);
    if(!menuInput){
      var searchLabel=document.createElement('label');
      searchLabel.className='menu-search-wrap';
      menuInput=document.createElement('input');
      menuInput.type='search';
      menuInput.id='menuSearch';
      menuInput.className='menu-search';
      searchLabel.appendChild(menuInput);
      menuGrid.insertAdjacentElement('beforebegin',searchLabel);
    }
    menuInput.placeholder=W.menu;
    menuInput.setAttribute('aria-label',W.menu);
    menuInput.setAttribute('autocomplete','off');
    menuInput.setAttribute('enterkeyhint','search');
    noResults=$('#menuSearchEmpty',menu);
    if(!noResults){
      noResults=document.createElement('p');
      noResults.className='menu-empty';
      noResults.textContent=W.empty;
      noResults.hidden=true;
      menuGrid.insertAdjacentElement('afterend',noResults);
    } else {
      noResults.textContent=W.empty;
    }

    /* Organize the existing destinations into a simple learning journey.
       Buttons remain direct descendants so the app's existing tab/permission logic is preserved. */
    var navGroups=[
      {id:'learn',tabs:['today','words','hsk','gram','book']},
      {id:'practice',tabs:['cards','play']},
      {id:'review',tabs:['list','media']},
      {id:'progress',tabs:['group','me','admin']}
    ];
    var navLabels={
      mn:{learn:'СУРАХ',practice:'ДАСГАЛ',review:'ДАВТАХ · СОНСОХ',progress:'АХИЦ · ПРОФАЙЛ',quick:'ТУСГАЙ ХЭСГҮҮД'},
      en:{learn:'LEARN',practice:'PRACTICE',review:'REVIEW · LISTEN',progress:'PROGRESS · PROFILE',quick:'MORE TOOLS'},
      ru:{learn:'ОБУЧЕНИЕ',practice:'ПРАКТИКА',review:'ПОВТОРЕНИЕ · АУДИО',progress:'ПРОГРЕСС · ПРОФИЛЬ',quick:'ДРУГИЕ РАЗДЕЛЫ'},
      ja:{learn:'学習',practice:'練習',review:'復習・リスニング',progress:'進捗・プロフィール',quick:'その他のツール'}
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
      if(!externalHeading){externalHeading=document.createElement('div');externalHeading.className='menu-group-title';externalHeading.dataset.navHeading='quick';}
      externalHeading.textContent=(navLabels[lang]||navLabels.mn).quick;
      menuGrid.appendChild(externalHeading);
      $$('.tab.mi[href]',menuGrid).forEach(function(link){menuGrid.appendChild(link)});
    }
    organizeMenu();
    function filterMenu(){
      var q=menuInput.value.trim().toLocaleLowerCase();
      var shown=0;
      $$('.tab.mi',menuGrid).forEach(function(tab){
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
      var hasQuick=$$('.tab.mi[href]',menuGrid).some(function(link){return !link.hidden&&!link.classList.contains('menu-filter-hidden')});
      if(externalHeading)externalHeading.hidden=!hasQuick;
      noResults.hidden=shown>0;
    }
    function resetMenu(){
      menuInput.value='';
      filterMenu();
    }
    menuInput.addEventListener('input',filterMenu);
    filterMenu();
    menu.addEventListener('click',function(e){
      if(e.target.closest('[data-menuclose]')||e.target.closest('.tab.mi'))resetMenu();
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
    topBtn.setAttribute('aria-label',W.top);topBtn.title=W.top;backButton.setAttribute('aria-label',W.back);backButton.title=W.back;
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
  });

  /* URL-backed navigation: each in-app tab is a real history entry.
     Seed the first route with replaceState so Android Back returns to the previous
     in-app tab instead of closing the standalone PWA on the first press. */
  var routeTabs=['today','words','hsk','gram','book','play','learn','cards','list','group','me','admin','media'];
  var routeHistory=[],routeIndex=0,restoringRoute=false;
  function tabButton(id){return $('.tab[data-t="'+id+'"]')}
  function selectedRoute(){
    var active=$('.tab[data-t][aria-selected="true"]');
    return active&&routeTabs.indexOf(active.dataset.t)>-1?active.dataset.t:'today';
  }
  function routeId(){var id=(location.hash||'').replace(/^#/,'').split(/[?&]/)[0];return routeTabs.indexOf(id)>-1?id:''}
  function updateBackButton(){
    if(!backButton)return;
    backButton.hidden=routeIndex<1;
    backButton.disabled=routeIndex<1;
  }
  var backButton=document.createElement('button');
  backButton.type='button';backButton.id='navBackBtn';backButton.className='nav-back';
  backButton.textContent='←';backButton.setAttribute('aria-label',W.back);backButton.title=W.back;
  backButton.hidden=true;
  if(topbar){var menuButton=$('#menuBtn');if(menuButton)topbar.insertBefore(backButton,menuButton)}
  backButton.addEventListener('click',function(){if(routeIndex>0)history.back()});
  function writeRoute(id,replace){
    if(!id||routeTabs.indexOf(id)<0)return;
    var url=location.pathname+location.search+'#'+id;
    if(replace){
      routeHistory[routeIndex]=id;
      var state=Object.assign({},history.state||{},{hskTab:id,hskNavIndex:routeIndex});
      try{history.replaceState(state,'',url)}catch(e){}
    }else{
      routeHistory=routeHistory.slice(0,routeIndex+1);
      if(routeHistory[routeIndex]!==id){
        routeHistory.push(id);routeIndex=routeHistory.length-1;
        var nextState=Object.assign({},history.state||{},{hskTab:id,hskNavIndex:routeIndex});
        try{history.pushState(nextState,'',url)}catch(e){}
      }
    }
    updateBackButton();
  }
  function applyRoute(event){
    var id=routeId();
    if(!id&&event&&event.state&&routeTabs.indexOf(event.state.hskTab)>-1)id=event.state.hskTab;
    if(!id)id=selectedRoute();
    var tab=tabButton(id);
    if(!tab||tab.hidden){id='today';tab=tabButton(id)}
    if(!tab)return;
    restoringRoute=true;
    if(tab.getAttribute('aria-selected')!=='true')tab.click();
    restoringRoute=false;
    if(event&&event.type==='popstate'){
      var stateIndex=event.state&&Number.isInteger(event.state.hskNavIndex)?event.state.hskNavIndex:-1;
      if(stateIndex>=0&&stateIndex<routeHistory.length)routeIndex=stateIndex;
      else{
        var found=routeHistory.lastIndexOf(id);
        if(found>=0)routeIndex=found;
        else{routeHistory=[id];routeIndex=0}
      }
    }
    if(!routeHistory.length){routeHistory=[id];routeIndex=0}
    /* Keep deep links and legacy #guest links canonical. */
    if(routeId()!==id)writeRoute(id,true);
    else if(!history.state||history.state.hskTab!==id){
      var state=Object.assign({},history.state||{},{hskTab:id,hskNavIndex:routeIndex});
      try{history.replaceState(state,'',location.pathname+location.search+'#'+id)}catch(e){}
    }
    updateBackButton();
  }
  /* Observe selected-tab changes, including menu choices and contextual shortcuts. */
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
  /* Start every session with a valid in-app history entry, including a cold PWA launch. */
  var bootNode=$('#boot');
  function initializeRoute(){
    if(routeHistory.length)return;
    var id=routeId()||selectedRoute();
    var standalone=!!(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||!!navigator.standalone;
    if(standalone&&id!=='today'){
      /* A launcher shortcut should have a safe in-app Back destination. */
      routeHistory=['today'];routeIndex=0;
      writeRoute('today',true);
      routeHistory.push(id);routeIndex=1;
      var deepState=Object.assign({},history.state||{},{hskTab:id,hskNavIndex:routeIndex});
      try{history.pushState(deepState,'',location.pathname+location.search+'#'+id)}catch(e){}
    }else{
      routeHistory=[id];routeIndex=0;
      writeRoute(id,true);
    }
    applyRoute();
  }
  if(bootNode){
    var bootObserver=new MutationObserver(function(){
      if(!$('#boot')){bootObserver.disconnect();initializeRoute()}
    });
    bootObserver.observe(document.body,{childList:true});
    window.setTimeout(function(){if($('#boot'))return;bootObserver.disconnect();initializeRoute()},14000);
  }else if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',initializeRoute,{once:true});
  }else initializeRoute();

  /* Keyboard navigation inside the menu grid. */
  if(menuGrid)menuGrid.addEventListener('keydown',function(e){
    var current=e.target.closest('.tab.mi');
    if(!current||['ArrowDown','ArrowUp','Home','End'].indexOf(e.key)<0)return;
    var items=$$('.tab.mi',menuGrid).filter(function(x){return !x.hidden&&!x.classList.contains('menu-filter-hidden')});
    var at=items.indexOf(current);if(at<0||!items.length)return;
    e.preventDefault();
    var next=e.key==='Home'?0:e.key==='End'?items.length-1:e.key==='ArrowDown'?(at+1)%items.length:(at-1+items.length)%items.length;
    items[next].focus();
  });
  /* Focus stays inside the modal menu while it is open. */
  document.addEventListener('keydown',function(e){
    if(e.key!=='Tab'||!menu||menu.hidden)return;
    var panel=$('.mpanel',menu);
    var focusable=$$('button:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])',panel)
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
})();
