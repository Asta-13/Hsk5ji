import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('examples dataset is not part of blocking startup payload', () => {
  const loader = read('js/loader.js');
  const core = loader.match(/var CORE=\{([\s\S]*?)\n  \};/);
  assert.ok(core, 'CORE dataset map exists');
  assert.doesNotMatch(core[1], /EXD|examples\.json/);
  assert.match(loader, /var LAZY=\{EXD:'data\/examples\.json'\}/);
  assert.match(loader, /window\.ensureData=function\(key\)/);
});

test('every examples-dependent entry point requests the lazy dataset', () => {
  const today = read('src/app/02-state-today.js');
  const chat = read('src/app/03-hanzi-chat.js');
  const games = read('src/app/08-server-offline-mistakes-effects.js');
  const exam = read('src/app/10-hsk-test-classes.js');
  const dictation = read('src/app/11-pinyin-and-init.js');
  assert.match(today, /ensureData\('EXD'\)/);
  assert.match(chat, /ensureData\('EXD'\)/);
  assert.match(games, /ensureData\('EXD'\)/);
  assert.match(exam, /ensureData\('EXD'\)/);
  assert.match(dictation, /ensureData\('EXD'\)/);
});

test('examples are fetched on demand and cached after a successful request', () => {
  const sw = read('sw.js');
  assert.doesNotMatch(sw, /\.\/data\/examples\.json/);
  assert.match(sw, /e\.respondWith\(caches\.open\(VER\)/);
});
