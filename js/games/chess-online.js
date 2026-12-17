/* Хоёр хүний онлайн шатар. Дүрэм: js/chess-arena.js-ийн HSKChessCore. */
(function(){
'use strict';
var root=document.getElementById('chessOnline'),quizEl=document.getElementById('quiz'),C=window.HSKChessCore,W=window.HSKWords;
if(!root||!C)return;
var START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
var GLYPH={K:'♚',Q:'♛',R:'♜',B:'♝',N:'♞',P:'♟︎'};
var NAME={k:['王','wáng','Хаан'],q:['后','hòu','Бэрс'],r:['车','chē','Тэрэг'],b:['象','xiàng','Тэмээ'],n:['马','mǎ','Морь'],p:['兵','bīng','Хүү']};
var esc=W.esc,R=null,code='',isHost=false,seats={w:'',b:''},names={w:'',b:''},moves=[],state=C.fromFen(START),selected=-1,result='',msg='',myName='';
try{myName=localStorage.getItem('ludoName')||''}catch(e){}
/* ---------- Нүүдлийн анализ (төхөөрөмж бүр дээр Stockfish) ---------- */
var E=window.HSKStockfish,evals={},grades={},analyzing=false,engineOff=!E,seenMoves=0;
var GRADE=[[25,'妙','hǎoqí','Маш сайн','g1','好棋'],[70,'好','búcuò','Сайн','g2','不错'],[150,'缓','bù zhǔnquè','Алдаатай тал руу','g3','不准确'],[300,'误','shīwù','Алдаа','g4','失误'],[1e9,'漏','dà lòuzhāo','Том алдаа','g5','大漏着']];
function positions(){var s=C.fromFen(START),out=[s];moves.forEach(function(u){s=C.apply(s,find(s,u));out.push(s)});return out}
/* Нүүх талын үнэлгээ, centipawn */
function value(r){var sc=r.score;if(sc.mate!==null&&sc.mate!==undefined)return sc.mate>0?2000:-2000;return Math.max(-2000,Math.min(2000,sc.cp||0))}
function evalPos(s){
  if(!C.legal(s).length)return Promise.resolve({v:C.check(s)?-2000:0,best:''});
  return E.analyze(C.toFen(s),11).then(function(r){return {v:value(r),best:r.bestmove}})}
function analyze(){
  if(analyzing||engineOff||!moves.length)return;
  var list=moves.slice(),pos=positions(),i=0;
  while(i<list.length&&grades[list.slice(0,i+1).join(' ')])i++;
  if(i===list.length)return;
  analyzing=true;
  var k0=list.slice(0,i).join(' '),k1=list.slice(0,i+1).join(' ');
  var get=function(k,s){return evals[k]?Promise.resolve(evals[k]):evalPos(s).then(function(r){return evals[k]=r})};
  get(k0,pos[i]).then(function(a){return get(k1,pos[i+1]).then(function(b){
    var loss=a.best===list[i]?0:Math.max(0,a.v+b.v);
    grades[k1]={g:GRADE.find(function(g){return loss<g[0]}),best:a.best};
    analyzing=false;render();analyze()})}).catch(function(){analyzing=false;engineOff=true;render()})}
function gradeOf(i){return grades[moves.slice(0,i+1).join(' ')]}
function analysisHTML(){
  if(!moves.length)return '';
  if(engineOff)return '<p class="g-msg">Энэ төхөөрөмж дээр анализ ажиллахгүй байна.</p>';
  var rows=moves.map(function(u,i){var a=gradeOf(i),g=a&&a.g;
    return '<li class="'+(g?g[4]:'')+'"><span>'+(Math.floor(i/2)+1)+(i%2?'… ':'. ')+u.slice(0,2)+'→'+u.slice(2,4)+'</span><span lang="zh">'+(g?g[5]+' '+g[2]+' · '+g[3]:'шинжилж байна…')+'</span>'+
      /* Дуусаагүй тоглолтод хамгийн зөв нүүдлийг харуулахгүй: зөвлөгөө болчихно. */
      (result&&a&&a.best&&a.best!==u&&g[4]!=='g1'?'<em>Зөв нь: '+a.best.slice(0,2)+'→'+a.best.slice(2,4)+'</em>':'')+'</li>'});
  return '<details class="g-card" '+(openList?'open':'')+'><summary>📊 Нүүдлийн анализ · 着法分析</summary><ol class="an">'+rows.join('')+'</ol></details>'}
var openList=false;
/* ---------- Дуу, хятад яриа ---------- */
var PHRASES=[['你好','nǐ hǎo','Сайн уу'],['该你了','gāi nǐ le','Чиний ээлж'],['好棋','hǎo qí','Сайхан нүүдэл'],['快一点','kuài yìdiǎn','Хурдал'],['等一下','děng yíxià','Түр хүлээ'],['再来一局','zài lái yì jú','Дахиад нэг']];
var sound=true,bubble='',bubbleTimer=null;
try{sound=localStorage.getItem('hsk-chess-sound')!=='0'}catch(e){}
function speak(text){if(!sound||!window.speechSynthesis)return;try{var u=new SpeechSynthesisUtterance(text);u.lang='zh-CN';u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function say(i,who){var p=PHRASES[i];if(!p)return;bubble=who+': '+p[0]+' '+p[1]+' — '+p[2];speak(p[0]);clearTimeout(bubbleTimer);bubbleTimer=setTimeout(function(){bubble='';render()},5000);render()}
/* Шинэ нүүдэл ирэхэд: бодын нэр, идсэн бол 吃, шахад 将军 */
function announce(){
  if(moves.length===seenMoves)return;
  var fresh=moves.length===seenMoves+1;seenMoves=moves.length;if(!fresh)return;
  var pos=positions(),u=moves[moves.length-1],prev=pos[pos.length-2],to=C.index(u.slice(2,4)),piece=NAME[state.b[to].toLowerCase()][0];
  var took=prev.b[to]!=='.'||(prev.b[C.index(u.slice(0,2))].toLowerCase()==='p'&&u[0]!==u[2]);
  speak(result&&C.check(state)?'将杀':piece+(took?'，吃':'')+(C.check(state)?'，将军':''))}
function mySide(){return !R?0:seats.w===R.id?1:seats.b===R.id?-1:0}
function newCode(){var c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',a=new Uint8Array(5),o='';crypto.getRandomValues(a);for(var i=0;i<5;i++)o+=c[a[i]%c.length];return o}
function replay(list){var s=C.fromFen(START);for(var i=0;i<list.length;i++){var m=find(s,list[i]);if(!m)return null;s=C.apply(s,m)}return s}
function find(s,uci){return C.legal(s).find(function(x){return C.moveKey(x)===uci})}
function posKey(s){return C.toFen(s).split(' ').slice(0,4).join(' ')}
function outcome(){
  if(!C.legal(state).length)return C.check(state)?(state.t===1?'Хар':'Цагаан')+' яллаа · 将杀 jiāngshā (мат)':'Пат · 和棋 héqí (тэнцээ)';
  if(state.half>=100)return 'Тэнцээ · 50 нүүдлийн дүрэм';
  var s=C.fromFen(START),seen={},k;for(var i=0;i<moves.length;i++){s=C.apply(s,find(s,moves[i]));k=posKey(s);seen[k]=(seen[k]||0)+1}
  if(k&&seen[k]>=3)return 'Тэнцээ · байрлал 3 давтагдсан';
  var rest=state.b.filter(function(p){return p!=='.'&&p.toLowerCase()!=='k'});
  if(!rest.length||(rest.length===1&&/[bn]/i.test(rest[0])))return 'Тэнцээ · мат тавих бод хүрэхгүй';
  return ''}
function snapshot(){return {seats:seats,names:names,moves:moves,result:result}}
function share(){if(R&&isHost)R.emit('state',snapshot())}
function save(){try{if(R)sessionStorage.setItem('hsk-chess-room',JSON.stringify({code:code,isHost:isHost,s:snapshot()}))}catch(e){}}
function adopt(s){var next=replay(s.moves||[]);if(!next)return;seats=s.seats;names=s.names;moves=s.moves.slice();state=next;result=s.result||'';selected=-1}
/* Нүүдлийг зөвхөн эзэн (host) баталгаажуулна. */
function hostMove(peer,uci){
  var side=state.t===1?'w':'b';if(result||!seats.w||!seats.b||seats[side]!==peer)return;
  var m=find(state,uci);if(!m)return;
  state=C.apply(state,m);moves.push(uci);result=outcome();selected=-1;sync()}
function hostAct(peer,a){
  if(a.k==='move')return hostMove(peer,a.uci);
  if(a.k==='resign'&&!result&&(peer===seats.w||peer===seats.b)){result=(peer===seats.w?'Хар':'Цагаан')+' яллаа · 认输 rènshū (бууж өгсөн)';sync()}
  if(a.k==='rematch'&&result&&(peer===seats.w||peer===seats.b)){seats={w:seats.b,b:seats.w};names={w:names.b,b:names.w};moves=[];state=C.fromFen(START);result='';selected=-1;sync()}
}
function sync(){save();share();render()}
function act(a){if(isHost)hostAct(R.id,a);else R.emit('act',a)}
function connect(c,host){
  msg='Холбогдож байна…';render();
  return window.HSKRoom.join('chess-'+c).then(function(room){
    R=room;code=c;isHost=host;msg='';
    R.on('say',function(m){say(+m.data.i,String(m.data.n||'Тоглогч').slice(0,14))});
    if(host){
      if(!seats.w&&!seats.b){seats.w=R.id;names.w=myName}
      R.on('join',function(m){
        var free=!seats.w?'w':!seats.b?'b':'';
        if(free&&seats.w!==m.peer&&seats.b!==m.peer){seats[free]=m.peer;names[free]=String(m.data&&m.data.n||'Тоглогч').slice(0,14)}
        sync()});
      R.on('act',function(m){hostAct(m.peer,m.data||{})});
      sync();
    }else{
      R.on('state',function(m){adopt(m.data);save();render()});
      var tries=0,ask=function(){if(!R)return;if(mySide()||seats.w&&seats.b)return;if(++tries>8){msg='Өрөө олдсонгүй. Кодоо шалгаад, найзаа хуудсаа нээлттэй байлгахыг хүс.';render();return}R.emit('join',{n:myName});setTimeout(ask,1200)};
      ask();R.emit('join',{n:myName});
    }
    render();
  }).catch(function(){R=null;msg='Холбогдож чадсангүй. Интернэтээ шалгана уу.';render()});
}
function leave(){if(R)R.leave();R=null;code='';seats={w:'',b:''};names={w:'',b:''};moves=[];state=C.fromFen(START);result='';msg='';try{sessionStorage.removeItem('hsk-chess-room')}catch(e){}history.replaceState(null,'',location.pathname);render()}
function renderMenu(){
  var invited=(new URLSearchParams(location.search).get('room')||'').toUpperCase().slice(0,5);
  root.innerHTML='<div class="g-card"><label>Таны нэр<input id="nm" maxlength="14" value="'+esc(myName)+'" placeholder="Бямба"></label><button data-create>♟ Шинэ өрөө үүсгэх</button></div>'+
    '<div class="g-card"><label>Найзын өрөөний код<input id="cd" maxlength="5" value="'+esc(invited)+'" autocapitalize="characters" autocomplete="off"></label><button data-join>Нэгдэх</button></div><p class="g-msg">'+esc(msg)+'</p>'}
function render(){
  if(!R){renderMenu();return}
  announce();setTimeout(analyze,0);
  var me=mySide(),flip=me===-1,ready=seats.w&&seats.b,targets=C.legal(state).filter(function(m){return m[0]===selected}).map(function(m){return m[1]});
  var last=moves.length?gradeOf(moves.length-1):null,lastFrom=-1,lastTo=-1,lastNote='';
  if(moves.length){var u=moves[moves.length-1];lastFrom=C.index(u.slice(0,2));lastTo=C.index(u.slice(2,4));var n=NAME[state.b[lastTo].toLowerCase()];lastNote=n[0]+' '+n[1]+' ('+n[2]+') '+u.slice(0,2)+' → '+u.slice(2,4)+(C.check(state)?' · 将军 jiāngjūn (шах)':'')}
  var board='';for(var v=0;v<64;v++){var x=flip?63-v:v,r=x>>3,c=x&7,i=r*16+c,p=state.b[i],col=C.color(p);
    board+='<button type="button" class="sq '+((r+c)%2?'dark':'light')+(i===selected?' sel':'')+(i===lastFrom||i===lastTo?' last':'')+(targets.indexOf(i)>-1?' tgt':'')+'" data-at="'+i+'" aria-label="'+C.square(i)+'">'+(p==='.'?'':'<span class="'+(col===1?'wp':'bp')+(i===lastTo?' pop':'')+'">'+GLYPH[p.toUpperCase()]+'</span>')+(i===lastTo&&last?'<i class="badge '+last.g[4]+'">'+last.g[1]+'</i>':'')+'</button>'}
  var who=function(k){return '<span class="g-player'+(ready&&!result&&(state.t===1?'w':'b')===k?' on':'')+'">'+(k==='w'?'⚪ ':'⚫ ')+esc(seats[k]?names[k]||'Тоглогч':'хүлээж байна…')+(R.id===seats[k]?' (та)':'')+'</span>'};
  var status=result||(!ready?'Найзаа урь: доорх холбоосыг илгээ.':me===0?'Та үзэгч.':(state.t===me?'Таны ээлж':'Өрсөлдөгчийн ээлж')+(C.check(state)?' · Шах!':''));
  root.innerHTML='<div class="g-row"><b>Өрөө: '+esc(code)+'</b><button data-copy>Холбоос хуулах</button></div>'+
    '<div class="g-row">'+who(flip?'w':'b')+'</div><div class="board">'+board+'</div><div class="g-row">'+who(flip?'b':'w')+'</div>'+
    '<p class="g-status" aria-live="polite">'+esc(status)+'</p><p class="g-msg" lang="zh">'+esc(msg||lastNote)+'</p>'+
    '<p class="g-bubble" aria-live="polite" lang="zh">'+esc(bubble)+'</p>'+
    (me&&ready?'<div class="phr">'+PHRASES.map(function(p,i){return '<button data-say="'+i+'" title="'+p[2]+'"><b lang="zh">'+p[0]+'</b><small>'+p[2]+'</small></button>'}).join('')+'</div>':'')+
    analysisHTML()+
    '<div class="g-row">'+(me&&ready&&!result?'<button data-resign>Бууж өгөх</button>':'')+(me&&result?'<button data-rematch>Дахин тоглох (өнгө солих)</button>':'')+'<button data-sound aria-pressed="'+sound+'">'+(sound?'🔊':'🔇')+'</button><button data-leave>Гарах</button></div>';
  var d=root.querySelector('details');if(d)d.ontoggle=function(){openList=d.open}}
root.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-create')||b.hasAttribute('data-join')){
    var nm=root.querySelector('#nm'),cd=(root.querySelector('#cd').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
    myName=(nm.value.trim()||'Тоглогч').slice(0,14);try{localStorage.setItem('ludoName',myName)}catch(x){}
    if(b.hasAttribute('data-create'))connect(newCode(),true);else if(cd.length===5)connect(cd,false);else{msg='5 тэмдэгттэй код оруулна уу.';render()}
    return}
  if(b.hasAttribute('data-copy')){var url=location.origin+location.pathname+'?room='+code;(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(function(){msg='Холбоос хуулагдлаа.';render();msg=''}).catch(function(){prompt('Холбоос:',url)});return}
  if(b.hasAttribute('data-sound')){sound=!sound;try{localStorage.setItem('hsk-chess-sound',sound?'1':'0')}catch(x){}if(!sound&&window.speechSynthesis)speechSynthesis.cancel();render();return}
  if(b.dataset.say!==undefined){R.emit('say',{i:+b.dataset.say,n:myName});say(+b.dataset.say,'Та');return}
  if(b.hasAttribute('data-resign')){if(confirm('Бууж өгөх үү?'))act({k:'resign'});return}
  if(b.hasAttribute('data-rematch')){act({k:'rematch'});return}
  if(b.hasAttribute('data-leave')){leave();return}
  if(b.dataset.at!==undefined){
    var me=mySide(),i=+b.dataset.at;if(!me||result||state.t!==me||!seats.w||!seats.b)return;
    var opts=C.legal(state).filter(function(m){return m[0]===selected&&m[1]===i});
    if(opts.length){var m=opts[0];if(opts.length>1){var q=(prompt('Хүү хувирах: q=Бэрс, r=Тэрэг, b=Тэмээ, n=Морь','q')||'q').toLowerCase();m=opts.find(function(o){return o[2]===q})||opts[0]}selected=-1;act({k:'move',uci:C.moveKey(m)});render();return}
    selected=C.color(state.b[i])===me?i:-1;render()}
});
/* Refresh хийсэн бол өрөөндөө буцаж орно. */
var saved=null;try{saved=JSON.parse(sessionStorage.getItem('hsk-chess-room')||'null')}catch(e){}
if(saved&&saved.code){adopt(saved.s);connect(saved.code,saved.isHost)}else render();
if(quizEl)W.quiz(quizEl,null,'Ээлж хүлээх зуураа үг давт');
})();
