import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
test('legacy chess arena files remain absent while current chess and Ludo routes remain', () => {
  const html = read('index.html') + read('games.html') + read('chess-online.html');
  const sw = read('sw.js');
  for (const token of ['chessArena','js/chess-arena.js','css/chess-arena.css']) {
    assert.ok(!html.includes(token), token);
    assert.ok(!sw.includes(token), token);
  }
  assert.match(read('games.html'), /chess-online\.html/);
  assert.match(read('games.html'), /ludo\.html/);
});
test('the chess page exposes the legal chess core and bot entry point', () => {
  const page = read('chess-online.html'), core = read('js/chess-core.js'), game = read('js/games/chess-online.js');
  assert.match(page, /js\/chess-core\.js/);
  assert.match(core, /function legal\(/);
  assert.match(core, /function san\(/);
  assert.match(game, /data-clock=/);
  assert.match(game, /data-minutes=/);
  assert.match(game, /data-bot/);
  assert.match(game, /startBotGame/);
  assert.match(game, /new Worker/);
});
