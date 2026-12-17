import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const context = { window: {} };
vm.runInNewContext(read('js/chess-core.js'), context);
const C = context.window.HSKChessCore;
const move = (s, uci) => {
  const m = C.legal(s).find(x => C.moveKey(x) === uci);
  assert.ok(m, 'expected legal move ' + uci + ' in ' + C.toFen(s));
  return C.apply(s, m);
};

test('standard chess starts with 20 legal moves and SAN notation', () => {
  const s = C.fromFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  assert.equal(C.legal(s).length, 20);
  const e4 = C.legal(s).find(x => C.moveKey(x) === 'e2e4');
  assert.ok(e4);
  assert.equal(C.san(s, e4), 'e4');
  assert.equal(C.toFen(move(s, 'e2e4')), 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1');
});

test('castling is legal only when rights and safe transit squares permit it', () => {
  const open = C.fromFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  assert.ok(C.legal(open).some(x => C.moveKey(x) === 'e1g1'));
  assert.ok(C.legal(open).some(x => C.moveKey(x) === 'e1c1'));
  const attackedTransit = C.fromFen('r3k2r/8/8/8/8/8/5r2/R3K2R w KQkq - 0 1');
  assert.ok(!C.legal(attackedTransit).some(x => C.moveKey(x) === 'e1g1'));
  const after = move(open, 'e1g1');
  assert.equal(after.b[C.index('f1')], 'R');
  assert.equal(after.c & 3, 0);
});

test('en passant works and is rejected when it exposes the king', () => {
  const s = C.fromFen('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');
  assert.ok(C.legal(s).some(x => C.moveKey(x) === 'e5d6'));
  const next = move(s, 'e5d6');
  assert.equal(next.b[C.index('d5')], '.');
  const pinned = C.fromFen('k3r3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');
  assert.ok(!C.legal(pinned).some(x => C.moveKey(x) === 'e5d6'));
});

test('promotion offers all four legal pieces and updates the board', () => {
  const s = C.fromFen('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
  const promotions = C.legal(s).filter(x => C.moveKey(x).startsWith('a7a8'));
  assert.equal(promotions.map(x => x[2]).sort().join(','), 'b,n,q,r');
  const next = move(s, 'a7a8q');
  assert.equal(next.b[C.index('a8')], 'Q');
});

test('checkmate, stalemate and insufficient material are distinguished', () => {
  const mate = C.fromFen('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3');
  assert.equal(C.legal(mate).length, 0);
  assert.equal(C.check(mate), true);
  const stale = C.fromFen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
  assert.equal(C.legal(stale).length, 0);
  assert.equal(C.check(stale), false);
  assert.equal(C.insufficient(C.fromFen('7k/8/8/8/8/8/8/4K3 w - - 0 1')), true);
  assert.equal(C.insufficient(C.fromFen('7k/8/8/8/8/8/8/4KB2 w - - 0 1')), true);
});

test('timed chess exposes 3/5/10 controls, draw claims and automatic FIDE draws', () => {
  const js = read('js/games/chess-online.js');
  for (const token of ['[3,5,10]', 'data-minutes', 'clockAt', 'hostTick', 'claimReason()', 'state.half>=100', 'state.half>=150', 'repetitions()>=3', 'repetitions()>=5', 'data-promote']) assert.ok(js.includes(token), token);
  assert.doesNotThrow(() => new vm.Script(js));
});

test('game hub and main learning tab no longer expose duplicate chess bots or tactics', () => {
  const hub = read('games.html'), index = read('index.html'), page = read('chess-online.html');
  for (const term of ['g-card-tactics','chessTactics','chessArena','chessPuzzleTrainer','chess-stockfish.js','chess-arena.js','chess-tactics.js','chess-puzzles.js']) {
    assert.ok(!hub.includes(term) && !index.includes(term) && !page.includes(term), term);
  }
  assert.ok(page.includes('js/chess-core.js'));
  assert.ok(page.includes('css/chess-online.css'));
  assert.ok(!hub.includes('miku-laoshi.html'));
  assert.ok(hub.includes('Ханзи багш · 汉字老师'));
});

test('game and Miku Laoshi pages use the HSK5ji navy/cyan visual system', () => {
  assert.match(read('css/games.css'), /--bg:#070d18/);
  assert.match(read('css/games.css'), /--accent:#54e6ff/);
  assert.match(read('css/chess-online.css'), /--surface:#101a2b/);
  assert.match(read('css/miku-laoshi.css'), /--bg:#070d18/);
  assert.match(read('css/miku-laoshi.css'), /--gold:#54e6ff/);
  assert.match(read('sw.js'), /\.\/js\/chess-core\.js/);
  assert.match(read('sw.js'), /\.\/css\/chess-online\.css/);
});

test('chess integrates the main Hanzi mascot and useful move coaching', () => {
  const page = read('chess-online.html'), hub = read('games.html'), js = read('js/games/chess-online.js'), css = read('css/hanzi-mascot.css');
  assert.ok(page.includes('js/hanzi.js'));
  assert.ok(page.includes('css/hanzi-mascot.css'));
  assert.ok(js.includes('window.Hanzi.svg'));
  assert.ok(js.includes('coachAdvice()'));
  assert.ok(js.includes('Шах байна!'));
  assert.ok(js.includes('бод хамгаалалттай юу?'));
  assert.ok(css.includes('.hz-coach'));
  assert.ok(hub.includes('js/games/hanzi-game-hub.js'));
  assert.ok(read('js/games/hanzi-game-hub.js').includes("Hanzi.mount(el,'cheer')"));
});

test('online arena uses membership-protected channels and reports room setup failures', () => {
  const js = read('js/game-center-online.js');
  assert.ok(js.includes("config:{private:true,presence:{key:user.id}}"));
  assert.ok(read('js/games/net.js').includes("config:{private:false,broadcast:{self:false},presence:{key:id}}"));
  assert.ok(js.includes('data-auth-open'));
  assert.ok(js.includes('function coach(text,mood)'));
  assert.ok(js.includes("Өрөө үүсгэж чадсангүй:"));
  assert.ok(js.includes("Өрөөнд нэгдэж чадсангүй:"));
  assert.ok(js.includes("status==='CLOSED'"));
});
