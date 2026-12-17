import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const js = readFileSync(new URL('../js/game-center.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/game-center.css', import.meta.url), 'utf8');
const merge = readFileSync(new URL('../js/hanzi-merge.js', import.meta.url), 'utf8');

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

test('Chess targets are generated on a reachable knight path', () => {
  assert.match(js, /function knightMoves\(square\)/);
  assert.match(js, /function makeReachableTargets\(start, count\)/);
  assert.match(js, /knightMoves\(current\)\.filter\(function \(n\) \{ return !visited\[n\]; \}\)/);
  assert.match(js, /state\.targets = makeReachableTargets\(0, 3\)/);
  assert.match(js, /knightMoves\(state\.knight\)\.indexOf\(next\) < 0/);
});

test('Chess Tactics keeps a single profile XP/SRS reward call per finished session', () => {
  assert.equal((js.match(/bridge\.finish\(state\.sessionId/g) || []).length, 1);
  assert.match(js, /state\.correctWords\.push\(word\)/);
  assert.match(js, /if \(state\.finished\) return/);
  assert.match(js, /stats\.best = Math\.max/);
});

test('removed game modes no longer ship dead visual styles', () => {
  for (const selector of ['.gc-options', '.gc-tiles', '.gc-pattern', '.gc-memory']) {
    assert.ok(!css.includes(selector), 'dead selector remains: ' + selector);
  }
  assert.match(css, /\.gc-board/);
});
