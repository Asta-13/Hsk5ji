import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const arena = read('js/chess-arena.js');
const puzzles = read('js/chess-puzzles.js');
const html = read('index.html');
const sw = read('sw.js');

test('100-puzzle trainer is mounted and cached for PWA use', () => {
  assert.match(html, /id="chessPuzzleTrainer"/);
  assert.match(html, /css\/chess-puzzles\.css/);
  assert.match(html, /js\/chess-puzzles\.js/);
  assert.match(sw, /\.\/css\/chess-puzzles\.css/);
  assert.match(sw, /\.\/js\/chess-puzzles\.js/);
});

test('puzzle trainer uses the CC0 Lichess benchmark and requires 100 legal lines', () => {
  assert.match(puzzles, /manoletre\/chess-puzzles-1k\/raw\/main\/benchmark\.csv/);
  assert.match(puzzles, /items\.length>=100/);
  assert.match(puzzles, /function valid\(p\)/);
  assert.match(puzzles, /pop>=70/);
  assert.match(puzzles, /localStorage\.setItem\(CACHE/);
  assert.match(puzzles, /双重攻击/);
});

test('shared chess rules core parses FEN and puzzle UCI lines', () => {
  assert.match(arena, /function fromFen/);
  assert.match(arena, /function parseUci/);
  assert.match(arena, /HSKChessCore=/);
});

test('trainer loads 100 source rows and displays the first verified puzzle', async () => {
  const rows = ['PuzzleId,FEN,Moves,Rating,RatingDeviation,Popularity,NbPlays,Themes,GameUrl,OpeningTags,canonical_theme,difficulty_bin,source_game_id'];
  for (let i = 0; i < 100; i++) {
    rows.push('id' + String(i).padStart(3, '0') + ',rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1,e2e4 e7e5,1000,80,90,100,fork middlegame short,,,fork,Q2,id' + i);
  }
  const csv = rows.join('\n');
  const arenaHost = { innerHTML: '', addEventListener() {}, classList: { toggle() {} } };
  const puzzleHost = { innerHTML: '', addEventListener(type, fn) { this.click = fn; } };
  const storage = new Map();
  const localStorage = { getItem(k) { return storage.get(k) || null; }, setItem(k, v) { storage.set(k, String(v)); } };
  const document = { getElementById(id) { return id === 'chessArena' ? arenaHost : id === 'chessPuzzleTrainer' ? puzzleHost : null; } };
  const fetch = async () => ({ ok: true, text: async () => csv });
  const window = {};
  runInNewContext(arena, { document, localStorage, Math, setTimeout(fn) { fn(); }, window });
  runInNewContext(puzzles, { document, localStorage, Math, setTimeout(fn) { fn(); }, fetch, window });
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.match(puzzleHost.innerHTML, /100 шатрын бодлого/);
  assert.match(puzzleHost.innerHTML, /1 \/ 100/);
  assert.ok(storage.has('hsk-chess-puzzles-cc0-v1'));
  const clickSquare = (square) => puzzleHost.click({ target: { closest() { return { dataset: { at: String(square) }, hasAttribute() { return false; } }; } } });
  clickSquare(20); clickSquare(52); // black e7-e5 solves the sample puzzle.
  assert.match(puzzleHost.innerHTML, /解题成功/);
  assert.ok(JSON.parse(storage.get('hsk-chess-puzzle-progress-v1')).id000);
});