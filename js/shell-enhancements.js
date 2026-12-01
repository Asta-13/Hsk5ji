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
    function filterMenu(){
      var q=menuInput.value.trim().toLocaleLowerCase();
      var shown=0;
      $('.tab[data-t]',menuGrid).forEach(function(tab){
        /* Never override the app's own hidden state (for example owner-only admin tab). */
        var available=!tab.hidden;
        var match=available&&(!q||(tab.textContent||'').toLocaleLowerCase().indexOf(q)>-1);
        tab.classList.toggle('menu-filter-hidden',!match);
        if(match)shown++;
      });
      noResults.hidden=shown>0;
    }
    function resetMenu(){
      menuInput.value='';
      filterMenu();
    }
    menuInput.addEventListener('input',filterMenu);
    menu.addEventListener('click',function(e){
      if(e.target.closest('[data-menuclose]')||e.target.closest('.tab[data-t]'))resetMenu();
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
    W=words[this.value]||words.mn;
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
  });
})();
