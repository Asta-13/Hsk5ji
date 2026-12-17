import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const js = readFileSync(new URL('../js/game-center.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/game-center.css', import.meta.url), 'utf8');
const merge = readFileSync(new URL('../js/hanzi-merge.js', import.meta.url), 'utf8');
const helperStart = js.indexOf('function knightMoves(');
const helperEnd = js.indexOf('function startChess(');
assert.ok(helperStart >= 0 && helperEnd > helperStart);
const helpers = vm.runInNewContext(js.slice(helperStart, helperEnd) + ';({movesFor,makeReachableTargets})', {
  shuffle(items) { return items.slice().reverse(); }
});

test('Game Center keeps only the distinct chess tactics mode beside Hanzi Merge', () => {
  assert.match(js, /data-chess-start/);
  assert.match(merge, /Hanzi Merge Tactics/);
  for (const duplicateMode of ['Kahoot Sprint', 'Hanzi Puzzle', 'Sentence Builder', 'function quiz(', 'function puzzle(', 'function sentence(']) {
    assert.ok(!js.includes(duplicateMode), 'duplicate game mode remains: ' + duplicateMode);
  }
  assert.match(html, /data-game="sprint"/);
  assert.match(html, /data-game="scramble"/);
  assert.match(html, /data-game="build"/);
});

test('Chess Tactics exposes four distinct legal movement modes', () => {
  for (const mode of ['knight', 'rook', 'bishop', 'queen']) {
    assert.ok(js.includes(mode + ': { name:'), mode + ' option must be present in the piece registry');
    const moves = helpers.movesFor(0, mode);
    assert.ok(moves.length > 0, mode + ' must have legal moves');
    assert.equal(new Set(moves).size, moves.length);
    assert.ok(!moves.includes(0));
  }
  assert.match(js, /function movesFor\(square, mode\)/);
  assert.match(js, /Энгийн · 3 зорилт/);
  assert.match(js, /Дунд · 4 зорилт/);
  assert.match(js, /Хэцүү · 5 зорилт/);
});

test('Every piece mode receives a reachable, non-repeating five-target route', () => {
  for (const mode of ['knight', 'rook', 'bishop', 'queen']) {
    const targets = Array.from(helpers.makeReachableTargets(0, 5, mode));
    assert.equal(targets.length, 5, mode + ' route length');
    assert.equal(new Set(targets).size, 5, mode + ' targets must be unique');
    let current = 0;
    for (const target of targets) {
      assert.ok(helpers.movesFor(current, mode).includes(target), mode + ' target must be reachable in one legal move');
      current = target;
    }
  }
});

test('Chess difficulty enforces move limits and sequential targets', () => {
  assert.match(js, /moveLimit:count\+extra/);
  assert.match(js, /state\.moves>=state\.moveLimit/);
  assert.match(js, /state\.targets\[state\.targetCursor\]/);
  assert.match(js, /if\(next===targetIndex\)/);
  assert.match(js, /state\.correctWords\.push\(word\)/);
});

test('Chess Tactics keeps one profile XP/SRS reward call per finished session', () => {
  assert.equal((js.match(/bridge\.finish\(state\.sessionId/g) || []).length, 1);
  assert.match(js, /if\(state\.finished\)return/);
  assert.match(js, /stats\.best=Math\.max/);
});

test('removed game modes no longer ship dead visual styles', () => {
  for (const selector of ['.gc-options', '.gc-tiles', '.gc-pattern', '.gc-memory']) {
    assert.ok(!css.includes(selector), 'dead selector remains: ' + selector);
  }
  assert.match(css, /\.gc-board/);
  assert.match(css, /\.gc-setup/);
  assert.match(css, /\.gc-piece-rules/);
});
