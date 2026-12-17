  /* ---------- state ---------- */
  var S={profile:{},words:{},chk:{},act:{}};
  var P={},CFG={notice:'',hidden:{}};
  var PREM={trial:false,until:'',cfg:{on:false,info:'',terms:'',prices:{'30':'','90':'','365':''}},reqs:[],pend:[],act:{}};
  /* ===== SERVER CONFIG: paste your Supabase project URL and anon/publishable key ===== */
  var SBCFG={url:'https://nyrhcrsylkhdkzahtgnl.supabase.co',key:'sb_publishable_nQd1gT78flu0FR9QmVLEAA_0Nb83DKP'};
  var sb=null,uid=null,mode='local',isOwner=false,needAuth=false,authReady=false,loginName='';
  function lget(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function lset(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function localLoad(){
    try{var j=JSON.parse(lget('hsk-v3')||'null');if(j){S=Object.assign(S,j);return}}catch(e){}
    try{var o=JSON.parse(lget('hsk5-v2')||'null');
      if(o){Object.keys(o.words||{}).forEach(function(k){var w=o.words[k];w.l=5;S.words[k]=w});
        S.chk=o.checks||{};S.profile.goal=(o.settings||{}).goal;S.profile.s4=(o.settings||{}).s4}}catch(e){}
  }
  function localSave(){lset('hsk-v3',JSON.stringify(S))}
  var chain=Promise.resolve();
  function q(fn){chain=chain.then(fn).catch(function(e){if(uid){lset('hsk-unsynced-'+uid,'1');saveSnap()}toast(T(navigator.onLine===false?'netOff':'tSaveErr'))})}
  var toastT;
  function toast(m,mood){if(window.Hanzi)Hanzi.say(m,mood)}

  function hasProfile(){return !!S.profile.nick&&!needAuth}
  function lvOf(){return S.profile.level||5}
  function cleanW(w){return {id:w.id,h:w.h,p:w.p,m:w.m,e:w.e||'',d:w.d,box:w.box||0,due:w.due}}
  function wordsOfLv(l){var o={};Object.keys(S.words).forEach(function(k){if(S.words[k].l===l)o[k]=cleanW(S.words[k])});return o}
  function wRow(w){return {id:w.id,uid:uid,l:w.l,h:w.h,p:w.p,m:w.m,e:w.e||'',d:w.d,box:w.box||0,due:w.due}}
  function saveProfile(){
    if(!sb||!uid)return false;
    var r={id:uid,nick:S.profile.nick,data:Object.assign({},S.profile,{chk:S.chk,act:S.act}),updated_at:new Date().toISOString()};
    P[uid]=Object.assign({},r.data);
    q(async function(){var x=await sb.from('profiles').upsert(r);if(x.error)throw x.error});
    return true;
  }
  function pPatch(patch){Object.assign(S.profile,patch);if(!saveProfile())localSave()}
  function nPatch(key,date,val){S[key][date]=val;if(!saveProfile())localSave()}
  function createProfile(){if(!saveProfile())localSave()}
  function pWord(w){
    if(!sb||!uid){localSave();return}
    var r=wRow(w);q(async function(){var x=await sb.from('words').upsert(r);if(x.error)throw x.error});
  }
  function pDelWord(w){
    if(!sb||!uid){localSave();return}
    var id=w.id;q(async function(){var x=await sb.from('words').delete().eq('id',id).eq('uid',uid);if(x.error)throw x.error});
  }
  function syncSummary(date){
    var ws=wordsArr(),lc={};
    ws.forEach(function(w){lc[w.l]=(lc[w.l]||0)+1});
    var cnt=ws.filter(function(w){return w.d===date}).length;
    var a=S.act[date]||{};
    pPatch({wc:ws.length,lc:lc,last:TODAY});
    nPatch('act',date,{w:cnt,m:a.m||0});
  }
  function wordsArr(){return Object.keys(S.words).map(function(k){return S.words[k]})}
  /* Free, local-first backup: export only learning data, never credentials or auth tokens. */
  function exportLearningBackup(){
    try{
      var payload={app:'HSK5ji',schema:1,exportedAt:new Date().toISOString(),data:{
        profile:JSON.parse(JSON.stringify(S.profile||{})),
        words:wordsArr().map(function(w){var x=cleanW(w);x.l=w.l;return x}),
        activity:JSON.parse(JSON.stringify(S.act||{})),
        checks:JSON.parse(JSON.stringify(S.chk||{}))
      }};
      var blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'});
      var url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download='hsk5ji-backup-'+TODAY+'.json';a.style.display='none';
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(function(){URL.revokeObjectURL(url)},1500);
      toast(T('backupDone'),'cheer');
    }catch(e){toast(T('backupError'),'oops')}
  }
  var backupBtn=$('backupExport');
  if(backupBtn)backupBtn.addEventListener('click',exportLearningBackup);

  /* ---------- plan helpers ---------- */
  function tasksFor(){
    var lv=lvOf(),tot=S.profile.dailyMin||DEFMIN[lv];
    var fr=lv>=3?[60,40,40,30,10]:[60,40,40,0,10],sum=fr.reduce(function(a,b){return a+b},0);
    var mins=fr.map(function(f){return Math.round(tot*f/sum/5)*5});
    mins[0]+=tot-mins.reduce(function(a,b){return a+b},0);
    var ids=['vocab','listen','read','write','review'],K=['tVocab','tListen','tRead','tWrite','tReview'];
    return ids.map(function(id,i){return {id:id,t:T(K[i],{n:lv}),s:T(K[i]+'S'),m:mins[i]}}).filter(function(t){return t.m>0});
  }
  function phasesFor(){
    var ex=S.profile.exam;if(!ex)return [];
    var st=parseIso(S.profile.start||TODAY),exd=parseIso(ex),T0=Math.round((exd-st)/86400000),lv=lvOf();
    var N=[['ph1','ph1s'],['ph2','ph2s'],[lv>=3?'ph3w':'ph3n','ph3s'],['ph4','ph4s'],['ph5','ph5s']];
    var W=[14,14,14,13,5],out=[],prev=0,cum=0;
    if(T0>0)W.forEach(function(w,i){cum+=w;var e=Math.round(T0*cum/60);if(e>prev){out.push({a:plus(st,prev),b:plus(st,e-1),k:N[i]});prev=e}});
    out.push({a:exd,b:exd,exam:true});
    return out;
  }
  function phTitle(p){return p.exam?T('examTitle',{n:lvOf()}):T(p.k[0])}
  function phSub(p){return p.exam?T('examSub'):T(p.k[1])}
  function streakOf(act){
    var d=new Date(today),on=function(x){var a=act&&act[iso(x)];return a&&(a.w>0||a.m>0)};
    if(!on(d))d=plus(d,-1);var n=0;while(on(d)){n++;d=plus(d,-1)}return n;
  }
  function weekWords(act){var n=0;for(var i=0;i<7;i++){var a=act&&act[iso(plus(today,-i))];if(a)n+=a.w||0}return n}

  /* ---------- tabs ---------- */
  var tabs=document.querySelectorAll('.tab[data-t]'),SUBT=['words','hsk','gram','book','cards','play','list','media'],TABS=['today','words','hsk','gram','book','play','learn','cards','list','group','me','admin','media'];
  /* ---------- зочин (нэвтрээгүй) горим: зөвхөн HSK 1-6 үгийн сан + дүрэм ---------- */
  var GUEST_TABS=['today','hsk','gram'];
  function isGuest(){return needAuth&&!uid&&authReady}
  function openAuth(why){
    var m=$('authModal');if(!m)return;
    $('authWhy').hidden=!why;m.hidden=false;document.body.classList.add('amopen');
    setTimeout(function(){try{$('auUser').focus({preventScroll:true})}catch(e){}},60);
  }
  function closeAuth(){var m=$('authModal');if(m&&!m.hidden){m.hidden=true;document.body.classList.remove('amopen')}}
  /* capture: зочин түгжигдсэн tab/товч дарвал нэвтрэх цонх гарна */
  document.addEventListener('click',function(e){
    if(!isGuest())return;
    var t=e.target.closest('.tab[data-t],#hwTab'),lock=false;
    if(t)lock=!t.dataset.t||GUEST_TABS.indexOf(t.dataset.t)<0;
    else if(e.target.closest('[data-fav],[data-hadd]'))lock=true;
    if(!lock)return;
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();closeMenu();openAuth(true);
  },true);
  document.addEventListener('click',function(e){
    if(e.target.closest('[data-authclose]')){closeAuth();return}
    var g=e.target.closest('[data-gopen]');if(g){showTab(g.dataset.gopen);return}
    if(e.target.closest('#guestLogin'))openAuth(false);
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeAuth()});
  function showTab(n){
    if(typeof hkFlush==='function'&&n!=='cards')hkFlush();
    if(!hasProfile()&&GUEST_TABS.indexOf(n)<0)n='today';
    TABS.forEach(function(k){$('p-'+k).hidden=k!==n});
    tabs.forEach(function(b){b.setAttribute('aria-selected',b.dataset.t===n?'true':'false')});
    document.querySelectorAll('.quicknav [data-gopen]').forEach(function(b){if(b.dataset.gopen===n)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
    $('menuBtn').classList.toggle('on',SUBT.indexOf(n)>-1);closeMenu();tbTitleUpdate();
    window.scrollTo(0,0);
    if(n==='cards')renderModes();
    if(n==='hsk'){
      if(DATA.EXD)renderHsk();
      else if(window.ensureData){
        $('hskList').innerHTML='<div class="hint">Жишээ өгүүлбэр ачаалж байна…</div>';
        window.ensureData('EXD').then(function(){if(curTab()==='hsk')renderHsk()}).catch(function(){toast('Жишээ өгүүлбэр ачаалж чадсангүй. Дахин оролдоно уу.','oops')});
      }else renderHsk();
    }
    if(n==='list')renderLs();
    if(n==='play')renderPlay();
    if(n==='group'){renderGroup();refresh()}
    if(n==='admin'){renderAdmin();refresh();renderMediaAdmin();premAdminLoad()}
    if(n==='book')renderBook();
    if(n==='media')renderMedia();else mediaStop();
  }
  tabs.forEach(function(b){b.addEventListener('click',function(){showTab(b.dataset.t)})});
  function tbTitleUpdate(){var t=$('tbTitle'),a=document.querySelector('#menuSheet .tab[aria-selected="true"] b');if(t)t.textContent=a?a.textContent:''}
  function filterMenu(){
    var input=$('menuSearch'),empty=$('menuSearchEmpty');if(!input)return;
    var q=(input.value||'').trim().toLocaleLowerCase(),items=Array.prototype.slice.call(document.querySelectorAll('#menuSheet .tab.mi')),any=false;
    items.forEach(function(item){var show=!q||item.textContent.toLocaleLowerCase().indexOf(q)>-1;item.classList.toggle('menu-filter-hidden',!show);if(show&&!item.hidden)any=true});
    Array.prototype.forEach.call(document.querySelectorAll('#menuSheet .menu-group-title'),function(head){var node=head.nextElementSibling,show=false;while(node&&!node.classList.contains('menu-group-title')){if(node.classList.contains('tab')&&!node.classList.contains('menu-filter-hidden')&&!node.hidden)show=true;node=node.nextElementSibling}head.hidden=!show});
    if(empty)empty.hidden=any;
  }
  var menuSearch=$('menuSearch');if(menuSearch)menuSearch.addEventListener('input',filterMenu);
  function resetMenuSearch(){if(menuSearch){menuSearch.value='';filterMenu()}}
  function openMenu(){if(!hasProfile()&&!isGuest()){showTab('today');return}$('menuSheet').hidden=false;document.body.classList.add('menuopen');$('menuBtn').setAttribute('aria-expanded','true');resetMenuSearch();if(menuSearch)menuSearch.focus();else{var a=document.querySelector('#menuSheet .tab[aria-selected="true"]')||document.querySelector('#menuSheet .tab');a&&a.focus()}}
  function closeMenu(){var m=$('menuSheet');if(m&&!m.hidden){m.hidden=true;document.body.classList.remove('menuopen');$('menuBtn').setAttribute('aria-expanded','false')}}
  $('menuBtn').addEventListener('click',function(){$('menuSheet').hidden?openMenu():closeMenu()});
  document.addEventListener('click',function(e){if(e.target.closest('[data-menuclose]'))closeMenu()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu()});
  function curTab(){var r='today';tabs.forEach(function(b){if(b.getAttribute('aria-selected')==='true')r=b.dataset.t});return r}

  /* ---------- small helpers ---------- */
  function lvChips(id,cur,withAll,counts){
    var h=(withAll?'<button class="chip" type="button" data-l="0" aria-pressed="'+(cur===0)+'">'+T('all')+(counts?'<small>'+counts[0]+'</small>':'')+'</button>':'');
    LEVELS.forEach(function(l){h+='<button class="chip" type="button" data-l="'+l+'" aria-pressed="'+(cur===l)+'">HSK '+l+(counts?'<small>'+(counts[l]||0)+'</small>':'')+'</button>'});
    $(id).innerHTML=h;
  }
  function fillSelect(id,withAll,cur){
    var h=withAll?'<option value="0">'+T('allLevels')+'</option>':'';
    LEVELS.forEach(function(l){h+='<option value="'+l+'">HSK '+l+'</option>'});
    $(id).innerHTML=h;$(id).value=String(cur);
  }
  function fillMin(id){
    var el=$(id),cur=el.value||'180';
    el.innerHTML=[60,90,120,180].map(function(m){return '<option value="'+m+'">'+T('minN',{n:m})+'</option>'}).join('');
    el.value=cur;
  }

  /* ---------- onboarding ---------- */
  var obLevel=5,obMinTouched=false;
  var obFocused=false;
  function renderOnb(){
    var gst=isGuest();$('guestCard').hidden=!gst;document.body.classList.toggle('guest',gst);if(!gst)closeAuth();
    $('p-today').classList.toggle('needauth',needAuth);
    $('onb').hidden=hasProfile()||needAuth;
    if(hasProfile())return;
    lvChips('obLv',obLevel,false);
    if(mode==='db'&&uid&&!obFocused){obFocused=true;setTimeout(function(){try{$('onb').scrollIntoView({block:'start'});$('obNick').focus({preventScroll:true})}catch(e){}},300)}
    $('obNote').textContent=T(mode==='db'?'obNoteDb':'obNoteLocal');
  }
  $('obLv').addEventListener('click',function(e){var b=e.target.closest('[data-l]');if(!b)return;obLevel=+b.dataset.l;if(!obMinTouched)$('obMin').value=String(DEFMIN[obLevel]);lvChips('obLv',obLevel,false)});
  $('obMin').addEventListener('change',function(){obMinTouched=true});
  $('obSave').addEventListener('click',function(){
    var nick=$('obNick').value.trim();
    if(!nick){toast(T('tNeedNick'),'oops');$('obNick').focus();$('obNick').style.outline='2px solid var(--bad)';return}
    S.profile={nick:nick,level:obLevel,exam:$('obExam').value||'',dailyMin:+$('obMin').value,start:TODAY,created:TODAY,last:TODAY,wc:0,lc:{}};
    createProfile();renderAll();renderTasks();showTab('today');toast(T('tWelcome',{n:nick}),'cheer');
  });

  /* ---------- today ---------- */
  function updateRemind(){
    var el=$('taskRemind');if(!el)return;
    var n=0,late=0;
    if(hasProfile()&&mode==='db'&&!isOwner&&CL&&CL.tasks){
      var mine=CL.members.filter(function(m){return m.uid===uid}).map(function(m){return m.class_id});
      CL.tasks.forEach(function(t){if(mine.indexOf(t.class_id)>-1&&!CL.done.some(function(x){return x.task_id===t.id&&x.uid===uid})){n++;if(t.due&&t.due<TODAY)late++}});
    }
    el.hidden=!n;if(n)el.textContent=T('tkRemind',{n:n})+(late?' · '+T('tkLate',{n:late}):'');
  }
  function learningSnapshot(activity,misses,todayISO){
    var base=new Date(todayISO+'T00:00:00Z'),active=0,words=0,best=0,recent=0,previous=0;
    for(var i=0;i<30;i++){
      var key=new Date(base.getTime()-i*86400000).toISOString().slice(0,10),a=activity&&activity[key]||{};
      var w=Math.max(0,Number(a.w)||0);
      if(w>0||(Number(a.m)||0)>0)active++;
      words+=w;if(w>best)best=w;
      if(i<7)recent+=w;else if(i<14)previous+=w;
    }
    var weak=Object.keys(misses||{}).map(function(h){var m=misses[h]||{};return {h:h,n:Math.max(0,Number(m.n)||0)}})
      .filter(function(x){return x.h&&x.n>0}).sort(function(a,b){return b.n-a.n||a.h.localeCompare(b.h)}).slice(0,3);
    return {activeDays:active,words:words,average:active?Math.round(words/active*10)/10:0,bestDay:best,recent7:recent,previous7:previous,
      change:previous?Math.round((recent-previous)*100/previous):null,weak:weak};
  }
  function renderProg(){
    var c=$('progCard');if(!c)return;if(!hasProfile()){c.hidden=true;return}c.hidden=false;
    var ws=[],mx=1,tot=0;
    for(var k=7;k>=0;k--){var sum=0;for(var d=0;d<7;d++){var a=S.act&&S.act[iso(plus(today,-(k*7+d)))];if(a)sum+=a.w||0}ws.push(sum);tot+=sum;if(sum>mx)mx=sum}
    $('progBars').innerHTML=ws.map(function(v,i){return '<div><b>'+(v||'')+'</b><i style="height:'+Math.round(v*80/mx)+'px"></i><span>'+(i===7?T('progNow'):'-'+(7-i))+'</span></div>'}).join('');
    $('progSum').textContent=T('progSum',{a:wordsArr().length,b:tot,s:streakNow()});
  }
  function renderAnalytics(){
    var el=$('analyticsCard');if(!el)return;
    if(!hasProfile()){el.hidden=true;return}
    el.hidden=false;
    if(typeof isPrem!=='function'||!isPrem()){
      el.innerHTML=premLock().replace('<div class="card prlock">','<div class="prlock">');
      return;
    }
    var x=learningSnapshot(S.act,S.profile.miss,TODAY),trend=x.change===null?T(x.recent7?'anTrendNew':'anTrendFlat'):x.change>0?T('anTrendUp',{n:x.change}):x.change<0?T('anTrendDown',{n:Math.abs(x.change)}):T('anTrendFlat');
    var weak=x.weak.length?x.weak.map(function(w){
      var hit=hskLookup(w.h)||{},meaning=hM(w.h)||hit.m||'';
      return '<div class="insight-word"><b lang="zh">'+esc(w.h)+'</b><span>'+esc(meaning)+'</span><small>'+esc(T('anMissTimes',{n:w.n}))+'</small></div>';
    }).join(''):'<p class="hint">'+esc(T('anNoMistakes'))+'</p>';
    el.innerHTML='<div class="insight-head"><div><div class="label">PRO · '+esc(T('anTitle'))+'</div><p class="hint">'+esc(T('anSub'))+'</p></div><span class="insight-mark" aria-hidden="true">✦</span></div>'+
      '<div class="insight-grid">'+
      '<div class="insight-stat"><b>'+x.activeDays+'/30</b><span>'+esc(T('anDays',{n:x.activeDays}))+'</span></div>'+
      '<div class="insight-stat"><b>'+x.words+'</b><span>'+esc(T('anWords',{n:x.words}))+'</span></div>'+
      '<div class="insight-stat"><b>'+x.average+'</b><span>'+esc(T('anAvg',{n:x.average}))+'</span></div>'+
      '<div class="insight-stat"><b>'+x.bestDay+'</b><span>'+esc(T('anBest',{n:x.bestDay}))+'</span></div></div>'+
      '<div class="insight-trend">'+esc(trend)+'</div><div class="insight-weak"><h3>'+esc(T('anWeakTitle'))+'</h3>'+weak+'</div>';
  }
  function todayTopRender(){
    var d=$('dateTx'),f=$('flameTx');if(!d||!f)return;
    var dt=new Date();
    if(lang==='mn'){d.textContent=(dt.getMonth()+1)+'-р сарын '+dt.getDate()+' · '+['Ням','Даваа','Мягмар','Лхагва','Пүрэв','Баасан','Бямба'][dt.getDay()]+' гараг'}
    else try{d.textContent=dt.toLocaleDateString({en:'en-US',ru:'ru-RU',ja:'ja-JP'}[lang]||'en-US',{weekday:'long',month:'long',day:'numeric'})}catch(e){d.textContent=TODAY}
    var n=+($('stStreak').textContent)||0;f.textContent='🔥 '+n+' '+T('daysUnit');f.className='flamepill'+(n>0?' lit':'');
  }
  /* ---------- Adaptive learning focus: reuses existing mistakes, SRS and personal-word queues ---------- */
  function renderAdaptiveFocus(dueN,mdN,srsN){
    var el=$('adaptiveCard');if(!el)return;
    if(!hasProfile()){el.hidden=true;return}
    var kind='clear',title=T('adaptiveClearTitle'),body=T('adaptiveClearBody'),items=[],mm=S.profile.miss||{};
    if(mdN>0){
      kind='miss';title=T('adaptiveMissTitle');body=T('adaptiveMissBody');
      items=missDue().sort(function(a,b){var x=mm[b]||{},y=mm[a]||{};return (x.n||0)-(y.n||0)||String(x.t||'').localeCompare(String(y.t||''))}).slice(0,3).map(function(h){
        var hit=hskLookup(h)||{},m=mm[h]||{};
        return {h:h,p:hP(h,hit.p||m.p||''),m:hM(h)||m.m||'',n:m.n||1};
      });
    }else if(srsN>0){
      kind='srs';title=T('adaptiveSrsTitle');body=T('adaptiveSrsBody');
      items=srsDue().slice(0,3).map(function(h){var hit=hskLookup(h)||{};return {h:h,p:hP(h,hit.p||''),m:hM(h)||''}});
    }else if(dueN>0){
      kind='due';title=T('adaptiveDueTitle');body=T('adaptiveDueBody');
      items=wordsArr().filter(function(w){return w.due&&w.due<=TODAY}).sort(function(a,b){return String(a.due).localeCompare(String(b.due))}).slice(0,3).map(function(w){return {h:w.h,p:w.p||'',m:w.m||''}});
    }
    var action=kind==='miss'?'adaptiveMissAction':kind==='srs'?'adaptiveSrsAction':kind==='due'?'adaptiveDueAction':'adaptiveClearAction';
    var list=items.length?'<div class="adaptive-words"><div class="adaptive-words-label">'+esc(T('adaptiveWords'))+'</div><div class="adaptive-word-list">'+items.map(function(w){
      return '<span class="adaptive-word"><b lang="zh">'+esc(w.h)+'</b><small>'+esc(w.p||'')+'</small><em>'+esc(w.m||'')+'</em>'+(w.n>1?'<i>×'+w.n+'</i>':'')+'</span>';
    }).join('')+'</div></div>':'';
    el.hidden=false;
    el.innerHTML='<div class="adaptive-head"><div><div class="adaptive-kicker">'+esc(T('adaptiveTitle'))+'</div><h3>'+esc(title)+'</h3></div><span class="adaptive-orbit" aria-hidden="true">✦</span></div>'+
      '<p class="adaptive-description">'+esc(body)+'</p>'+
      '<div class="adaptive-counts">'+esc(T('adaptiveCounts',{m:mdN,s:srsN,d:dueN}))+'</div>'+list+
      '<button class="btn adaptive-action" type="button" data-adaptive-action="'+kind+'">'+esc(T(action))+' <span aria-hidden="true">→</span></button>';
  }
  $('adaptiveCard').addEventListener('click',function(e){
    var b=e.target.closest('[data-adaptive-action]');if(!b)return;
    var a=b.dataset.adaptiveAction;
    if(a==='miss')$('missDueBtn').click();
    else if(a==='srs')$('srsBtn').click();
    else if(a==='due')$('dueBtn').click();
    else showTab('hsk');
  });
  function renderToday(){
    updateRemind();
    var p=S.profile,lv=lvOf();
    $('lvTitle').innerHTML='<span class="hanzi">HSK</span> '+esc(T('levelWord',{n:lv}));
    if(p.exam){
      var left=Math.round((parseIso(p.exam)-today)/86400000);
      $('days').textContent=Math.max(left,0);$('examLbl').textContent=T('examLblSet',{d:p.exam.replace(/-/g,'.')});
      $('sub').textContent=left>0?T('subMin',{n:p.dailyMin||DEFMIN[lv]}):(left===0?T('subToday'):T('subPast'));
    }else{$('days').textContent='—';$('examLbl').textContent=T('examLblNone');$('sub').textContent=T('subNoExam')}
    var pl=$('planLine');pl.textContent='';
    if(p.exam&&hasProfile()){
      var dl=Math.round((parseIso(p.exam)-today)/86400000),mineN=wordsArr().filter(function(w){return w.l===lv}).length,tg=NW(lv),need=Math.max(0,tg-mineN);
      if(need===0)pl.textContent=T('planDone',{lv:lv});
      else if(dl>0){var per=Math.ceil(need/dl),td=wordsArr().filter(function(w){return w.d===TODAY}).length;pl.textContent=T('planLine',{d:dl,n:per,t:tg,lv:lv,k:td})}
    }
    var dueN=hasProfile()?wordsArr().filter(function(w){return w.due&&w.due<=TODAY}).length:0;
    var mdN=hasProfile()?missDue().length:0;
    var srsN=hasProfile()?srsDue().length:0;
    $('dueCard').hidden=!(dueN||mdN||srsN);$('dueBtn').hidden=!dueN;$('missDueBtn').hidden=!mdN;$('srsBtn').hidden=!srsN;if(srsN)$('srsBtn').textContent=T('srsBtn',{n:srsN});
    if(dueN)$('dueBtn').textContent=T('dueBtn',{n:dueN});if(mdN)$('missDueBtn').textContent=T('missDueBtn',{n:mdN});
    renderAdaptiveFocus(dueN,mdN,srsN);
    $('todayLabel').textContent=fmt(today);
    var ps=phasesFor(),idx=-1;ps.forEach(function(x,i){if(today>=x.a&&today<=x.b)idx=i});
    $('phaseNow').innerHTML=idx>=0?'<b>'+esc(phTitle(ps[idx]))+'</b>'+esc(phSub(ps[idx]))+' ('+fmt(ps[idx].a)+' – '+fmt(ps[idx].b)+')'
      :esc(!ps.length?T('phaseNoDate'):(today<ps[0].a?T('phaseStarts',{d:fmt(ps[0].a)}):T('phaseOver')));
    var ws=wordsArr(),mine=ws.filter(function(w){return w.l===lv}).length,tgt=NW(lv);
    $('stToday').textContent=ws.filter(function(w){return w.d===TODAY}).length;
    $('stTotal').textContent=ws.length;$('stStreak').textContent=streakOf(S.act);
    $('lvProgTx').textContent=mine+' / '+tgt;$('lvProg').style.width=Math.min(100,Math.round(mine/tgt*100))+'%';
    var nt=CFG.notice&&CFG.notice.trim();$('notice').hidden=!nt;$('noticeTx').textContent=nt||'';
    if(nt&&window.Hanzi&&!$('noticeHz').firstChild)Hanzi.mount($('noticeHz'),'hi');
    hzRender();
    try{worldCardRender()}catch(e){console.error('world',e)}
    try{todayTopRender()}catch(e){}
  }
  /* Ханзи багш: Өнөөдөр / нэвтрэх / бүртгэл хуудсан дээрх мэндчилгээ */
  var hzTapN=0;
  function hzLine(kind){
    if(kind==='auth')return {t:T('hzAuth'),m:'hi'};
    if(kind==='onb')return {t:T('hzOnb'),m:'hi'};
    var p=S.profile||{},nick=p.nick||'',h=new Date().getHours(),g=h<5?'hzNight':h<11?'hzMorn':h<17?'hzDay':h<22?'hzEve':'hzNight';
    var due=0;try{due=wordsArr().filter(function(w){return w.due&&w.due<=TODAY}).length+srsDue().length}catch(e){}
    var st=streakNow(),left=p.exam?Math.round((parseIso(p.exam)-today)/864e5):-1,line='',m='hi';
    if(hzTapN>0){line=T('hzTip'+(hzTapN%4));m=hzTapN%2?'think':'cheer'}
    else if(due){line=T('hzDue',{n:due});m='think'}
    else if(st>=2){line=T('hzStreak',{n:st});m='cheer'}
    else if(left>0&&left<=60){line=T('hzExam',{d:left})}
    else{var wd=hzWod();if(wd)line=HT('wod',{w:wd,p:hP(wd,(hskLookup(wd)||{}).p),m:hM(wd)})}
    return {t:hzTapN>0?line:T(g,{n:nick})+(line?' '+line:''),m:m};
  }
  function hzRender(){
    if(!window.Hanzi||typeof HZD==='undefined'||!HZD||!HZD.sub)return;
    $('heroCard').hidden=!hasProfile();
    document.querySelectorAll('[data-hz]').forEach(function(el){
      var d=hzLine(el.dataset.hz);
      if(!el.firstChild){el.innerHTML='<button type="button" class="hzav2"></button><div class="hzsay"><b class="hzname2"></b><p></p><button type="button" class="chip hzchatbtn" data-hzopen="1"></button></div>';Hanzi.mount(el.firstChild,d.m)}
      el.firstChild.setAttribute('aria-label',T('hzName'));
      el.querySelector('.hzname2').textContent=T('hzName');el.querySelector('p').textContent=d.t;var cbn=el.querySelector('.hzchatbtn');if(cbn)cbn.textContent=HT('chatBtn');Hanzi.mood(el.firstChild,d.m);
    });
  }
