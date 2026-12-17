import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('HSK5 meaning quiz mounts only after HSK vocabulary stores are initialized', () => {
  const quizSource = read('src/app/04-words-srs-community-admin.js');
  const vocabSource = read('src/app/05-hsk-dict-books.js');
  const app = read('js/app.js');

  assert.match(quizSource, /function h5qMount\(/);
  assert.doesNotMatch(quizSource, /^\s*h5qMount\(\);\s*$/m);
  const storesReady = vocabSource.indexOf("var HSKMN=null,hLv=0,hQ='',HSKED={};");
  const meaningReady = vocabSource.indexOf('function hskMn()');
  const mount = vocabSource.indexOf('h5qMount();');
  assert.ok(storesReady >= 0, 'HSKED must be initialized');
  assert.ok(meaningReady > storesReady, 'Mongolian lookup must be defined after HSKED');
  assert.ok(mount > meaningReady, 'quiz mount must follow the HSK Mongolian lookup');
  assert.equal((app.match(/h5qMount\(\);/g) || []).length, 1);
  assert.ok(app.indexOf('h5qMount();') > app.indexOf('function hskMn()'));
});

test('HSK5 meaning lookup remains safe for missing edit rows and known vocabulary', () => {
  const vocabSource = read('src/app/05-hsk-dict-books.js');
  assert.match(vocabSource, /var HSKMN=null,hLv=0,hQ='',HSKED=\{\}/);
  assert.match(vocabSource, /function hMn\(h\)\{return \(HSKED\[h\]&&HSKED\[h\]\.m\)\|\|hskMn\(\)\[h\]\|\|''\}/);
  assert.match(vocabSource, /function hskMn\(\)\{if\(!HSKMN\)/);
});
