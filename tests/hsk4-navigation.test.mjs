import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('HSK4 presents all six learning sections in a responsive visible grid', () => {
  const html = read('hsk4.html');
  const css = read('css/hsk4.css');
  const js = read('js/hsk4.js');
  for (const id of ['word', 'gram', 'listen', 'read', 'write', 'official']) {
    assert.ok(html.includes('data-tab="' + id + '"'), 'missing HSK4 section: ' + id);
  }
  assert.match(css, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css, /min-width:600px/);
  assert.match(css, /min-width:980px/);
  assert.match(js, /function sectionGuide\(/);
  assert.match(js, /ArrowRight/);
  assert.match(js, /history\.pushState/);
});

test('HSK4 tabs retain accessible selected state and panel relationships', () => {
  const html = read('hsk4.html');
  const js = read('js/hsk4.js');
  assert.match(html, /role="tablist"/);
  assert.match(html, /role="tabpanel"/);
  assert.match(js, /aria-selected/);
  assert.match(js, /aria-labelledby/);
});
