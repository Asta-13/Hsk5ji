import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const js = read('js/chess-arena.js');
const html = read('index.html');
const sw = read('sw.js');

test('bot arena is mounted, styled, and cached for offline use', () => {
  assert.match(html, /id="chessArena"/);
  assert.match(html, /css\/chess-arena\.css/);
  assert.match(html, /js\/chess-arena\.js/);
  assert.match(sw, /\.\/css\/chess-arena\.css/);
  assert.match(sw, /\.\/js\/chess-arena\.js/);
});

test('arena exposes difficulty, Chinese glossary, and analysis labels', () => {
  for (const label of ['easy', 'medium', 'hard', '人机对弈', '着法分析', '将杀', '双重攻击', '牵制', '串击']) {
    assert.ok(js.includes(label), 'missing ' + label);
  }
  assert.match(js, /function choose\(/);
  assert.match(js, /function classify\(/);
});

test('legal player move triggers an automatic bot reply', () => {
  const handlers = {};
  const host = {
    innerHTML: '',
    classList: { toggle() {} },
    addEventListener(type, fn) { handlers[type] = fn; }
  };
  const document = { getElementById(id) { return id === 'chessArena' ? host : null; } };
  runInNewContext(js, { document, Math, setTimeout(fn) { fn(); } });
  assert.match(host.innerHTML, /Боттой тоглох/);
  assert.match(host.innerHTML, /data-at="96"/);
  const click = (square) => handlers.click({
    target: { closest() { return { dataset: { at: String(square) }, hasAttribute() { return false; } }; } }
  });
  click(96); click(80); // a2-a3
  assert.match(host.innerHTML, /1\. a3/);
  assert.match(host.innerHTML, /1\. a3.*1\. .*?/s);
  assert.match(host.innerHTML, /Нүүдлийн анализ/);
});

test('new game resets to the initial position', () => {
  const handlers = {};
  const host = { innerHTML: '', classList: { toggle() {} }, addEventListener(type, fn) { handlers[type] = fn; } };
  const document = { getElementById(id) { return id === 'chessArena' ? host : null; } };
  runInNewContext(js, { document, Math, setTimeout(fn) { fn(); } });
  handlers.click({ target: { closest() { return { dataset: {}, hasAttribute(name) { return name === 'data-new'; } }; } } });
  assert.match(host.innerHTML, /a2/);
  assert.match(host.innerHTML, /Bot/);
});