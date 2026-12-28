import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('Spider, FreeCell and Hearts are linked from Game Center',()=>{
 const html=read('games.html');
 for(const page of ['spider.html','freecell.html','hearts.html'])assert.ok(html.includes('href="'+page+'"'));
 assert.match(html,/10 тоглоом/);
});

test('All card classic pages include profile, engine and offline navigation',()=>{
 const sw=read('sw.js');
 for(const page of ['spider','freecell','hearts']){
  const html=read(page+'.html');
  assert.match(html,/data-arcade-profile/);
  assert.match(html,/js\/games\/card-classics\.js/);
  assert.match(html,new RegExp('data-card-game="'+page+'"'));
  assert.ok(sw.includes('./'+page+'.html'));
 }
 assert.ok(sw.includes('./css/card-classics.css'));
 assert.ok(sw.includes('./js/games/card-classics.js'));
});

test('Card classics engine parses and contains complete Spider, FreeCell and Hearts rules',()=>{
 const src=read('js/games/card-classics.js');
 assert.doesNotThrow(()=>new vm.Script(src));
 for(const marker of ['function newSpider','function spiderRun','function spiderMove','function spiderDeal','function newFreecell','function freeSeq','function freeCapacity','function freeMove','function canFoundation','function newHearts','function legalHearts','function resolveTrick','function botCard','function playSelected'])assert.ok(src.includes(marker),marker);
 assert.match(src,/state\.done===8/);
 assert.match(src,/state\.foundations\.every\(f=>f\.length===13\)/);
 assert.match(src,/c\.suit==='♥'\?1/);
 assert.match(src,/c\.suit==='♠'&&c\.rank===12\?13/);
 assert.match(src,/award\(session,mode/);
});

test('Card classics pages are keyboard-operable semantic button interfaces',()=>{
 const js=read('js/games/card-classics.js'),css=read('css/card-classics.css');
 assert.match(js,/<button type="button"/);
 assert.match(js,/aria-live="polite"/);
 assert.match(css,/@media\(max-width:600px\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
});


test('Card game startup is resilient and FreeCell never auto-moves cards unexpectedly',()=>{
 const src=read('js/games/card-classics.js');
 assert.match(src,/Arcade progression unavailable; card game continues/);
 assert.match(src,/Card game initialization failed/);
 const move=src.slice(src.indexOf('function freeMove(to)'),src.indexOf('function autoFoundation'));
 assert.doesNotMatch(move,/autoFoundation\(\)/);
 assert.match(src,/root\.addEventListener\('dragstart'/);
 assert.match(src,/root\.addEventListener\('drop'/);
 assert.match(src,/s\.from===to/);
});

test('Hearts scores first-trick penalty cards when legally forced and shows rules expanded',()=>{
 const src=read('js/games/card-classics.js');
 const resolve=src.slice(src.indexOf('function resolveTrick'),src.indexOf('function advanceBots'));
 assert.match(resolve,/state\.scores\[winner\]\+=pts/);
 assert.doesNotMatch(resolve,/state\.tricks===0\)pts=0/);
 assert.match(src,/rules\.open=true/);
 assert.match(src,/♥ бүр 1 оноо/);
 assert.match(src,/♠Q 13 оноо/);
});

test('Klondike recycles the waste pile back into a face-down stock',()=>{
 const src=read('js/games/solitaire.js');
 assert.match(src,/game\.stock=game\.waste\.slice\(\)\.reverse\(\)/);
 assert.match(src,/c\.face=false/);
 assert.match(src,/Хаягдсан хөзрүүдийг нөөц рүү буцаан эргүүллээ/);
});
