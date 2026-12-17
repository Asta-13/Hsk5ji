import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const engine = read('js/chess-stockfish.js');
const arena = read('js/chess-arena.js');
const html = read('index.html');
const sw = read('sw.js');

test('Stockfish 19 lite assets are loaded locally and cached for offline use', () => {
  assert.match(html, /js\/chess-stockfish\.js/);
  assert.match(sw, /\.\/js\/chess-stockfish\.js/);
  assert.match(sw, /stockfish-19-lite-single\.js/);
  assert.match(sw, /stockfish-19-lite-single\.wasm/);
  assert.match(arena, /engineQuality/);
  assert.match(arena, /Brilliant !!/);
  assert.match(arena, /Great !/);
  assert.match(arena, /Miss/);
});

test('UCI client initializes Stockfish and returns best move plus evaluation', async () => {
  class FakeWorker {
    constructor(url) { this.url = url; this.messages = []; FakeWorker.last = this; }
    postMessage(message) {
      this.messages.push(message);
      if (message === 'uci') this.onmessage({ data: 'uciok' });
      else if (message === 'isready') this.onmessage({ data: 'readyok' });
      else if (message.startsWith('go depth')) {
        this.onmessage({ data: 'info depth 10 score cp 42' });
        this.onmessage({ data: 'bestmove e2e4' });
      }
    }
    terminate() { this.terminated = true; }
  }
  const window = {};
  runInNewContext(engine, { window, Worker: FakeWorker, setTimeout, clearTimeout, Promise, Error, String, Number, Math });
  const result = await window.HSKStockfish.analyze('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 10);
  assert.equal(result.bestmove, 'e2e4');
  assert.equal(result.score.cp, 42);
  assert.equal(result.engine, 'Stockfish 19.0.2 lite');
  assert.ok(FakeWorker.last.messages.includes('uci'));
  assert.ok(FakeWorker.last.messages.some(x => x.startsWith('position fen ')));
  assert.ok(FakeWorker.last.messages.includes('go depth 10'));
});

test('arena exports FEN and requests engine analysis for user moves', () => {
  assert.match(arena, /function toFen\(/);
  assert.match(arena, /HSKStockfish/);
  assert.match(arena, /engine\.analyze\(beforeFen/);
  assert.match(arena, /engine\.analyze\(afterFen/);
  assert.match(arena, /function engineQuality\(/);
});