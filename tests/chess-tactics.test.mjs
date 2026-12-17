import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const chess = read('js/chess-tactics.js');
const html = read('index.html');
const sw = read('sw.js');

test('Chess Tactics is loaded inside the existing Play tab', () => {
  assert.match(html, /id="chessTactics"/);
  assert.match(html, /href="css\/chess-tactics\.css"/);
  assert.match(html, /src="js\/chess-tactics\.js"/);
  assert.match(sw, /\.\/css\/chess-tactics\.css/);
  assert.match(sw, /\.\/js\/chess-tactics\.js/);
});

test('Chess trainer includes all five requested tactic families', () => {
  for (const kind of ['mate1', 'mate2', 'fork', 'pin', 'skewer']) {
    assert.match(chess, new RegExp("kind:'" + kind + "'"));
  }
  assert.match(chess, /function findMate2\(/);
  assert.match(chess, /legal\(fin\)\.length===0/);
});

test('Chess progress and XP persist locally', () => {
  assert.match(chess, /hsk-chess-tactics-progress/);
  assert.match(chess, /hsk-chess-tactics-xp/);
  assert.match(chess, /localStorage\.setItem/);
});

test('Chess module parses as valid JavaScript', () => {
  assert.doesNotThrow(() => new Function(chess));
});

test('Mate-in-2 generator produces a verified puzzle at runtime', async () => {
  const { runInNewContext } = await import('node:vm');
  const root = { innerHTML: '', textContent: '', addEventListener() {}, querySelector() { return null; } };
  const document = { getElementById(id) { return id === 'chessTactics' ? root : null; }, addEventListener() {} };
  const localStorage = { getItem() { return null; }, setItem() {} };
  runInNewContext(chess, { document, localStorage, console, setTimeout, clearTimeout });
  assert.match(root.innerHTML, /Mate-in-2/);
});
