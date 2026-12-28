import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('Game Center exposes an independent Arcade profile and Solitaire entry',()=>{
 const html=read('games.html'),page=read('solitaire.html'),sw=read('sw.js');
 assert.match(html,/data-arcade-profile/);
 assert.match(html,/href="solitaire\.html"/);
 assert.match(html,/10 тоглоом/);
 assert.match(page,/data-arcade-profile/);
 assert.match(page,/solDraw/);
 for(const asset of ['./solitaire.html','./css/game-progression.css','./css/solitaire.css','./js/games/progression.js','./js/games/solitaire.js'])assert.ok(sw.includes(asset),asset+' must be precached');
});

test('Arcade progression has escalating levels, daily XP cap and duplicate reward protection',()=>{
 const src=read('js/games/progression.js');
 assert.doesNotThrow(()=>new vm.Script(src));
 assert.match(src,/function xpForLevel\(level\)/);
 assert.match(src,/DAILY_CAP=300/);
 assert.match(src,/state\.rewarded\.indexOf\(id\)/);
 assert.match(src,/Math\.min\(MAX_REWARDS/);
 assert.match(src,/badge\('first-win'/);
 assert.match(src,/badge\('seven-day-streak'/);
});

test('Klondike contains a 52-card deck, 7 tableau columns, draw-one/three and undo',()=>{
 const src=read('js/games/solitaire.js');
 assert.doesNotThrow(()=>new vm.Script(src));
 assert.match(src,/for\(var n=1;n<=13;n\+\+\)/);
  assert.match(src,/foundations:\[\[\],\[\],\[\],\[\]\]/);
 assert.match(src,/for\(var c=0;c<7;c\+\+\)/);
 assert.match(src,/solDraw/);
 assert.match(src,/solUndo/);
 assert.match(src,/function canStack/);
 assert.match(src,/function canFoundation/);
 assert.match(src,/function checkWin/);
 assert.match(src,/award\(session,'solitaire','win'/);
});

test('Klondike deals tableau cards from the first 28 deck cards without overlap',()=>{
 const src=read('js/games/solitaire.js');
 assert.match(src,/var start=c\*\(c\+1\)\/2;var col=deck\.slice\(start,start\+c\+1\)/);
 assert.match(src,/stock:deck\.slice\(28\)/);
});
