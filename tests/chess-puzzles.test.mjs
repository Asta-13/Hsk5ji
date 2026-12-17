import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
test('separate chess puzzle trainer is removed to avoid duplicate chess modes', () => {
  const pages = read('index.html') + read('games.html') + read('chess-online.html');
  const sw = read('sw.js');
  for (const token of ['chessPuzzleTrainer','js/chess-puzzles.js','css/chess-puzzles.css','100 шатрын бодлого']) {
    assert.ok(!pages.includes(token), token);
    assert.ok(!sw.includes(token), token);
  }
});
