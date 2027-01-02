/* HSK5ji Mini Game Arcade — five quick Chinese-learning games. */
(function(){
'use strict';
var root=document.getElementById('miniArcade'),W=window.HSKWords,FX=window.HSKArcadeFX;
if(!root||!W)return;
var words=[],level=0,mode='home',score=0,combo=0,round=0,locked=false,selected=[],pairs=[],idiomNow=null,idiomUsed=[],sessionSaved=false,idiomBank=window.HSKIdiomChainData||[]
try{level=+localStorage.getItem('hsk-play-level')||0}catch(e){}
var idioms=idiomBank.map(function(x){return {h:x[0],p:x[1],m:x[2]};});
function esc(v){return W.esc(v)}
function shuffle(a){return W.shuffle(a)}
function pickPool(){var p=words.filter(function(w){return !level||w.lv===level});return p.length>=8?p:words}
function say(h){if(!('speechSynthesis'in window))return;try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(h);u.lang='zh-CN';u.rate=.88;speechSynthesis.speak(u)}catch(e){}}
function ping(ok){if(FX)FX.sound(ok?'win':'error')}
function award(ok,amount){round++;if(ok){combo++;score+=amount+(combo>1?Math.min(combo,5)*2:0);ping(true)}else{combo=0;ping(false)}saveStats()}
function saveStats(finished){
  if(sessionSaved)return;
  try{
    var stats=JSON.parse(localStorage.getItem('hsk-mini-arcade-stats')||'{}');
    stats.best=Math.max(stats.best||0,score);
    if(finished){
      stats.xp=(stats.xp||0)+score;
      stats.games=stats.games||{};
      stats.games[mode]=(stats.games[mode]||0)+1;
    }
    localStorage.setItem('hsk-mini-arcade-stats',JSON.stringify(stats));
    if(finished)sessionSaved=true;
  }catch(e){}
}
function header(title,sub){return '<div class="mini-top"><button data-home>← Arcade</button><span>🐼 MINI ARCADE</span><button data-sound-toggle aria-label="Дуу">🔊</button></div><div class="mini-title"><small>HSK1–6 · 中文学习</small><h1>'+title+'</h1><p>'+sub+'</p></div><div class="mini-score"><span>⭐ '+score+' XP</span><span>🔥 Combo ×'+combo+'</span><span>🎯 '+round+' сорил</span></div>'}
function home(){
 mode='home';var stats={};try{stats=JSON.parse(localStorage.getItem('hsk-mini-arcade-stats')||'{}')}catch(e){}
 root.innerHTML='<a class="mini-back" href="games.html">← Тоглоомын төв</a><header class="mini-hero"><span>🐼 HSK5ji · 游戏乐园</span><h1>Mini Game Arcade</h1><p>Богино тоглоом, өдөр бүр шинэ үг. Тоглоод сур, сурсан зүйлээ тоглоомоор бататга!</p><div class="mini-hero-stats"><b>⭐ '+(stats.xp||0)+' XP</b><b>🏆 '+(stats.best||0)+' дээд оноо</b><b>🎮 5 мини тоглоом</b></div></header><section class="mini-level"><label for="miniLevel">Хятад хэлний түвшин</label><select id="miniLevel">'+[0,1,2,3,4,5,6].map(function(n){return '<option value="'+n+'" '+(n===level?'selected':'')+'>'+(n?'HSK '+n:'Бүх түвшин')+'</option>'}).join('')+'</select></section><section class="mini-grid">'+
card('match','🧩','连连看','Ханз ↔ Монгол утга','6 хос · Санах ой','mini-match')+
card('listen','🎧','听力闪电战','Сонсож таних сорил','Audio · Хурд','mini-listen')+
card('idiom','🐉','成语接龙','Хэлц үгийн гинжин холбоо','成语 · Үгийн сан','mini-idiom')+
card('puzzle','🀄','七巧板 · 汉字拼图','Үсгүүдийг зөв дараалалд эвлүүлэх','Puzzle · Ханз','mini-puzzle')+
card('merge','🔢','数字合成','2048 + Хятад үг','Logic · Vocabulary','mini-merge')+
'</section><p class="mini-note">💡 Зөв хариулт бүр оноо өгнө. Түвшнээ дээрээс сонгоорой. Тоглоомын эффектийг 🔊 товчоор унтрааж болно.</p>';
}
function card(id,icon,name,desc,tag,cls){return '<button class="mini-card '+cls+'" data-start="'+id+'"><span class="mini-card-icon">'+icon+'</span><b>'+name+'</b><small>'+desc+'</small><em>'+tag+'　↗</em></button>'}
function endScreen(title,detail){saveStats(true);root.innerHTML=header(title,detail)+'<section class="mini-end"><div>🎉</div><h2>Сайн тоглолоо!</h2><strong>+'+score+' XP</strong><p>'+detail+'</p><button data-replay>Дахин тоглох</button><button data-home>Arcade руу буцах</button></section>'}
function start(id){mode=id;score=0;combo=0;round=0;locked=false;selected=[];sessionSaved=false;if(id==='match')drawMatch();if(id==='listen')drawListen();if(id==='idiom')drawIdiomStart();if(id==='puzzle')drawPuzzle();if(id==='merge')drawMerge()}
function drawMatch(){
  var pool=W.sampleDistinct(pickPool(),6,'m');
  if(pool.length<6){root.innerHTML=header('连连看','Үгийн сан хүрэлцэхгүй байна.');return}
  pairs=shuffle(pool.map(function(w,i){return {id:i,type:'hanzi',label:w.h,w:w}}).concat(pool.map(function(w,i){return {id:i,type:'meaning',label:w.m,w:w}})));selected=[];locked=false;drawMatchBoard()}
function drawMatchBoard(){root.innerHTML=header('连连看 · Хосоо ол','Хоёр картыг эргүүлж, ханз болон монгол утгыг нь тааруулаарай.')+'<div class="mini-progress">Олсон хос · '+pairs.filter(function(p){return p.done}).length/2+' / 6</div><div class="match-board">'+pairs.map(function(p,i){var open=selected.indexOf(i)>=0||p.done;return '<button class="match-tile '+(open?'revealed':'')+(p.done?' matched':'')+'" data-pair="'+i+'" '+(p.done?'disabled':'')+'>'+ (open?(p.type==='hanzi'?'<b lang="zh">'+esc(p.label)+'</b>':'<span>'+esc(p.label)+'</span>'):'❔')+'</button>'}).join('')+'</div><p class="mini-feedback" aria-live="polite">Зургаан хосыг бүгдийг олоорой.</p>'}
function choosePair(i){if(locked||selected.indexOf(i)>=0||pairs[i].done)return;selected.push(i);drawMatchBoard();if(selected.length===2){locked=true;var a=pairs[selected[0]],b=pairs[selected[1]],ok=a.id===b.id&&a.type!==b.type;var fb=root.querySelector('.mini-feedback');if(ok){pairs[selected[0]].done=true;pairs[selected[1]].done=true;award(true,10);if(fb)fb.textContent='🎉 Зөв! '+a.w.h+' · '+a.w.p+' — '+a.w.m;say(a.w.h)}else{award(false,0);if(fb)fb.textContent='💡 Дахин оролдоорой!';}var board=pairs;setTimeout(function(){if(mode!=='match'||pairs!==board)return;if(pairs.every(function(p){return p.done}))endScreen('连连看 дууслаа','6 хосыг бүгдийг оллоо!');else{selected=[];locked=false;drawMatchBoard()}},ok?700:1050)}}
function drawListen(){
  locked=false;
  var pool=W.sampleDistinct(pickPool(),4,'p');
  if(pool.length<4){root.innerHTML=header('听力闪电战','Үгийн сан хүрэлцэхгүй байна.');return}
  var w=pool[0],choices=shuffle(pool);
  root.innerHTML=header('听力闪电战 · Сонсоод ол','Хятад үгийг сонсоод зөв ханз дээр дар. Хүсвэл дахин сонсож болно.')+'<section class="listen-card"><button class="listen-play" data-speak>🔊 Сонсох</button><p>Ямар үг сонсогдов?</p><div class="listen-choices">'+choices.map(function(c,i){return '<button data-listen="'+i+'" lang="zh">'+esc(c.h)+'</button>'}).join('')+'</div><p class="mini-feedback" aria-live="polite">Чихээ сайн тавиарай 👂</p></section>';root._listen={w:w,choices:choices}}
function answerListen(i){if(locked)return;locked=true;var q=root._listen,w=q.w,ok=q.choices[i]===w;root.querySelectorAll('[data-listen]').forEach(function(b,j){b.disabled=true;if(q.choices[j]===w)b.classList.add('correct')});award(ok,12);var fb=root.querySelector('.mini-feedback');if(fb)fb.textContent=(ok?'🎉 Зөв! ':'💡 Зөв хариулт: ')+w.h+' · '+w.p+' — '+w.m;say(w.h);var next=document.createElement('button');next.textContent='Дараагийн сорил →';next.onclick=drawListen;root.querySelector('.listen-card').appendChild(next)}
function drawIdiomStart(){idiomUsed=[];idiomNow=idioms[0];idiomUsed.push(idiomNow.h);drawIdiom()}
function drawIdiom(){var options=shuffle(idioms.filter(function(x){return x.h[0]===idiomNow.h[idiomNow.h.length-1]&&!idiomUsed.includes(x.h)})).slice(0,4);root.innerHTML=header('成语接龙 · Хэлцийн гинж','Өмнөх хэлцийн сүүлийн ханзаар дараагийн хэлц эхэлнэ. Дарааллаа үргэлжлүүл!')+'<section class="idiom-card"><small>ЭХНИЙ ХЭЛЦ</small><h2 lang="zh">'+idiomNow.h+'</h2><p>'+idiomNow.p+' · '+idiomNow.m+'</p><div class="idiom-chain">'+idiomUsed.map(function(h){return '<span lang="zh">'+h+'</span>'}).join('<i>→</i>')+'</div><p>Дараагийн хэлц <b lang="zh">'+idiomNow.h[idiomNow.h.length-1]+'</b> ханзаар эхэлнэ.</p><div class="idiom-options">'+options.map(function(x,i){return '<button data-idiom="'+i+'"><b lang="zh">'+x.h+'</b><small>'+x.p+'</small><small>'+x.m+'</small></button>'}).join('')+'</div><p class="mini-feedback" aria-live="polite">'+(options.length?'Зөв хэлцийг сонгоорой.':'Энэ гинж дууслаа!')+'</p></section>';root._idiomOptions=options;if(!options.length){var b=document.createElement('button');b.textContent='Шинэ гинж эхлүүлэх';b.onclick=drawIdiomStart;root.querySelector('.idiom-card').appendChild(b)}}
function chooseIdiom(i){var x=root._idiomOptions[i];if(!x)return;idiomNow=x;idiomUsed.push(x.h);award(true,15);say(x.h);if(idiomUsed.length>=6)endScreen('成语接龙 дууслаа','Зургаан хэлцийг амжилттай холболоо!');else drawIdiom()}
function drawPuzzle(){locked=false;var w=shuffle(pickPool().filter(function(x){return Array.from(x.h).length>=2&&Array.from(x.h).length<=4}))[0];if(!w)return;root._puzzle={w:w,tiles:shuffle(Array.from(w.h)),answer:[]};renderPuzzle()}
function renderPuzzle(){var q=root._puzzle;root.innerHTML=header('七巧板 · 汉字拼图','Ханзны хэсгүүдийг зөв дарааллаар байрлуулж үгээ бүтээ. Дараа нь Монгол утгыг сур.')+'<section class="puzzle-card"><p>Үгийн утга: <b>'+esc(q.w.m)+'</b></p><div class="puzzle-answer" lang="zh">'+q.answer.map(function(i){return '<span>'+esc(q.tiles[i])+'</span>'}).join('')+'<i>＋</i></div><div class="puzzle-pieces">'+q.tiles.map(function(x,i){return '<button data-piece="'+i+'" '+(q.answer.indexOf(i)>=0?'disabled':'')+' lang="zh">'+esc(x)+'</button>'}).join('')+'</div><button data-undo>↶ Буцаах</button><button data-check-puzzle>Шалгах ✓</button><p class="mini-feedback" aria-live="polite">Ханзны хэсгүүдийг зөв дарааллаар сонго.</p></section>'}
function addPiece(i){var q=root._puzzle;if(q.answer.length>=q.w.h.length)return;if(q.answer.indexOf(i)>=0)return;q.answer.push(i);renderPuzzle()}
function checkPuzzle(){if(locked)return;var q=root._puzzle,ans=q.answer.map(function(i){return q.tiles[i]}).join(''),ok=ans===q.w.h;award(ok,ok?15:0);var fb=root.querySelector('.mini-feedback');if(fb)fb.textContent=ok?'🎉 '+q.w.h+' · '+q.w.p+' — '+q.w.m:'Дахин оролдоорой. Ханзны дарааллыг шалга.';if(ok){locked=true;root.querySelectorAll('[data-undo],[data-check-puzzle]').forEach(function(b){b.disabled=true});say(q.w.h);var b=document.createElement('button');b.textContent='Дараагийн үг →';b.onclick=drawPuzzle;root.querySelector('.puzzle-card').appendChild(b)}}
function drawMerge(){var pool=shuffle(pickPool());root._mergeWords=pool.slice(0,12);root._mergeBoard=Array(16).fill(0);root._mergeIds=Array(16).fill(0);root._mergeNextId=1;root._mergeEls={};root._mergeScore=0;root._mergeBest=0;try{root._mergeBest=+(localStorage.getItem('hsk-2048-best')||0)}catch(e){}root._mergeSwipe=null;spawnTile();spawnTile();renderMerge()}
function spawnTile(){var empty=root._mergeBoard.map(function(v,i){return v? -1:i}).filter(function(i){return i>=0});if(empty.length){var at=empty[Math.floor(Math.random()*empty.length)];root._mergeBoard[at]=Math.random()<.85?1:2;root._mergeIds[at]=root._mergeNextId++}}
function mergeLabel(v){var q=root._mergeWords[(v-1)%root._mergeWords.length];return q||root._mergeWords[0]}
function renderMerge(){var board=root._mergeBoard;if(!root.querySelector('.merge-card')){root.innerHTML=header('数字合成 · Үг нэгтгэх 2048','Ижил түвшний tile-уудыг нэгтгэ. Нүднээс нүд рүү жигд хөдөлнө; ижил тоо нийлж дараагийн түвшин болно.')+'<section class="merge-card"><div class="merge-hud"><span>Оноо <b data-merge-score>0</b></span><span>Дээд <b data-merge-best>0</b></span><button data-replay aria-label="Дахин эхлүүлэх">↻ Дахин эхлүүлэх</button></div><div class="merge-board" role="group" aria-label="2048 тоглоомын самбар"><div class="merge-grid-bg">'+Array(16).fill('<span></span>').join('')+'</div><div class="merge-tiles"></div></div><div class="merge-controls"><button data-dir="up" aria-label="Дээш">↑</button><div><button data-dir="left" aria-label="Зүүн">←</button><button data-dir="down" aria-label="Доош">↓</button><button data-dir="right" aria-label="Баруун">→</button></div></div><p class="mini-feedback" aria-live="polite">Сум эсвэл гарын ← ↑ → ↓ товч ашигла. Tile дээр дарж дуудлагыг сонс. Ижил түвшний 2 tile нийлнэ.</p></section>';root._mergeEls={}}
var layer=root.querySelector('.merge-tiles'),alive={};board.forEach(function(v,i){if(!v)return;var id=root._mergeIds[i],w=mergeLabel(v),el=root._mergeEls[id];var isNew=!el;if(isNew){el=document.createElement('button');el.type='button';el.dataset.tileId=String(id);root._mergeEls[id]=el;layer.appendChild(el)}var changed=el.dataset.value!==String(v);el.className='merge-cell lv'+v+(isNew?' merge-new':(changed?' merge-joined':''));el.dataset.value=String(v);el.dataset.cell=String(i);el.setAttribute('aria-label',w.h+' '+w.m+' '+Math.pow(2,v));if(changed){el.innerHTML='<b lang="zh">'+esc(w.h)+'</b><small>'+esc(w.m)+'</small><em>'+Math.pow(2,v)+'</em>'}el.style.setProperty('--merge-x',(i%4*108.695652)+'%');el.style.setProperty('--merge-y',(Math.floor(i/4)*108.695652)+'%');alive[id]=true});Object.keys(root._mergeEls).forEach(function(id){if(!alive[id]){var el=root._mergeEls[id];el.classList.add('merge-gone');el.addEventListener('transitionend',function(){el.remove()},{once:true});setTimeout(function(){el.remove()},260);delete root._mergeEls[id]}});var scoreEl=root.querySelector('[data-merge-score]'),bestEl=root.querySelector('[data-merge-best]');if(scoreEl)scoreEl.textContent=String(root._mergeScore||0);if(bestEl)bestEl.textContent=String(root._mergeBest||0)}
function slideLine(line){var a=line.filter(Boolean),out=[],merges=0;for(var i=0;i<a.length;i++){if(a[i]===a[i+1]){out.push(a[i]+1);i++;merges++}else out.push(a[i])}while(out.length<4)out.push(0);return {line:out,merges:merges}}
function canMoveMerge(board){if(board.some(function(v){return !v}))return true;for(var r=0;r<4;r++)for(var c=0;c<4;c++){var v=board[r*4+c];if(c<3&&v===board[r*4+c+1]||r<3&&v===board[(r+1)*4+c])return true}return false}
function moveMerge(dir){var b=root._mergeBoard,old=b.join(','),next=Array(16).fill(0),nextIds=Array(16).fill(0),merges=0,gained=0;for(var n=0;n<4;n++){var cells=[];for(var k=0;k<4;k++){var pos=dir==='left'?n*4+k:dir==='right'?n*4+(3-k):dir==='up'?k*4+n:(3-k)*4+n;if(b[pos])cells.push({v:b[pos],id:root._mergeIds[pos]})}var out=[];for(var j=0;j<cells.length;j++){if(cells[j+1]&&cells[j].v===cells[j+1].v){var level=cells[j].v+1;out.push({v:level,id:cells[j].id});gained+=Math.pow(2,level);j++;merges++}else out.push(cells[j])}while(out.length<4)out.push(null);for(var z=0;z<4;z++){var dest=dir==='left'?n*4+z:dir==='right'?n*4+(3-z):dir==='up'?z*4+n:(3-z)*4+n,item=out[z];if(item){next[dest]=item.v;nextIds[dest]=item.id}}}if(next.join(',')===old)return;for(var m=0;m<merges;m++)award(true,4);root._mergeScore=(root._mergeScore||0)+gained;root._mergeBest=Math.max(root._mergeBest||0,root._mergeScore);try{localStorage.setItem('hsk-2048-best',String(root._mergeBest))}catch(e){}root._mergeBoard=next;root._mergeIds=nextIds;spawnTile();renderMerge();if(next.some(function(v){return v>=8})){var f=root.querySelector('.mini-feedback');if(f)f.textContent='🏆 Гайхалтай! Үгийн түвшнээ ахиуллаа.'}if(!canMoveMerge(root._mergeBoard))endScreen('2048 дууслаа','Таны оноо: '+root._mergeScore+' · Дээд оноо: '+root._mergeBest)}
function mergeKey(e){if(mode!=='merge'||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;if(e.target&&(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable))return;e.preventDefault();moveMerge(e.key==='ArrowLeft'?'left':e.key==='ArrowRight'?'right':e.key==='ArrowUp'?'up':'down')}
root.addEventListener('pointerdown',function(e){if(mode!=='merge'||!e.target.closest('.merge-board')||e.pointerType==='mouse')return;root._mergeSwipe={x:e.clientX,y:e.clientY,id:e.pointerId}});
root.addEventListener('pointerup',function(e){var p=root._mergeSwipe;if(!p||p.id!==e.pointerId)return;root._mergeSwipe=null;var dx=e.clientX-p.x,dy=e.clientY-p.y;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;moveMerge(Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down'))});
root.addEventListener('pointercancel',function(){root._mergeSwipe=null});
root.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
if(b.hasAttribute('data-home')){saveStats(true);home();return}
if(b.hasAttribute('data-replay')){start(mode);return}
if(b.dataset.start){start(b.dataset.start);return}
if(b.hasAttribute('data-speak')&&root._listen){say(root._listen.w.h);return}
if(b.dataset.pair!==undefined){choosePair(+b.dataset.pair);return}
if(b.dataset.listen!==undefined){answerListen(+b.dataset.listen);return}
if(b.dataset.idiom!==undefined){chooseIdiom(+b.dataset.idiom);return}
if(b.dataset.piece!==undefined){addPiece(+b.dataset.piece);return}
if(!locked&&b.hasAttribute('data-undo')){root._puzzle.answer.pop();renderPuzzle();return}
if(b.hasAttribute('data-check-puzzle')){checkPuzzle();return}
if(b.dataset.dir){moveMerge(b.dataset.dir);return}
if(b.dataset.cell!==undefined&&root._mergeBoard[+b.dataset.cell]){say(mergeLabel(root._mergeBoard[+b.dataset.cell]).h);return}
});
root.addEventListener('change',function(e){if(e.target.id==='miniLevel'){level=+e.target.value;try{localStorage.setItem('hsk-play-level',String(level))}catch(x){}home()}});
document.addEventListener('keydown',mergeKey);
W.load().then(function(list){words=list;home()}).catch(function(){root.innerHTML='<p class="mini-note">Үгийн сан ачаалж чадсангүй. Интернэтээ шалгаад дахин нээгээрэй.</p>'});
window.HSKMiniArcade={idioms:idioms,slideLine:slideLine,canMoveMerge:canMoveMerge};
})();