import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('Mahjong renders suit, wind, dragon and flower faces and beginner guide',()=>{
 const js=read('js/games/mahjong-guobiao.js'),css=read('css/chinese-board-games.css');
 for(const token of ['mj-suit-','mj-honor','mj-dragon-','mj-flower','mj-beginner-guide'])assert.ok(js.includes(token),token);
 assert.match(css,/\.mj-face/);
 assert.match(js,/摸牌/);assert.match(js,/碰/);assert.match(js,/8 番/);assert.match(js,/data-guide/);assert.match(js,/data-hint/);\n assert.match(js,/mj-classic-suit/);assert.match(js,/mj-classic-honor/);assert.match(js,/mj-classic-flower/);\n for(const glyph of ['万','筒','条','东','南','西','北','中','发','白'])assert.ok(js.includes(glyph),glyph);\n assert.match(css,/\.mj-classic-suit/);assert.match(css,/\.mj-classic-honor/);assert.match(css,/\.mj-classic-flower/);
});

test('Guandan has a first-game guide explaining teams and common combinations',()=>{
 const js=read('js/games/guandan-bot.js');
 for(const token of ['gd-beginner-guide','2 баг','单张','对子','顺子','炸弹','过牌','提示','data-guide','BEGINNER GUIDE'])assert.ok(js.includes(token),token);
});

test('Idiom chain uses a dedicated dataset of four-Hanzi idioms with pinyin and Mongolian meanings',()=>{
 const data=read('js/games/idioms-chain-data.js');
 const match=data.match(/window\.HSKIdiomChainData=(\[[\s\S]*\]);/);
 assert.ok(match);
 const entries=vm.runInNewContext(match[1]);
 assert.ok(entries.length>=25);
 for(const entry of entries){assert.equal(Array.from(entry[0]).length,4);assert.ok(entry[1]);assert.ok(entry[2])}
 assert.match(read('mini-games.html'),/idioms-chain-data\.js/);
 assert.match(read('js/games/mini-games.js'),/window\.HSKIdiomChainData/);
});

test('2048 cells animate smoothly and desktop layouts use larger balanced grids',()=>{
 const mini=read('css/mini-games.css'),board=read('css/chinese-board-games.css');
 assert.match(mini,/cubic-bezier\(\.2,\.8,\.2,1\)/);assert.match(mini,/merge-tiles/);assert.match(mini,/transition:transform \.12s/);assert.match(mini,/will-change:transform/);
 assert.match(mini,/@media\(min-width:1000px\)/);
 assert.match(board,/@media\(min-width:1100px\)/);
 assert.match(board,/mj-tile/);assert.match(board,/game-help-overlay/);assert.match(read('css/ludo.css'),/\.app\{max-width:430px/);
});

test('New idiom data is precached and cache version refreshed',()=>{
 const sw=read('sw.js');
 assert.match(sw,/idioms-chain-data\.js/);
 assert.match(sw,/var VER='hsk-[a-f0-9]{8}'/);
});

test('Mahjong hand organizer supports custom drag order, selection, pair, sequence, triplet, sort and undo',()=>{
 const js=read('js/games/mahjong-guobiao.js'),css=read('css/chinese-board-games.css');
 for(const token of ['renderHand(visualHand)','data-hand-group="pair"','data-hand-group="sequence"','data-hand-group="triplet"','data-hand-sort','data-hand-undo','data-discard-selected','reorderHandTile','pointerdown','pointermove','pointerup','createHandGroup'])assert.ok(js.includes(token),token);
 assert.match(js,/chosen\.every\(t=>t\.key===chosen\[0\]\.key\)/);
 assert.match(js,/ordered\[1\]\.rank===ordered\[0\]\.rank\+1/);
 assert.match(css,/\.mj-hand-group/);assert.match(css,/\.mj-tile\.mj-selected/);assert.match(css,/touch-action:none/);
});
