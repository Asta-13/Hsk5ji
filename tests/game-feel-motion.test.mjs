import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('arcade motion layer is loaded by every game page and cached offline', () => {
  for (const page of ['games.html', 'chess-online.html', 'ludo.html', 'word-merge.html']) {
    assert.match(read(page), /assets\/arcade-motion\.css/, page + ' loads the motion layer');
  }
  assert.match(read('sw.js'), /\.\/assets\/arcade-motion\.css/);
});

test('motion uses transform-based feedback and respects reduced-motion preferences', () => {
  const css = read('assets/arcade-motion.css');
  assert.match(css, /\.piece\{[^}]*transition:transform/);
  assert.match(css, /\.sq \.pop/);
  assert.match(css, /\.mg button\.sel/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /will-change:auto!important/);
});
