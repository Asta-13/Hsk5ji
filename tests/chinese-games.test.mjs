import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
function load(path,name){const ctx={};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(read(path),ctx,{filename:path});return ctx[name]}
const M=load('js/games/guobiao-engine.js','HSKMahjong');
const D=load('js/games/guandan-engine.js','HSKGuandan');
const byKey=(engine,key,n=1)=>engine.tiles.filter(t=>t.key===key).slice(0,n);

test('Game Center has category navigation for all five game pages',()=>{
 const html=read('games.html');
 for(const path of ['chess-online.html','ludo.html','mahjong.html','guandan.html','word-merge.html'])assert.ok(html.includes('href="'+path+'"'),path);
 for(const category of ['strategy','table','casual','learning'])assert.ok(html.includes('data-category="'+category+'"'));
 assert.match(html,/data-filter/);
 assert.match(read('js/games/game-center-nav.js'),/aria-pressed/);
});
test('Guobiao Mahjong builds the full 136-tile set and eight flowers',()=>{
 assert.equal(M.tiles.length,136);assert.equal(M.flowers.length,8);
 const g=M.createGame();
 assert.equal(g.hands.length,4);assert.ok(g.hands.every(h=>h.length===13));
 assert.equal(g.wall.length,92);
});
test('Guobiao Mahjong recognizes standard hand, seven pairs, and thirteen orphans',()=>{
 const standard=[...byKey(M,0),...byKey(M,1),...byKey(M,2),...byKey(M,9),...byKey(M,10),...byKey(M,11),...byKey(M,18),...byKey(M,19),...byKey(M,20),...byKey(M,27,3),...byKey(M,31,2)];
 assert.equal(standard.length,14);assert.equal(M.isWinning(standard),true);
 const seven=Array.from({length:7},(_,i)=>byKey(M,i,2)).flat();
 assert.equal(M.isWinning(seven),true);
 const orphanKeys=[0,8,9,17,18,26,27,28,29,30,31,32,33];
 const orphans=orphanKeys.flatMap(k=>byKey(M,k,k===0?2:1));
 assert.equal(M.isWinning(orphans),true);
});
test('Guobiao Mahjong applies the 8-fan minimum and scores honors',()=>{
 const honors=[...byKey(M,27,3),...byKey(M,28,3),...byKey(M,29,3),...byKey(M,30,3),...byKey(M,31,2)];
 const result=M.score(honors,[],{selfDraw:true,flowerCount:4});
 assert.equal(result.valid,true);assert.ok(result.fan>=8);
 assert.ok(result.patterns.some(p=>p.name==='字一色'));assert.ok(!result.patterns.some(p=>p.name==='混幺九'));assert.ok(result.patterns.some(p=>p.name==='花牌 ×4'&&p.fan===4));
 assert.equal(M.score(honors.slice(0,13),[],{}).valid,false);
});
test('Guobiao Mahjong draw, discard, and turn state are coherent',()=>{
 const g=M.createGame();const tile=M.draw(g,0);
 assert.ok(tile);assert.equal(g.hands[0].length,14);assert.equal(g.phase,'discard');
 const dropped=M.discard(g,0,g.hands[0][0].id);
 assert.ok(dropped);assert.equal(g.phase,'claim');assert.equal(g.lastDiscard.tile.id,dropped.id);
 M.next(g);assert.equal(g.turn,1);assert.equal(g.phase,'draw');
});
test('Mahjong supports concealed Kong and replacement draws',()=>{
 const g=M.createGame();
 g.hands[0]=[...byKey(M,0,4),...byKey(M,1,1),...byKey(M,2,1),...byKey(M,3,1),...byKey(M,4,1),...byKey(M,5,1),...byKey(M,6,1),...byKey(M,7,1),...byKey(M,8,1),...byKey(M,9,1),...byKey(M,10,1)];
 g.turn=0;g.phase='discard';
 const options=M.selfKongOptions(g,0);assert.ok(options.some(x=>x.key===0&&x.kind==='concealed'));
 const before=g.wall.length;assert.ok(M.selfKong(g,0,0));assert.equal(g.melds[0][0].type,'kong');assert.equal(g.melds[0][0].open,false);assert.equal(g.hands[0].length,11);assert.ok(g.wall.length<before);
});

