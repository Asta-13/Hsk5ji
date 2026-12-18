import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
test('bot arena is fully removed from runtime pages and offline cache', () => {
  const html = read('index.html') + read('games.html') + read('chess-online.html');
  const sw = read('sw.js');
  for (const token of ['chessArena','js/chess-arena.js','css/chess-arena.css','Боттой тоглох','人机对弈']) {
    assert.ok(!html.includes(token), token);
    assert.ok(!sw.includes(token), token);
  }
});
test('the online chess page uses a standalone rules core and clock interface', () => {
  const page = read('chess-online.html'), core = read('js/chess-core.js'), game = read('js/games/chess-online.js');
  assert.match(page, /js\/chess-core\.js/);
  assert.match(core, /function legal\(/);
  assert.match(core, /function san\(/);
  assert.match(game, /data-clock=/);
  assert.match(game, /data-minutes=/);
  assert.match(game, /data-bot/);\n  assert.match(game, /startBotGame/);\n  assert.match(game, /new Worker/);
});
