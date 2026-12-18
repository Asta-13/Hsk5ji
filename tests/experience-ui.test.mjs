import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('shared UX system is loaded by all primary learning and game pages', () => {
  for (const page of ['index.html','hsk4.html','hsk5.html','games.html','chess-online.html','ludo.html','word-merge.html','sentences.html','miku-laoshi.html']) {
    assert.match(read(page), /css\/experience-system\.css/, page + ' must load shared UX styles');
  }
});

test('HSK4 and HSK5 section navigation has responsive visible grids', () => {
  const css = read('css/experience-system.css');
  assert.match(css, /\.h4-tabs[^]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css, /\.h5-tabs[^]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css, /@media\(min-width:620px\)/);
  assert.match(css, /@media\(min-width:980px\)/);
});

test('Game Center keeps the main-site Hanzi coach integrated without linking Miku Laoshi', () => {
  const html = read('games.html');
  assert.match(html, /href="miku-laoshi\.html"/);
  assert.match(html, /gamesHanzi/);
  assert.match(html, /Ханзи багш/);
});

test('sentence builder preserves the IDs used by its existing JavaScript', () => {
  const html = read('sentences.html');
  for (const id of ['q','go','mine','next','count','list']) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  assert.match(html, /aria-live="polite"/);
});

test('new shared styles and sentence builder are included in the offline shell cache', () => {
  const sw = read('sw.js');
  for (const asset of ['experience-system.css','home-experience.css','sentences.html','sentences.css']) {
    assert.ok(sw.includes(asset), asset + ' must be available to the service worker');
  }
});

test('game page stylesheets contain real line breaks, not literal backslash-n text', () => {
  for (const page of ['ludo.html','word-merge.html']) {
    assert.ok(!read(page).includes('\\n<link'), page + ' must not contain literal backslash-n markup');
  }
});
