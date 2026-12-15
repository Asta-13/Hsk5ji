import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('main menu has searchable, grouped navigation with empty-state feedback', () => {
  const html = read('index.html');
  const logic = read('src/app/02-state-today.js');
  const css = read('css/navigation-polish.css');
  assert.match(html, /id="menuSearch"/);
  assert.match(html, /id="menuSearchEmpty"/);
  assert.ok((html.match(/class="menu-group-title"/g) || []).length >= 3);
  for (const href of ['hsk4.html', 'hsk5.html', 'sentences.html', 'kanji.html', 'miku-laoshi.html']) {
    assert.ok(html.includes('href="' + href + '"'), 'missing menu link: ' + href);
  }
  assert.match(logic, /function filterMenu\(/);
  assert.match(logic, /menuSearch\.addEventListener\('input',filterMenu\)/);
  assert.match(logic, /function resetMenuSearch\(/);
  assert.match(css, /menu-search-wrap/);
  assert.match(css, /menu-filter-hidden/);
});

test('menu search keeps grouped headings only when their group has visible items', () => {
  const logic = read('src/app/02-state-today.js');
  assert.match(logic, /head\.nextElementSibling/);
  assert.match(logic, /head\.hidden=!show/);
  assert.match(logic, /empty\.hidden=any/);
});


test('generated app bundle includes the searchable menu implementation', () => {
  const bundle = read('js/app.js');
  assert.match(bundle, /function filterMenu\(/);
  assert.match(bundle, /menuSearch\.addEventListener\('input',filterMenu\)/);
});
