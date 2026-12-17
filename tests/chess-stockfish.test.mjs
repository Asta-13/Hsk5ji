import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
test('Stockfish bot engine is no longer downloaded, initialized or cached', () => {
  const pages = read('index.html') + read('games.html') + read('chess-online.html');
  const sw = read('sw.js');
  const game = read('js/games/chess-online.js');
  for (const token of ['js/chess-stockfish.js','stockfish-19-lite-single.js','stockfish-19-lite-single.wasm','HSKStockfish']) {
    assert.ok(!pages.includes(token), token);
    assert.ok(!sw.includes(token), token);
    assert.ok(!game.includes(token), token);
  }
  assert.match(read('chess-online.html'), /js\/chess-core\.js/);
});