test('Guandan deals 108 cards as four 27-card hands',()=>{
 const deck=D.createDeck();assert.equal(deck.length,108);
 const hands=D.deal(()=>0.42);assert.equal(hands.length,4);assert.ok(hands.every(h=>h.length===27));
 assert.equal(new Set(hands.flat().map(c=>c.id)).size,108);
});
test('Guandan recognizes all implemented core card combinations',()=>{
 const deck=D.createDeck(),c=(r,s,pack=0)=>deck.find(x=>x.rank===r&&x.suit===s&&x.pack===pack);
 assert.equal(D.classify([c(4,0)]).type,'single');
 assert.equal(D.classify([c(8,0),c(8,1)]).type,'pair');
 assert.equal(D.classify([c(9,0),c(9,1),c(9,2)]).type,'triple');
 const fullHouse=[c(10,0),c(10,1),c(10,2),c(11,0),c(11,1)];assert.equal(D.classify(fullHouse).type,'fullHouse');assert.ok(D.combinations(fullHouse).some(x=>x.combo.type==='fullHouse'));
 assert.equal(D.classify([c(3,0),c(4,1),c(5,2),c(6,3),c(7,0,1)]).type,'straight');
 const sf=[c(3,0),c(4,0),c(5,0),c(6,0),c(7,0)];assert.equal(D.classify(sf).type,'straightFlush');assert.ok(D.combinations(sf).some(x=>x.combo.type==='straightFlush'));
 assert.equal(D.classify([c(3,0),c(3,1),c(4,0),c(4,1),c(5,0),c(5,1)]).type,'consecutivePairs');
 assert.equal(D.classify([c(3,0),c(3,1),c(3,2),c(4,0),c(4,1),c(4,2),c(5,0),c(5,1),c(5,2)]).type,'consecutiveTriples');
 const fourTwo=[c(6,0),c(6,1),c(6,2),c(6,3),c(7,0),c(7,1),c(8,0),c(8,1)];assert.equal(D.classify(fourTwo).type,'fourWithTwoPairs');assert.ok(D.combinations(fourTwo).some(x=>x.combo.type==='fourWithTwoPairs'));
 assert.equal(D.classify([c(10,0),c(10,1),c(10,2),c(10,3)]).type,'bomb');
 assert.equal(D.classify([deck.find(x=>x.joker===1),deck.find(x=>x.joker===2)]).type,'rocket');
});
test('Guandan bomb ordering and teammate-aware BOT passing',()=>{
 const deck=D.createDeck(),c=(r,s)=>deck.find(x=>x.rank===r&&x.suit===s);
 const single=D.classify([c(8,0)]),bomb=D.classify([c(9,0),c(9,1),c(9,2),c(9,3)]);
 const sf=D.classify([c(3,0),c(4,0),c(5,0),c(6,0),c(7,0)]);
 assert.equal(D.beats(bomb,single),true);assert.equal(D.beats(sf,bomb),true);
 const hands=[[],[c(9,0),c(11,0),c(12,0)],[],[c(4,0),c(4,1)]];
 const response=D.botChoose(hands,1,single,3,2);
 assert.equal(response.type,'pass');
});
test('Online Chinese game pages use encrypted private hands and Supabase Realtime',()=>{
 for(const page of ['chess-online.html','ludo.html','mahjong.html','guandan.html','word-merge.html']){
  const html=read(page);
  if(page==='mahjong.html'||page==='guandan.html'){for(const src of ['js/vendor/supabase.min.js','js/games/net.js','js/games/secure-room.js','js/games/arcade-fx.js','js/games/review.js'])assert.ok(html.includes(src),page+' '+src)}else{assert.ok(html.includes('js/games/review.js'),page+' review');assert.ok(html.includes('js/games/arcade-fx.js'),page+' fx')}
  assert.match(html,/cbg-study|gameReview/);
 }
 const secure=read('js/games/secure-room.js'),mj=read('js/games/mahjong-guobiao.js'),gd=read('js/games/guandan-bot.js');
 assert.match(secure,/RSA-OAEP/);assert.match(secure,/AES-GCM/);
 assert.doesNotMatch(secure,/service_role|secret[_-]?key/i);assert.match(mj,/delete p\.hands/);assert.match(gd,/delete p\.hands/);assert.match(mj,/encryptFor/);assert.match(gd,/encryptFor/);
});
test('Ludo enforces the three-consecutive-sixes penalty and adds Chinese reactions',()=>{
 const js=read('js/games/ludo.js');
 assert.match(js,/sixStreak\[seat\]>=3/);
 assert.match(js,/гурав дахь дараалсан 6/);
 assert.match(js,/data-react/);
 assert.match(js,/wouldBeThreatened/);assert.match(js,/data-sound-toggle/);
});
test('Arcade screens are responsive, animated, and reduced-motion aware',()=>{
 const css=read('css/chinese-board-games.css'),ludo=read('css/ludo.css'),fx=read('js/games/arcade-fx.js');
 assert.match(css,/@media\(max-width:850px\)/);assert.match(css,/prefers-reduced-motion/);assert.match(css,/\.gd-card\.selected/);assert.match(css,/\.cbg-study/);
 assert.match(ludo,/\.ludo-layout/);assert.match(ludo,/prefers-reduced-motion/);
 assert.match(fx,/AudioContext/);assert.match(fx,/arcade-toast/);
});
test('Service worker precaches all new game engines and pages',()=>{
 const sw=read('sw.js');
 for(const path of ['./mahjong.html','./guandan.html','./css/chinese-board-games.css','./js/games/secure-room.js','./js/games/guobiao-engine.js','./js/games/guandan-engine.js','./js/games/mahjong-guobiao.js','./js/games/guandan-bot.js','./js/games/arcade-fx.js','./js/games/game-center-nav.js'])assert.ok(sw.includes(path),path);
});
