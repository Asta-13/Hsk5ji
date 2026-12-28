/* Klondike Solitaire — deterministic rules, click/tap controls, undo and one-time rewards. */
(function(){
'use strict';
var board=document.getElementById('solBoard');if(!board)return;
var suits=['♠','♥','♦','♣'],red={ '♥':1,'♦':1 },names=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
var game,selected=null,history=[],moves=0,score=0,started=0,timer=null,session='',finished=false;
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function card(rank,suit,face){return {rank:rank,suit:suit,face:!!face,id:suit+rank}}
function clone(v){return JSON.parse(JSON.stringify(v))}
function fresh(){var deck=shuffle(suits.reduce(function(a,s){for(var n=1;n<=13;n++)a.push(card(n,s,false));return a},[]));game={stock:deck.slice(28),waste:[],foundations:[[],[],[],[]],tableau:[]};for(var c=0;c<7;c++){var start=c*(c+1)/2;var col=deck.slice(start,start+c+1);game.tableau.push(col);col.forEach(function(x,i){x.face=i===col.length-1})}selected=null;history=[];moves=0;score=0;started=Date.now();session='solitaire-'+Date.now()+'-'+Math.random().toString(36).slice(2);finished=false;if(window.HSKArcadeProgress)window.HSKArcadeProgress.start(session,'solitaire');message('Нөөц хөзрөө дарж тоглоомоо эхлүүлээрэй.');render()}
function message(s){var el=document.getElementById('solMessage');if(el)el.textContent=s}
function saveUndo(){history.push({game:clone(game),moves:moves,score:score});if(history.length>100)history.shift();document.getElementById('solUndo').disabled=false}
function color(c){return red[c.suit]?'red':'black'}
function top(arr){return arr[arr.length-1]}
function cardHTML(c,where,index,extra){var offset=0;if(where==='tableau'){var parts=String(index).split(':');offset=+parts[1]||0}var cls='sol-card '+color(c)+(c.face?'':' down')+(selected&&selected.where===where&&selected.index===index?' selected':'')+(extra?' '+extra:'');return '<button type="button" class="'+cls+'" data-pile="'+where+'" data-index="'+index+'" draggable="'+(c.face?'true':'false')+'" style="top:calc('+offset+' * clamp(18px,3.3vw,28px))" aria-label="'+(c.face?names[c.rank]+c.suit:'Доош харсан хөзөр')+'" '+(c.face?'':'aria-disabled="true"')+'>'+(c.face?'<span class="sol-rank">'+names[c.rank]+c.suit+'</span><span class="sol-suit">'+c.suit+'</span><span class="sol-rank sol-bottom">'+names[c.rank]+c.suit+'</span>':'')+'</button>'}
function render(){
 document.getElementById('solMoves').textContent=moves;document.getElementById('solScore').textContent=score;
 document.getElementById('solUndo').disabled=!history.length;
 var stock=document.getElementById('solStock'),waste=document.getElementById('solWaste'),f=document.getElementById('solFoundations'),t=document.getElementById('solTableau');
 stock.innerHTML=game.stock.length?cardHTML({rank:0,suit:'♠',face:false},'stock',0):'<span class="sol-slot-label">↻</span>';
 waste.innerHTML=game.waste.length?cardHTML(top(game.waste),'waste',game.waste.length-1):'<span class="sol-slot-label">Хаягдал</span>';
 f.innerHTML=game.foundations.map(function(a,i){return '<div class="sol-pile" data-pile="foundation" data-index="'+i+'">'+(a.length?cardHTML(top(a),'foundation',i):'<span class="sol-slot-label">A</span>')+'</div>'}).join('');
 t.innerHTML=game.tableau.map(function(col,i){return '<div class="sol-column" style="min-height:'+(100+Math.max(0,col.length-1)*28)+'px" data-pile="tableau" data-index="'+i+'">'+(col.length?col.map(function(c,j){return cardHTML(c,'tableau',i+':'+j)}).join(''):'<span class="sol-slot-label">K</span>')+'</div>'}).join('');
}
function sourceArray(where,index){if(where==='waste')return game.waste;if(where==='foundation')return game.foundations[+index];if(where==='tableau')return game.tableau[+String(index).split(':')[0]];return null}
function canStack(moving,target){return target.rank===moving.rank+1&&color(target)!==color(moving)}
function canFoundation(c,pile){return pile.length?top(pile).suit===c.suit&&c.rank===top(pile).rank+1:c.rank===1}
function moveTo(dest,index){
 if(!selected)return false;var src=sourceArray(selected.where,selected.index);if(!src)return false;
 var from=selected.where==='tableau'?game.tableau[+String(selected.index).split(':')[0]]:src;
 var at=selected.where==='tableau'?+String(selected.index).split(':')[1]:from.length-1;
 var moving=from.slice(at);if(!moving.length||moving.some(function(c){return !c.face}))return false;
 var target=dest==='tableau'?top(game.tableau[index]):top(game.foundations[index]);
 if(dest==='tableau'){
   if(!target){if(moving[0].rank!==13)return false}
   else if(!canStack(moving[0],target))return false;
 }else if(dest==='foundation'){if(moving.length!==1||!canFoundation(moving[0],game.foundations[index]))return false}
 else return false;
 saveUndo();from.splice(at);if(from.length&&selected.where==='tableau'&&!top(from).face){top(from).face=true;score+=5}
 if(dest==='tableau')Array.prototype.push.apply(game.tableau[index],moving);else{game.foundations[index].push(moving[0]);score+=10}
 moves++;selected=null;render();checkWin();return true;
}
function pick(where,index){
 if(finished)return;
 if(where==='stock'){saveUndo();if(game.stock.length){var n=+document.getElementById('solDraw').value;for(var k=0;k<n&&game.stock.length;k++){var c=game.stock.pop();c.face=true;game.waste.push(c)}}
 else if(game.waste.length){game.stock=game.waste.slice().reverse().map(function(c){c.face=false;return c});game.waste=[];message('↻ Хаягдсан хөзрүүдийг нөөц рүү буцаан эргүүллээ. Дахин татаж болно.')}else{history.pop();message('Нөөц болон хаягдал хоёулаа хоосон байна.');return}moves++;selected=null;render();return}
 var src=sourceArray(where,index);if(!src)return;
 if(where==='tableau'){
   var parts=String(index).split(':'),col=game.tableau[+parts[0]],at=+parts[1];
   if(parts.length===1){if(!col.length){if(selected)moveTo('tableau',+parts[0]);return}at=col.length-1}
   if(!col[at].face){saveUndo();col[at].face=true;score+=5;moves++;selected=null;render();return}
   if(selected){if(selected.where==='tableau'&&+String(selected.index).split(':')[0]===+parts[0]&&+String(selected.index).split(':')[1]===at){selected=null;render();return}if(moveTo('tableau',+parts[0]))return}
   selected={where:'tableau',index:parts[0]+':'+at};render();return;
 }
 if(where==='waste'){
   if(!src.length)return;
   selected={where:'waste',index:src.length-1};render();return;
 }
 if(where==='foundation'){
   if(selected){if(moveTo('foundation',+index))return}
   else if(src.length)selected={where:'foundation',index:+index};
   render();return;
 }
}
function checkWin(){var count=game.foundations.reduce(function(n,a){return n+a.length},0);if(count!==52)return;
 finished=true;clearInterval(timer);var seconds=Math.max(1,Math.floor((Date.now()-started)/1000)),bonus=Math.max(0,Math.min(40,Math.floor(2400/seconds))),moveBonus=Math.max(0,Math.min(30,Math.floor(180/Math.max(1,moves)))),reward=80+bonus+moveBonus;
 var result=window.HSKArcadeProgress?window.HSKArcadeProgress.award(session,'solitaire','win',reward,{score:score,time:seconds}):null;
 message('🎉 ЯЛАЛТ! '+moves+' нүүдэл · '+formatTime(seconds)+' · +'+(result?result.earned:0)+' XP'+(result&&result.levelUp?' · LEVEL UP!':''));
}
function formatTime(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function tick(){if(!started||finished)return;document.getElementById('solTime').textContent=formatTime(Math.floor((Date.now()-started)/1000))}
function hint(){
 selected=null;var move=null;
 for(var i=0;i<game.tableau.length&&!move;i++){var col=game.tableau[i];if(col.length&&top(col).face){var c=top(col);for(var f=0;f<4;f++)if(canFoundation(c,game.foundations[f])){move={where:'tableau',index:i+':'+(col.length-1)};break}}}
 if(!move&&game.waste.length){var c=top(game.waste);for(var f=0;f<4;f++)if(canFoundation(c,game.foundations[f])){move={where:'waste',index:game.waste.length-1};break}}
 if(!move){for(var a=0;a<game.tableau.length&&!move;a++){var ca=game.tableau[a];for(var j=0;j<ca.length;j++){if(!ca[j].face)continue;for(var b=0;b<game.tableau.length;b++){if(a===b)continue;var cb=top(game.tableau[b]);if(cb&&canStack(ca[j],cb)){move={where:'tableau',index:a+':'+j};break}if(!cb&&ca[j].rank===13){move={where:'tableau',index:a+':'+j};break}}if(move)break}}}
 if(move){selected=move;render();message('Ногоон/шар хүрээтэй хөзрийг тохирох багц руу зөөнө үү.')}else message('Одоогоор шууд харагдах нүүдэл алга. Нөөцөө шалгаарай.');
}
board.addEventListener('click',function(e){var el=e.target.closest('[data-pile]');if(!el)return;var where=el.dataset.pile,index=el.dataset.index;
 if(where==='foundation'){if(selected)moveTo('foundation',+index);return}
 pick(where,index);
});
board.addEventListener('dragstart',function(e){var el=e.target.closest('button.sol-card');if(!el||el.classList.contains('down')){e.preventDefault();return}selected={where:el.dataset.pile,index:el.dataset.index};if(e.dataTransfer){e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','solitaire-card')}});
board.addEventListener('dragover',function(e){var el=e.target.closest('[data-pile="tableau"],[data-pile="foundation"]');if(el)e.preventDefault()});
board.addEventListener('drop',function(e){var el=e.target.closest('[data-pile="tableau"],[data-pile="foundation"]');if(!el||!selected)return;e.preventDefault();var dest=el.dataset.pile,index=el.dataset.index;if(dest==='tableau')index=String(index).split(':')[0];if(!moveTo(dest,+index)){selected=null;render();message('Энэ хөзрийг энд тавих боломжгүй.')}});
document.getElementById('solNew').addEventListener('click',function(){fresh();tick()});
document.getElementById('solUndo').addEventListener('click',function(){if(!history.length)return;var h=history.pop();game=h.game;moves=h.moves;score=h.score;selected=null;render();message('Өмнөх нүүдлийг буцаалаа.')});
document.getElementById('solHint').addEventListener('click',hint);
document.getElementById('solDraw').addEventListener('change',function(){message('Шинэ тоглоомоос эхлэн '+this.value+' хөзрөөр татна.')});
timer=setInterval(tick,1000);fresh();
})();