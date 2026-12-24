/* Online two-player chess with FIDE move rules and a synchronized game clock. */
(function(){
'use strict';
var root=document.getElementById('chessOnline'),C=window.HSKChessCore,FX=window.HSKArcadeFX;
if(!root||!C)return;
var START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
var PIECE={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟︎'};
var esc=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function coachCard(message,mood){var art=window.Hanzi&&window.Hanzi.svg?window.Hanzi.svg(mood||'think'):'<span aria-hidden="true">字</span>';return '<aside class="hz-coach" aria-live="polite"><div class="hz-coach-avatar">'+art+'</div><div class="hz-coach-copy"><b>Ханзи багш · 汉字老师</b><p>'+esc(message)+'</p></div></aside>'}
function coachAdvice(){
 if(result){if(/Шах мат/.test(result))return {m:'cheer',t:'Гоё тоглолт! Шах мат боллоо. Нүүдлүүдээ тэмдэглэлээс дахин хараад сурсан зүйлээ бататгаарай.'};if(/Тэнцээ|Пат/.test(result))return {m:'think',t:'Тэнцлээ. Дахин тоглохдоо хааны аюулгүй байдал болон бодны идэвхийг анхаараарай.'};return {m:'oops',t:'Тоглолт дууслаа. Нүүдлүүдээ тайван эргээд хараарай.'}}
 if(!moves.length)return {m:'hi',t:'Сайн уу! Төвийн e4 эсвэл d4 нүдийг эзэлж, морь ба тэмээгээ хөгжүүлээрэй.'};
 if(C.check(state))return {m:'oops',t:'Шах байна! Хаанаа хөдөлгөх, довтлогчийг авах эсвэл замыг хаах хууль ёсны нүүдлээ сонгоорой.'};
 var before=replay(moves.slice(0,-1)),last=moves[moves.length-1],from=C.index(last.slice(0,2)),to=C.index(last.slice(2,4)),piece=before&&before.b[from],captured=before&&before.b[to];
 if(captured&&captured!=='.')return {m:'cheer',t:'Бод авлаа! Одоо өрсөлдөгчийн дараагийн заналхийлэл болон өөрийн хамгаалалтгүй бод байгаа эсэхийг шалгаарай.'};
 if(piece&&piece.toLowerCase()==='p')return {m:'think',t:'Хүүгээ урагшлууллаа. Хүүний ард байгаа бод, сул нүд болон хааны хамгаалалтаа давхар анзаараарай.'};
 return {m:'think',t:'Сайн байна. Дараагийн нүүдлээсээ өмнө “өрсөлдөгч юу заналхийлж байна, миний бод хамгаалалттай юу?” гэж шалгаарай.'};
}
var R=null,code='',isHost=false,botMode=false,botWorker=null,botBusy=false,botReady=false,botFailed=false,botLevel=8,seats={w:'',b:''},names={w:'',b:''},moves=[],state=C.fromFen(START),selected=-1,promotion=null,result='',msg='',myName='',minutes=5,clock={initial:300000,w:300000,b:300000,active:null,startedAt:null};
try{myName=localStorage.getItem('ludoName')||'';minutes=+(localStorage.getItem('hsk-chess-minutes')||5)}catch(e){}
if([3,5,10].indexOf(minutes)<0)minutes=5;
function sideName(s){return s==='w'?'Цагаан':'Хар'}
function sideKey(){return state.t===1?'w':'b'}
function newCode(){var chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',a=new Uint8Array(5),out='';crypto.getRandomValues(a);for(var i=0;i<5;i++)out+=chars[a[i]%chars.length];return out}
function find(s,uci){return C.legal(s).find(function(m){return C.moveKey(m)===uci})}
function replay(list){var s=C.fromFen(START);for(var i=0;i<list.length;i++){var m=find(s,list[i]);if(!m)return null;s=C.apply(s,m)}return s}
function positionKey(s){var f=C.toFen(s).split(' '),ep=f[3];if(ep!=='-'&&!C.legal(s).some(function(m){return m[3]==='ep'}))ep='-';return f.slice(0,3).join(' ')+' '+ep}
function repetitions(){var s=C.fromFen(START),seen={};seen[positionKey(s)]=1;for(var i=0;i<moves.length;i++){var m=find(s,moves[i]);if(!m)break;s=C.apply(s,m);var k=positionKey(s);seen[k]=(seen[k]||0)+1}return seen[positionKey(state)]||1}
function claimReason(){if(state.half>=100)return '50 нүүдлийн дүрэм';if(repetitions()>=3)return 'гурван удаагийн давталт';return ''}
function outcome(){
 var ms=C.legal(state);if(!ms.length)return C.check(state)?sideName(state.t===1?'b':'w')+' яллаа · Шах мат!':'Пат · Тэнцээ';
 if(C.insufficient(state))return 'Мат тавих боломжгүй · Тэнцээ';
 if(state.half>=150)return '75 нүүдлийн дүрэм · Тэнцээ';
 if(repetitions()>=5)return 'Таван удаагийн давталт · Тэнцээ';
 return '';
}
function freshClock(){return {initial:minutes*60000,w:minutes*60000,b:minutes*60000,active:null,startedAt:null}}
function clockAt(now){var c={initial:clock.initial,w:clock.w,b:clock.b,active:clock.active,startedAt:clock.startedAt};if(c.active&&c.startedAt&&!result){var elapsed=Math.max(0,now-c.startedAt);c[c.active]=Math.max(0,c[c.active]-elapsed)}return c}
function formatTime(ms){ms=Math.max(0,ms);var total=Math.ceil(ms/1000),m=Math.floor(total/60),s=total%60;return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
function startClockIfReady(){if(seats.w&&seats.b&&!result&&!clock.startedAt){clock.active=sideKey();clock.startedAt=Date.now()}}
function clockTimeout(side){var winner=side==='w'?'b':'w';result=C.insufficient(state)?'Цаг дууслаа · Мат тавих боломжгүй тул тэнцээ':sideName(winner)+' яллаа · '+sideName(side)+'-ын цаг дууслаа';clock[side]=0;clock.active=null;clock.startedAt=null}
function updateClockDisplay(){
 var c=clockAt(Date.now());['w','b'].forEach(function(k){var el=root.querySelector('[data-clock="'+k+'"]');if(el){el.textContent=formatTime(c[k]);el.classList.toggle('active',clock.active===k&&!result);el.classList.toggle('low',c[k]<=10000)}})
}
function hostTick(){if(!R||!isHost||!clock.active||!clock.startedAt||result)return;var c=clockAt(Date.now());if(c[c.active]<=0){var side=c.active;clock=c;clockTimeout(side);sync()}else updateClockDisplay()}
function snapshot(){return {seats:seats,names:names,moves:moves.slice(),result:result,clock:clock,minutes:minutes}}
function share(){if(!botMode&&R&&isHost)R.emit('state',snapshot())}
function save(){if(botMode)return;try{if(R)sessionStorage.setItem('hsk-chess-room',JSON.stringify({code:code,isHost:isHost,s:snapshot()}))}catch(e){}}
function sync(){startClockIfReady();save();share();render()}
function adopt(s){var next=replay(s.moves||[]);if(!next)return;seats=s.seats||seats;names=s.names||names;moves=(s.moves||[]).slice();state=next;result=s.result||'';if(s.clock)clock=s.clock;if(s.minutes)minutes=s.minutes;selected=-1;promotion=null}
function mySide(){return botMode?1:!R?0:seats.w===R.id?1:seats.b===R.id?-1:0}
function hostMove(peer,uci){
 var side=sideKey();if(result||!seats.w||!seats.b||seats[side]!==peer)return;
 var c=clockAt(Date.now());if(c[side]<=0){clock=c;clockTimeout(side);sync();return}
 var m=find(state,uci);if(!m)return;var captured=state.b[C.index(uci.slice(2,4))];
 clock=c;clock.active=null;clock.startedAt=null;
 state=C.apply(state,m);moves.push(uci);result=outcome();selected=-1;promotion=null;if(FX)FX.sound((captured&&captured!=='.')||m[3]==='ep'?'win':'tile');if(result&&FX)FX.sound('win');
 if(!result){clock.active=sideKey();clock.startedAt=Date.now()}
 sync();
 if(botMode&&state.t===-1&&!result)requestBotMove();
}
function hostAct(peer,a){
 if(a.k==='move')return hostMove(peer,a.uci);
 if(a.k==='resign'&&!result&&(peer===seats.w||peer===seats.b)){result=sideName(peer===seats.w?'b':'w')+' яллаа · Бууж өгсөн';clock.active=null;clock.startedAt=null;sync()}
 if(a.k==='claim'&&!result&&peer===seats[sideKey()]){var why=claimReason();if(why){result='Тэнцээ · '+why+' зарлав';clock.active=null;clock.startedAt=null;sync()}}
 if(a.k==='rematch'&&result&&(peer===seats.w||peer===seats.b)){if(!botMode){seats={w:seats.b,b:seats.w};names={w:names.b,b:names.w}}moves=[];state=C.fromFen(START);result='';selected=-1;promotion=null;clock=freshClock();sync()}
}
function act(a){if(isHost)hostAct(R.id,a);else R.emit('act',a)}
function connect(c,host,control){
 msg='Өрөөнд холбогдож байна…';render();
 return window.HSKRoom.join('chess-'+c).then(function(room){
  R=room;code=c;isHost=host;R.on('say',function(m){var d=m.data||{};showSay(+d.i,String(d.n||'Өрсөлдөгч').slice(0,14))});msg='';try{history.replaceState(null,'',location.pathname+'?room='+encodeURIComponent(c))}catch(e){}R.onStatus(function(status){if(status==='SUBSCRIBED'){msg='Холболт сэргэсэн.';if(isHost)share();else R.emit('join',{n:myName});render()}else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED'){msg='Онлайн холболт тасарлаа. Интернэтээ шалгаарай — автоматаар дахин холбогдохыг оролдоно.';render()}});
  if(host){minutes=control||minutes;if(saved&&saved.isHost&&saved.code===c&&saved.s){seats=saved.s.seats||seats;names=saved.s.names||names;moves=(saved.s.moves||[]).slice();state=replay(moves)||C.fromFen(START);result=saved.s.result||'';clock=saved.s.clock||freshClock();}else{clock=freshClock();seats={w:R.id,b:''};names={w:myName,b:''};}if(!seats.w)seats.w=R.id;names.w=names.w||myName;
   R.on('join',function(m){var free=!seats.w?'w':!seats.b?'b':'';if(free&&seats.w!==m.peer&&seats.b!==m.peer){seats[free]=m.peer;names[free]=String(m.data&&m.data.n||'Тоглогч').slice(0,14)}sync()});
   R.on('act',function(m){hostAct(m.peer,m.data||{})});sync();
  }else{
   R.on('state',function(m){adopt(m.data);save();render()});
   var tries=0,ask=function(){if(!R)return;if(mySide()||seats.w&&seats.b)return;if(++tries>10){msg='Өрөө олдсонгүй. Кодоо шалгаарай.';render();return}R.emit('join',{n:myName});setTimeout(ask,1200)};
   ask();R.emit('join',{n:myName});
  }
  render();
 }).catch(function(err){R=null;msg='Өрөөнд холбогдож чадсангүй ('+(err&&err.message||'алдаа')+'). Интернэтээ шалгаад дахин оролдоно уу.';render()});
}
function leave(){var wasBot=botMode;if(botWorker){botWorker.terminate();botWorker=null}botBusy=false;botReady=false;botFailed=false;botMode=false;if(R&&!wasBot&&R.leave)R.leave();R=null;code='';seats={w:'',b:''};names={w:'',b:''};moves=[];state=C.fromFen(START);result='';msg='';clock=freshClock();try{sessionStorage.removeItem('hsk-chess-room')}catch(e){}history.replaceState(null,'',location.pathname);render()}
function sanList(){var s=C.fromFen(START),out=[];moves.forEach(function(u,i){var m=find(s,u);if(!m)return;out.push({n:Math.floor(i/2)+1,side:i%2?'b':'w',san:C.san(s,m)});s=C.apply(s,m)});return out}
function startBotGame(){botMode=true;try{sessionStorage.removeItem('hsk-chess-room')}catch(e){}isHost=true;code='BOT';R={id:'local-human',emit:function(){return Promise.resolve()}};seats={w:'local-human',b:'local-bot'};names={w:myName||'Тоглогч',b:'Stockfish · '+botLevel};moves=[];state=C.fromFen(START);selected=-1;promotion=null;result='';msg='Тоглоом эхэллээ. Та цагаанаар нүүнэ.';clock=freshClock();clock.active='w';clock.startedAt=Date.now();botBusy=false;botReady=false;botFailed=false;initBotWorker();render()}
function startBotSearch(){if(!botMode||!botWorker||!botReady||!botBusy||state.t!==-1||result)return;botWorker.postMessage('position startpos moves '+moves.join(' '));botWorker.postMessage('go movetime '+(botLevel>=15?1400:botLevel<=3?350:750))}
function initBotWorker(){if(botWorker)return true;try{botWorker=new Worker('js/vendor/stockfish/stockfish-19-lite-single.js');botReady=false;botWorker.onmessage=function(ev){var line=String(ev.data||'').trim();if(line==='uciok'){botWorker.postMessage('setoption name Skill Level value '+(botLevel<=1?0:botLevel));botWorker.postMessage('isready');return}if(line==='readyok'){botReady=true;startBotSearch();return}if(line.indexOf('bestmove ')===0){var uci=line.split(/\s+/)[1];if(botLevel<=1&&uci&&uci!=='(none)'&&Math.random()<.45)uci=beginnerMove()||uci;botBusy=false;if(uci&&uci!=='(none)'&&botMode&&state.t===-1&&!result)hostMove('local-bot',uci)}};botWorker.onerror=function(){var retry=botBusy;botBusy=false;botReady=false;botFailed=true;if(botWorker){botWorker.terminate();botWorker=null}msg='Stockfish ачаалж чадсангүй. Түр нөөц бот ашиглана.';render();if(retry)fallbackBotMove()};botWorker.postMessage('uci');return true}catch(e){botWorker=null;botReady=false;botFailed=true;return false}}
function requestBotMove(){if(!botMode||result||state.t!==-1||botBusy)return;botBusy=true;if(botFailed){fallbackBotMove();return}if(botWorker){startBotSearch();return}if(!initBotWorker())fallbackBotMove()}
function beginnerMove(){var legal=C.legal(state);return legal.length?C.moveKey(legal[Math.floor(Math.random()*legal.length)]):null}
function fallbackBotMove(){if(!botMode||result||state.t!==-1)return;var legal=C.legal(state);if(!legal.length)return;var m=legal[Math.floor(Math.random()*legal.length)];hostMove('local-bot',C.moveKey(m))}
function renderMenu(){
 var invited=(new URLSearchParams(location.search).get('room')||'').toUpperCase().slice(0,5);
 root.innerHTML='<section class="chess-card chess-setup">'+coachCard('Боттой дасгал хийх эсвэл найзтайгаа онлайн тогло. Нүүдэл бүрийн дараа Ханзи багш зөвлөгөө өгнө.','hi')+'<div class="chess-kicker">HSK5JI · CHESS ARENA</div><h2>Шатар · 国际象棋</h2><p>Stockfish хөдөлгүүртэй бот эсвэл найзтайгаа тоглоорой.</p><label class="chess-label" for="nm">Тоглогчийн нэр</label><input id="nm" maxlength="14" value="'+esc(myName)+'" placeholder="Таны нэр"><div class="chess-label">Ботын түвшин</div><div class="chess-time-options">'+[1,3,8,15].map(function(n){return '<button type="button" data-bot-level="'+n+'" class="'+(botLevel===n?'selected':'')+'">'+({1:'Анхлан',3:'Амархан',8:'Дунд',15:'Хэцүү'})[n]+'</button>'}).join('')+'</div><button class="chess-primary" data-bot>♟ Боттой тоглох</button><div class="chess-separator"><span>эсвэл найзтайгаа</span></div><div class="chess-label">Тоглолтын хугацаа</div><div class="chess-time-options">'+[3,5,10].map(function(n){return '<button type="button" data-minutes="'+n+'" class="'+(minutes===n?'selected':'')+'">'+n+' мин</button>'}).join('')+'</div><button class="chess-secondary" data-create>＋ Онлайн өрөө үүсгэх</button><label class="chess-label" for="cd">Найзын өрөөний код</label><input id="cd" maxlength="5" value="'+esc(invited)+'" autocapitalize="characters" autocomplete="off" placeholder="ABCDE"><button class="chess-secondary" data-join>Өрөөнд нэгдэх</button><p class="chess-message">'+esc(msg)+'</p></section>';
}
var PHRASES=[['你好','nǐ hǎo','Сайн уу'],['很高兴认识你','hěn gāoxìng rènshi nǐ','Танилцсандаа баяртай'],['我们开始吧','wǒmen kāishǐ ba','Эхэлцгээе'],['加油','jiāyóu','Амжилт'],['谢谢','xièxie','Баярлалаа'],['再见','zàijiàn','Баяртай'],['该你了','gāi nǐ le','Чиний ээлж'],['快一点','kuài yìdiǎn','Хурдал'],['等一下','děng yíxià','Түр хүлээ'],['让我想想','ràng wǒ xiǎngxiang','Бодоод үзье'],['将军','jiāngjūn','Шах'],['我吃了','wǒ chī le','Идлээ шүү'],['小心','xiǎoxīn','Болгоомжил'],['你确定吗','nǐ quèdìng ma','Итгэлтэй байна уу'],['好棋','hǎo qí','Сайхан нүүдэл'],['太厉害了','tài lìhai le','Мундаг юм'],['你很聪明','nǐ hěn cōngming','Чи ухаантай юм'],['没关系','méi guānxi','Зүгээр ээ'],['别灰心','bié huīxīn','Бүү шантар'],['下得好','xià de hǎo','Сайн тоглолоо'],['哎呀','āiyā','Пөөх'],['不会吧','bú huì ba','Арай үгүй байлгүй'],['我错了','wǒ cuò le','Алдчихлаа'],['你等着','nǐ děngzhe','Хүлээж бай'],['哈哈','hāhā','Ха ха'],['再来一局','zài lái yì jú','Дахиад нэг']],
 GROUPS=[['Мэнд',0,6],['Тоглолт',6,14],['Урам',14,20],['Хөгжилтэй',20,26]],tabIx=1,bubble='',bubbleTimer=null;
function speak(t){if(FX&&!FX.soundEnabled)return;try{var u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function showSay(i,who){var p=PHRASES[i];if(!p)return;bubble=who+': '+p[0]+' '+p[1]+' — '+p[2];speak(p[0]);clearTimeout(bubbleTimer);bubbleTimer=setTimeout(function(){bubble='';render()},6000);render()}
function phrasesHtml(){
 return '<details class="chess-say" open><summary>💬 Тоглох үеийн хэллэг</summary>'+(bubble?'<p class="chess-bubble" aria-live="polite">'+esc(bubble)+'</p>':'')+
 '<div class="say-tabs">'+GROUPS.map(function(g,i){return '<button type="button" data-tab="'+i+'" class="'+(i===tabIx?'active':'')+'">'+g[0]+'</button>'}).join('')+'</div>'+
 '<div class="say-grid">'+PHRASES.slice(GROUPS[tabIx][1],GROUPS[tabIx][2]).map(function(p,i){return '<button type="button" data-say="'+(GROUPS[tabIx][1]+i)+'"><b lang="zh">'+p[0]+'</b><i>'+esc(p[1])+'</i><small>'+esc(p[2])+'</small></button>'}).join('')+'</div></details>'
}
var animCount=-1,pendingMv=null,pendingTimer=null;
function slideOne(f,t,flash){var fe=root.querySelector('[data-at="'+f+'"]'),te=root.querySelector('[data-at="'+t+'"]'),pc=te&&te.querySelector('span');if(!fe||!te||!pc)return;
 var a=fe.getBoundingClientRect(),b=te.getBoundingClientRect();pc.style.transition='none';pc.style.position='relative';pc.style.zIndex='6';pc.style.transform='translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px)';pc.getBoundingClientRect();
 pc.style.transition='transform .26s cubic-bezier(.2,.8,.2,1)';pc.style.transform='translate(0,0)';if(flash)te.classList.add('flash');
 setTimeout(function(){pc.style.transition='';pc.style.transform='';pc.style.zIndex='';te.classList.remove('flash')},420)}
function slideMove(u){if(!u||u.length<4)return;var f=C.index(u.slice(0,2)),t=C.index(u.slice(2,4));slideOne(f,t,true);
 var te=root.querySelector('[data-at="'+t+'"] span');var rank=t>>4;
 if(te&&Math.abs((f&15)-(t&15))===2&&(f&15)===4&&/♔|♚/.test(te.textContent)){if((t&15)===6)slideOne(rank*16+7,rank*16+5);else slideOne(rank*16+0,rank*16+3)}}
function animateAfterRender(){
 var n=moves.length,u=null;
 if(animCount<0||n<animCount){animCount=n;pendingMv=null;return}
 if(n>animCount){if(n-animCount===1){u=moves[n-1];if(pendingMv&&pendingMv.done&&pendingMv.u===u)u=null}animCount=n;pendingMv=null}
 else if(pendingMv&&!pendingMv.done&&pendingMv.len===n){u=pendingMv.u;pendingMv.done=true}
 if(u)slideMove(u)}
function setPending(u){var f=C.index(u.slice(0,2)),t=C.index(u.slice(2,4));pendingMv={u:u,from:f,to:t,len:moves.length,done:false};clearTimeout(pendingTimer);pendingTimer=setTimeout(function(){if(pendingMv){pendingMv=null;render()}},3000)}
function render(){
 if(!R){renderMenu();return}
 var me=mySide(),ready=!!(seats.w&&seats.b),side=sideKey(),targets=C.legal(state).filter(function(m){return m[0]===selected}).map(function(m){return m[1]});
 var board='';for(var i=0;i<64;i++){var r=i>>3,c=i&7,sqIndex=r*16+c,p=state.b[sqIndex],pv=pendingMv&&pendingMv.len===moves.length?pendingMv:null,legal=targets.indexOf(sqIndex)!==-1,lastFrom=-1,lastTo=-1;if(moves.length){lastFrom=C.index(moves[moves.length-1].slice(0,2));lastTo=C.index(moves[moves.length-1].slice(2,4))}
  if(pv){if(sqIndex===pv.from)p='.';else if(sqIndex===pv.to)p=state.b[pv.from]}
  board+='<button type="button" class="chess-square '+((r+c)%2?'dark':'light')+(sqIndex===selected?' selected':'')+(legal?' legal':'')+(sqIndex===lastFrom||sqIndex===lastTo?' last':'')+'" data-at="'+sqIndex+'" aria-label="'+C.square(sqIndex)+'">'+(p==='.'?'':'<span class="'+(C.color(p)===1?'white-piece':'black-piece')+'">'+PIECE[p]+'</span>')+(c===0?'<small class="rank">'+(8-r)+'</small>':'')+(r===7?'<small class="file">'+String.fromCharCode(97+c)+'</small>':'')+'</button>'
 }
 var clocks=clockAt(Date.now()),movesHtml=sanList().map(function(m){return '<span class="chess-move"><small>'+m.n+(m.side==='w'?'.':'…')+'</small> '+esc(m.san)+'</span>'}).join('')||'<span class="chess-muted">Нүүдэл хараахан хийгдээгүй байна.</span>';
 var status=result||(!ready?'Найз нэгдэхийг хүлээж байна…':me===0?'Та үзэгчээр холбогдсон байна.':(state.t===me?'Таны нүүдэл':'Өрсөлдөгчийн нүүдэл')+(C.check(state)?' · Шах!':''));
 var promotionHtml=promotion?'<div class="chess-promotion"><b>Хүүг ямар бод болгох вэ?</b>'+['q','r','b','n'].map(function(p){return '<button data-promote="'+p+'">'+PIECE[p.toUpperCase()]+' '+({q:'Бэрс',r:'Тэрэг',b:'Тэмээ',n:'Морь'})[p]+'</button>'}).join('')+'<button data-cancel-promo class="chess-secondary">Болих</button></div>':'';
 root.innerHTML='<section class="chess-card"><div class="chess-topline"><span class="chess-kicker">HSK5JI · CHESS</span><span class="chess-room">Өрөө '+esc(code)+' · '+minutes+' мин</span><button data-sound-toggle class="chess-secondary" aria-label="Дуу асаах эсвэл унтраах">'+(FX&&FX.soundEnabled?'🔊':'🔇')+'</button></div><div class="chess-players"><div class="chess-player '+(side==='b'?'turn':'')+'"><span>⚫ '+esc(names.b||'Хар · хүлээж байна')+'</span><strong data-clock="b">'+formatTime(clocks.b)+'</strong></div><div class="chess-player '+(side==='w'?'turn':'')+'"><span>⚪ '+esc(names.w||'Цагаан · хүлээж байна')+'</span><strong data-clock="w">'+formatTime(clocks.w)+'</strong></div></div><div class="chess-board" role="group" aria-label="Шатрын самбар">'+board+'</div><p class="chess-status" aria-live="polite">'+esc(status)+'</p>'+coachCard(coachAdvice().t,coachAdvice().m)+promotionHtml+'<div class="chess-controls">'+(!result&&me&&ready?'<button data-resign class="chess-secondary">Бууж өгөх</button>':'')+(!result&&me&&ready&&claimReason()?'<button data-claim class="chess-secondary">Тэнцээ зарлах · '+esc(claimReason())+'</button>':'')+(result&&me?'<button data-rematch class="chess-primary">Дахин тоглох · Өнгө солих</button>':'')+'<button data-copy class="chess-secondary">Холбоос хуулах</button><button data-leave class="chess-secondary">Гарах</button></div>'+(me&&ready?phrasesHtml():'')+'<details class="chess-moves"><summary>Нүүдлийн тэмдэглэл · '+moves.length+'</summary><div>'+movesHtml+'</div></details><p class="chess-message">'+esc(msg)+'</p></section>';
 updateClockDisplay();animateAfterRender();
}
function clickSquare(i){
 if(result||promotion||!R||!mySide()||!seats.w||!seats.b||state.t!==(mySide()===1?1:-1))return;
 var valid=C.legal(state),options=valid.filter(function(m){return m[0]===selected&&m[1]===i});
 if(options.length){if(options.length>1){promotion=options;render();return}submitMove(options[0]);return}
 selected=C.color(state.b[i])===(mySide()===1?1:-1)?i:-1;render();
}
function submitMove(m){var u=C.moveKey(m);selected=-1;promotion=null;if(isHost)hostMove(R.id,u);else{R.emit('act',{k:'move',uci:u});setPending(u);render()}}
root.addEventListener('click',function(e){
 var b=e.target.closest('button');if(!b)return;
 if(b.dataset.minutes){minutes=+b.dataset.minutes;try{localStorage.setItem('hsk-chess-minutes',String(minutes))}catch(x){}renderMenu();return}
 if(b.dataset.botLevel){botLevel=+b.dataset.botLevel;renderMenu();return}
 if(b.hasAttribute('data-bot')){var nmBot=root.querySelector('#nm');myName=(nmBot&&nmBot.value.trim()||myName||'Тоглогч').slice(0,14);try{localStorage.setItem('ludoName',myName)}catch(x){}startBotGame();return}
 if(b.hasAttribute('data-create')||b.hasAttribute('data-join')){
  var nm=root.querySelector('#nm'),cd=root.querySelector('#cd'),v=(cd&&cd.value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');myName=(nm&&nm.value.trim()||myName||'Тоглогч').slice(0,14);try{localStorage.setItem('ludoName',myName)}catch(x){}
  if(b.hasAttribute('data-create'))connect(newCode(),true,minutes);else if(v.length===5)connect(v,false);else{msg='5 тэмдэгттэй код оруулна уу.';renderMenu()}return
 }
 if(b.dataset.tab!==undefined){tabIx=+b.dataset.tab;render();return}
 if(b.dataset.say!==undefined){var i=+b.dataset.say;if(PHRASES[i]&&R){R.emit('say',{i:i,n:myName||'Тоглогч'});showSay(i,'Та')}return}
 if(b.dataset.at!==undefined){clickSquare(+b.dataset.at);return}
 if(b.dataset.promote){var m=promotion&&promotion.find(function(x){return x[2]===b.dataset.promote});if(m)submitMove(m);return}
 if(b.hasAttribute('data-cancel-promo')){promotion=null;render();return}
 if(b.hasAttribute('data-copy')){var url=location.origin+location.pathname+'?room='+code;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(function(){msg='Холбоос хуулагдлаа.';render()}).catch(function(){prompt('Холбоос:',url)});else prompt('Холбоос:',url);return}
 if(b.hasAttribute('data-resign')){if(confirm('Тоглолтоос бууж өгөх үү?'))act({k:'resign'});return}
 if(b.hasAttribute('data-claim')){act({k:'claim'});return}
 if(b.hasAttribute('data-rematch')){act({k:'rematch'});return}
 if(b.hasAttribute('data-leave')){leave();return}
});
root.addEventListener('change',function(e){if(e.target.id==='nm')myName=e.target.value.trim().slice(0,14)});
setInterval(function(){if(R&&isHost)hostTick();else updateClockDisplay()},250);
var saved=null;try{saved=JSON.parse(sessionStorage.getItem('hsk-chess-room')||'null')}catch(e){}
if(saved&&saved.code){minutes=saved.s&&saved.s.minutes||minutes;adopt(saved.s);connect(saved.code,saved.isHost,minutes)}else render();
})();