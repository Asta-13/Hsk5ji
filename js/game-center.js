(function () {
'use strict';
var root = document.getElementById('gameCenter');
if (!root) return;
var words = [];
var KEY = 'hsk-game-center-v1';
var PIECES = {
  knight: { name: 'Морь', icon: '♞', rule: 'L хэлбэрээр 2+1 нүд' },
  rook: { name: 'Тэрэг', icon: '♜', rule: 'Хэвтээ эсвэл босоо шулуун' },
  bishop: { name: 'Тэмээ', icon: '♝', rule: 'Диагональ шулуун' },
  queen: { name: 'Бэрс', icon: '♛', rule: 'Хэвтээ, босоо эсвэл диагональ' }
};
var state = { mode: 'knight', difficulty: 'normal', level: 0, score: 0, found: 0, moves: 0, moveLimit: 0, board: [], piece: 'knight', position: 0, targets: [], targetCursor: 0, correctWords: [], sessionId: '', finished: false, rewarded: false, combo: 0, won: false };
var initialized = false;
function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function shuffle(items) {
  var out = items.slice();
  for (var i = out.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var temp = out[i]; out[i] = out[j]; out[j] = temp;
  }
  return out;
}
function localStats() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (error) { return {}; }
}
function home() {
  var stats = localStats(), bridge = window.HSK5jiGameBridge;
  var progress = bridge && bridge.progress ? bridge.progress() : null;
  var xp = progress && progress.ready ? progress.xp : (stats.xp || 0);
  var level = progress && progress.ready ? progress.level : Math.floor(Math.sqrt(xp / 20)) + 1;
  root.innerHTML =
    '<div class="gc-head"><div><small>HSK5ji · GAME CENTER</small><h2>Chess Tactics</h2><p>Шатрын нүүдлийн логик + Монгол утгатай үгийн challenge</p></div><b class="gc-xp">Lv ' + level + ' · ' + xp + ' XP</b></div>' +
    '<div class="gc-stats">🎮 ' + (stats.games || 0) + ' тоглолт　🏆 Дээд оноо ' + (stats.best || 0) + '　📚 ' + words.length + ' үг' + (progress && progress.ready ? '　🔥 ' + progress.streak + ' өдөр' : '') + '</div>' +
    '<div class="gc-setup">' +
      '<label>Нүүдлийн төрөл<select id="gcPiece">' +
        Object.keys(PIECES).map(function (key) { return '<option value="' + key + '">' + PIECES[key].icon + ' ' + PIECES[key].name + '</option>'; }).join('') +
      '</select></label>' +
      '<label>Хүндрэл<select id="gcDifficulty"><option value="easy">Энгийн · 3 зорилт</option><option value="normal" selected>Дунд · 4 зорилт</option><option value="hard">Хэцүү · 5 зорилт, нүүдлийн хязгаартай</option></select></label>' +
      '<label>Үгийн түвшин<select id="gcLevel"><option value="0">Авто · HSK 1–6</option>' +
      [1, 2, 3, 4, 5, 6].map(function (n) { return '<option value="' + n + '">HSK ' + n + '</option>'; }).join('') +
      '</select></label>' +
    '</div><div class="gc-piece-rules">' +
      Object.keys(PIECES).map(function (key) { return '<span><b>' + PIECES[key].icon + ' ' + PIECES[key].name + '</b><small>' + PIECES[key].rule + '</small></span>'; }).join('') +
    '</div><button class="gc-start" data-chess-start>♟ Challenge эхлүүлэх</button>' +
    '<p class="gc-foot">Зорилтот утгыг дарааллаар нь цуглуул. Нүүдэл бүр оноонд нөлөөлнө. Хэцүү түвшинд илүү оновчтой маршрут шаардлагатай.</p>';
}
function knightMoves(square) {
  var x = square % 5, y = Math.floor(square / 5), out = [];
  [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]].forEach(function (d) {
    var nx=x+d[0], ny=y+d[1];
    if(nx>=0&&nx<5&&ny>=0&&ny<5) out.push(ny*5+nx);
  });
  return out;
}
function movesFor(square, mode) {
  if (mode === 'knight') return knightMoves(square);
  var x=square%5, y=Math.floor(square/5), out=[];
  for(var i=0;i<25;i++){
    if(i===square) continue;
    var dx=Math.abs(i%5-x), dy=Math.abs(Math.floor(i/5)-y);
    if(mode==='rook'&&(dx===0||dy===0)) out.push(i);
    else if(mode==='bishop'&&dx===dy) out.push(i);
    else if(mode==='queen'&&(dx===0||dy===0||dx===dy)) out.push(i);
  }
  return out;
}
function makeReachableTargets(start, count, mode) {
  var path=[], current=start, visited={}; visited[start]=true;
  for(var i=0;i<count;i++){
    var choices=shuffle(movesFor(current,mode).filter(function(n){return !visited[n];}));
    if(!choices.length) break;
    current=choices[0]; visited[current]=true; path.push(current);
  }
  return path;
}
function startChess() {
  var pieceSelect=root.querySelector('#gcPiece'), diffSelect=root.querySelector('#gcDifficulty'), levelSelect=root.querySelector('#gcLevel');
  var mode=pieceSelect?pieceSelect.value:'knight', difficulty=diffSelect?diffSelect.value:'normal';
  var level=+(levelSelect||{}).value||0;
  var pool=words.filter(function(w){return !level||w.lv===level;});
  if(pool.length<25) pool=words;
  if(pool.length<25){var foot=root.querySelector('.gc-foot');if(foot)foot.textContent='Энэ түвшинд тоглоом эхлүүлэх үг хүрэлцэхгүй байна.';return;}
  var count=difficulty==='hard'?5:(difficulty==='easy'?3:4);
  var extra=difficulty==='easy'?4:(difficulty==='normal'?2:0);
  var picked=shuffle(pool).slice(0,25);
  var targets=makeReachableTargets(0,count,mode);
  if(targets.length!==count){var foot2=root.querySelector('.gc-foot');if(foot2)foot2.textContent='Энэ нүүдлийн маршрут үүссэнгүй. Дахин эхлүүлээрэй.';return;}
  state={mode:mode,difficulty:difficulty,level:level,piece:mode,score:0,found:0,moves:0,moveLimit:count+extra,board:picked,position:0,targets:targets,targetCursor:0,correctWords:[],sessionId:'chess-'+Date.now()+'-'+Math.random().toString(36).slice(2),finished:false,rewarded:false,combo:0,won:false};
  renderChess();
}
function renderChess() {
  if(state.finished)return;
  var piece=PIECES[state.piece], nextIndex=state.targets[state.targetCursor], nextWord=state.board[nextIndex];
  var legal=movesFor(state.position,state.mode);
  root.innerHTML=
    '<div class="gc-top"><button data-game-home>← Буцах</button><b>'+piece.icon+' CHESS TACTICS</b></div>'+
    '<div class="gc-game-title"><h2>'+piece.name+' маршрут</h2><span class="gc-difficulty">'+(state.difficulty==='hard'?'ХЭЦҮҮ':state.difficulty==='easy'?'ЭНГИЙН':'ДУНД')+'</span></div>'+
    '<p class="gc-rule">'+piece.rule+'. Дараагийн зорилтот утга: <strong>'+esc(nextWord.m)+'</strong></p>'+
    '<div class="gc-stats"><span>'+state.found+' / '+state.targets.length+' зорилт</span><b>'+state.score+' XP</b><span>Нүүдэл '+state.moves+' / '+state.moveLimit+'</span><span>Combo ×'+state.combo+'</span></div>'+
    '<div class="gc-bar"><i style="width:'+(state.found/state.targets.length*100)+'%"></i></div>'+
    '<div class="gc-board">'+state.board.map(function(word,index){
      var current=index===state.position, target=index===nextIndex, can=legal.indexOf(index)>=0;
      return '<button class="'+(current?'piece-current ':'')+(target?'target ':'')+(can?'legal':'')+'" data-square="'+index+'" '+(current?'aria-current="step"':'')+' aria-label="'+esc(word.h)+' '+esc(word.m)+'">'+
        '<b>'+(current?piece.icon:esc(word.h))+'</b><small>'+(target?esc(word.m):'')+'</small></button>';
    }).join('')+'</div>'+
    '<p class="gc-targets">Дараалсан зорилтууд: '+state.found+'-р зорилт дууссан. Ногоон нүдэнд хүрч дараагийн үгээ цуглуул.</p>'+
    '<div id="gc-msg" aria-live="polite">Нүүдлээ сонго. Боломжтой нүднүүд тодорсон байна.</div>';
}
// Session lock: state.finished = true before bridge.finish; render profile via result.progress.level.\nfunction finish() {
  if(state.finished)return;
  state.finished=true;state.won=state.targetCursor>=state.targets.length;
  var bridge=window.HSK5jiGameBridge,result=null;
  if(bridge&&typeof bridge.finish==='function'){try{result=bridge.finish(state.sessionId,state.score,state.correctWords);}catch(error){}}
  state.rewarded=!!(result&&result.ok);
  var stats=localStats();stats.games=(stats.games||0)+1;stats.best=Math.max(stats.best||0,state.score);
  if(!state.rewarded)stats.xp=(stats.xp||0)+state.score;
  try{localStorage.setItem(KEY,JSON.stringify(stats));}catch(error){}
  root.innerHTML='<div class="gc-result"><div>'+(state.won?'🏆':'♟️')+'</div><h2>'+(state.won?'Challenge амжилттай!':'Тоглолт дууслаа')+'</h2><strong>'+state.score+' XP</strong>'+
    '<p>Олсон үг: '+state.found+' / '+state.targets.length+' · Нүүдэл: '+state.moves+' / '+state.moveLimit+'</p>'+
    '<p>'+(state.won?'Бүх зорилтыг амжилттай цуглууллаа.':'Нүүдлийн хязгаар дууссан. Дахин оролдоод маршрутаа сайжруулаарай.')+'</p>'+
    (result&&result.progress?'<p class="gc-profile-progress">Профайл: Lv '+result.progress.level+' · '+result.progress.xp+' XP</p>':'')+
    '<button data-chess-replay>Дахин тоглох</button><button data-game-home>Тоглоомын төв</button></div>';
}
root.addEventListener('click',function(event){
  var button=event.target.closest('button');if(!button||!root.contains(button))return;
  if(button.hasAttribute('data-chess-start')){startChess();return;}
  if(button.hasAttribute('data-chess-replay')){home();return;}
  if(button.hasAttribute('data-game-home')){home();return;}
  if(button.dataset.square!=null&&!state.finished){
    var next=+button.dataset.square;
    if(movesFor(state.position,state.mode).indexOf(next)<0){var msg=root.querySelector('#gc-msg');if(msg)msg.textContent='Энэ нүүдэл '+PIECES[state.mode].name+'-ий дүрэмд нийцэхгүй байна.';return;}
    state.position=next;state.moves++;
    var targetIndex=state.targets[state.targetCursor];
    if(next===targetIndex){
      var word=state.board[next];state.targetCursor++;state.found++;state.combo++;
      state.correctWords.push(word);state.score+=30+Math.min(20,state.combo*5);
      if(state.targetCursor>=state.targets.length){finish();return;}
    }else{state.combo=0;}
    if(state.moves>=state.moveLimit){finish();return;}
    renderChess();
  }
});
function init(){
  if(initialized)return;initialized=true;
  var data=window.DATA||{},raw=data.HSKRAW||{},dict={};
  String(data.HSKMN_RAW||'').split('|').forEach(function(part){var index=part.indexOf('=');if(index>0)dict[part.slice(0,index)]=part.slice(index+1);});
  Object.keys(raw).forEach(function(level){
    String(raw[level]).split(',').forEach(function(part){
      var row=part.split('|'),hanzi=(row[0]||'').trim(),pinyin=(row[1]||'').trim();
      if(hanzi&&pinyin&&dict[hanzi]&&!pinyin.includes('/')&&Array.from(hanzi).length<=5)words.push({h:hanzi,p:pinyin,m:dict[hanzi],lv:+level});
    });
  });
  words=words.filter(function(word,index,all){return all.findIndex(function(item){return item.h===word.h;})===index;});
  home();
}
if(window.DATA&&DATA.HSKRAW&&DATA.HSKMN_RAW)init();else window.addEventListener('hsk:data-ready',init,{once:true});
})();