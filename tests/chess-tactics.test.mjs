import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
test('Chess Tactics is removed from the Play tab and Game Center', () => {
  const pages = read('index.html') + read('games.html') + read('chess-online.html');
  const sw = read('sw.js');
  for (const token of ['chessTactics','js/chess-tactics.js','css/chess-tactics.css','Mate-in-1','Mate-in-2']) {
    assert.ok(!pages.includes(token), token);
    assert.ok(!sw.includes(token), token);
  }
});
