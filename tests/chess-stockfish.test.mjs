import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
test('Stockfish bot is available from the chess page and cached for offline play', () => {
  const page = read('chess-online.html'), game = read('js/games/chess-online.js'), sw = read('sw.js');
  assert.match(page, /worker-src 'self'/);
  assert.match(game, /data-bot/);
  assert.match(game, /startBotGame/);
  assert.match(game, /new Worker\('js\/vendor\/stockfish\/stockfish-19-lite-single\.js'\)/);
  assert.match(game, /position startpos moves/);
  assert.match(game, /bestmove /);
  assert.match(sw, /stockfish-19-lite-single\.js/);
  assert.match(sw, /stockfish-19-lite-single\.wasm/);
  assert.match(read('js/chess-core.js'), /function legal\(/);
});
