import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const core = readFileSync(new URL('../src/app/08-server-offline-mistakes-effects.js', import.meta.url), 'utf8');
const games = readFileSync(new URL('../src/app/09-practice-games.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../src/app/01-i18n.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/neo-ui.css', import.meta.url), 'utf8');

test('Hanzi scramble is available from the practice menu and selects multi-character words', () => {
  assert.match(html, /data-game="scramble" data-i18n="gScramble"/);
  assert.match(core, /mode==='scramble'\)src=gSelect\([\s\S]*?Array\.from\(w\.h\|\|''\)\.length>=2/);
  assert.match(core, /GM\.mode==='scramble'\)\{scrambleStart\(q\);return\}/);
});

test('scramble tiles preserve duplicate-character identity and support undo/reset/check', () => {
  assert.match(games, /tiles=chars\.map\(function\(t,id\)\{return \{id:id,t:t\}\}\)/);
  assert.match(games, /data-sc-tile/);
  assert.match(games, /data-sc-remove/);
  assert.match(games, /data-sc-undo/);
  assert.match(games, /data-sc-reset/);
  assert.match(games, /data-sc-check/);
  assert.match(games, /answer===g\.q\.h/);
});

test('scramble success and failure update SRS and mistake review', () => {
  assert.match(games, /gCorrect\(g\.q\)/);
  assert.match(games, /gMiss\(g\.q\);srsGrade\(g\.q\.h,0\)/);
  assert.match(games, /holdNext\(g\)/);
});

test('memory-match misses are recorded for both words in SRS review', () => {
  assert.match(games, /gMiss\(a\.w\);srsGrade\(a\.w\.h,0\);gMiss\(b\.w\);srsGrade\(b\.w\.h,0\)/);
});

test('scramble has Mongolian, English, Russian and Japanese labels and touch styles', () => {
  assert.match(i18n, /gScramble:\[.*?\]/);
  assert.match(i18n, /scTap:\[.*?\]/);
  assert.match(i18n, /scIncomplete:\[.*?\]/);
  assert.match(css, /\.sc-tile:focus-visible/);
  assert.match(css, /@media\(max-width:420px\)\{\.sc-tile/);
});
