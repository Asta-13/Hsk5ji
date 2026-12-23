import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('Mini Arcade is linked from Game Center and includes all five learning games',()=>{
 const html=read('games.html'),page=read('mini-games.html'),js=read('js/games/mini-games.js');
 assert.match(html,/href="mini-games\.html"/);
 assert.match(html,/6 тоглоом/);
 for(const id of ['match','listen','idiom','puzzle','merge'])assert.match(js,new RegExp("card\\('"+id+"'"));
 for(const label of ['连连看','听力闪电战','成语接龙','七巧板','数字合成'])assert.ok(page.includes('mini-games.js')&&js.includes(label));
 assert.match(page,/data-sound-toggle|arcade-fx/);
});

test('Mini Arcade uses the shared HSK1–6 Mongolian vocabulary loader and voice feedback',()=>{
 const js=read('js/games/mini-games.js');
 assert.match(js,/W\.load\(\)/);
 assert.match(js,/data-miniLevel|miniLevel/);
 assert.match(js,/localStorage\.setItem\('hsk-play-level'/);
 assert.match(js,/SpeechSynthesisUtterance/);
});

test('Idiom-chain entries connect by the previous final Hanzi',()=>{
 const js=read('js/games/mini-games.js');
 const data=read('js/games/idioms-chain-data.js');
 const match=data.match(/window\.HSKIdiomChainData=(\[[\s\S]*\]);/);
 assert.ok(match,'dedicated idiom bank exists');
 assert.match(js,/idiomBank=window\.HSKIdiomChainData/);
 const entries=vm.runInNewContext(match[1]);
 const map=new Map(entries.map(x=>[x[0],x]));
 for(const [a,b] of [['一心一意','意气风发'],['意气风发','发扬光大'],['发扬光大','大开眼界']]){
   assert.equal(Array.from(a).at(-1),Array.from(b)[0]);
   assert.ok(map.has(a)&&map.has(b));
 }
});

test('2048 line merge combines each equal pair once and preserves non-matching order',()=>{
 const source=read('js/games/mini-games.js');
 const start=source.indexOf('function slideLine('),end=source.indexOf('\nfunction moveMerge',start);
 const snippet=source.slice(start,end);
 const ctx={};vm.createContext(ctx);vm.runInContext(snippet+';this.slideLine=slideLine;',ctx);
 assert.deepEqual(Array.from(ctx.slideLine([1,1,2,2]).line),[2,3,0,0]);
 assert.equal(ctx.slideLine([1,1,2,2]).merges,2);
 assert.deepEqual(Array.from(ctx.slideLine([1,2,3,0]).line),[1,2,3,0]);
 assert.equal(ctx.slideLine([1,2,3,0]).merges,0);
 assert.deepEqual(Array.from(ctx.slideLine([4,4,4,4]).line),[5,5,0,0]);
});

test('Hanzi puzzle tracks tile identity so repeated characters can both be selected',()=>{
 const js=read('js/games/mini-games.js');
 assert.match(js,/answer\.indexOf\(i\)>=0/);
 assert.match(js,/answer\.map\(function\(i\)\{return q\.tiles\[i\]\}\)\.join\(''\)/);
});

test('Mini Arcade is responsive, keyboard playable and precached',()=>{
 const css=read('css/mini-games.css'),sw=read('sw.js'),html=read('mini-games.html');
 assert.match(css,/@media\(max-width:390px\)/);
 assert.match(css,/@media\(prefers-reduced-motion:no-preference\)/);
 assert.match(sw,/\.\/mini-games\.html/);
 assert.match(sw,/\.\/css\/mini-games\.css/);
 assert.match(sw,/\.\/js\/games\/mini-games\.js/);
 assert.match(html,/js\/sw-register\.js/);
});

test('2048 movement uses compositor transforms, avoids rebuilding unchanged tile content and supports touch input',()=>{
 const js=read('js/games/mini-games.js'),css=read('css/mini-games.css');
 assert.match(js,/style\.setProperty\('--merge-x'/);assert.match(js,/style\.setProperty\('--merge-y'/);
 assert.match(js,/if\(changed\)\{el\.innerHTML=/);assert.match(js,/root\.addEventListener\('pointerdown'/);assert.match(js,/root\.addEventListener\('pointerup'/);
 assert.match(js,/hsk-2048-best/);assert.match(js,/function canMoveMerge\(board\)/);assert.match(js,/Таны оноо:/);
 assert.match(css,/transition:transform \.12s/);assert.doesNotMatch(css,/transition:left \.24s/);assert.match(css,/touch-action:none/);assert.match(css,/\.merge-hud/);
});


test('Mahjong hand organizer supports document-level pointer dragging and consistent grouped tile sizing',()=>{
 const js=read('js/games/mahjong-guobiao.js'),css=read('css/chinese-board-games.css');
 assert.match(js,/document\.addEventListener\('pointermove'/);assert.match(js,/document\.addEventListener\('pointerup'/);assert.match(js,/tile\.style\.pointerEvents='none'/);assert.match(js,/suppressTileClickUntil=Date\.now\(\)\+450/);
 assert.match(css,/\.mj-hand>\.mj-tile,\.mj-hand-group>\.mj-tile\{box-sizing:border-box/);assert.match(css,/touch-action:none!important/);assert.match(css,/max-height:64px/);
});
