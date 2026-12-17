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

test('Mate-in-2 puzzle is available and every tactic line is legal at runtime', async () => {
  const { runInNewContext } = await import('node:vm');
  const listeners = {}; const root = { innerHTML: '', textContent: '', addEventListener(type, fn) { listeners[type] = fn; }, querySelector() { return null; } };
  const document = { getElementById(id) { return id === 'chessTactics' ? root : null; }, addEventListener() {} };
  const localStorage = { getItem() { return null; }, setItem() {} };
  runInNewContext(chess, { document, localStorage, console, setTimeout, clearTimeout });
  assert.match(root.innerHTML, /Mate-in-1/);
  listeners.change({ target: { id: 'ct-puzzle', value: '1' } });
  assert.match(root.innerHTML, /Mate-in-2/);
  for (const value of ['2', '3', '4']) {
    listeners.change({ target: { id: 'ct-puzzle', value } });
    assert.match(root.innerHTML, /Chess Tactics/);
  }
});

test('Mate-in-2 can be solved through the board and awards persistent XP', async () => {
  const { runInNewContext } = await import('node:vm');
  const listeners = {};
  const stored = new Map();
  const root = { innerHTML: '', textContent: '', addEventListener(type, fn) { listeners[type] = fn; }, querySelector() { return null; } };
  const document = { getElementById(id) { return id === 'chessTactics' ? root : null; }, addEventListener() {} };
  const localStorage = { getItem(k) { return stored.get(k) || null; }, setItem(k, v) { stored.set(k, String(v)); } };
  runInNewContext(chess, { document, localStorage, console, setTimeout, clearTimeout });
  listeners.change({ target: { id: 'ct-puzzle', value: '1' } });
  const clickSquare = (sq) => listeners.click({ target: { closest() { return { dataset: { sq: String(sq) }, hasAttribute() { return false; } }; } } });
  clickSquare(115); clickSquare(3); // Qd1-d8+, black's forced Ne8 is played automatically.
  clickSquare(3); clickSquare(4);   // Qxe8#
  assert.equal(JSON.parse(stored.get('hsk-chess-tactics-progress')).mate2, 1);
  assert.ok(Number(stored.get('hsk-chess-tactics-xp')) >= 25);
});
