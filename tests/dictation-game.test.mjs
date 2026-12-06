import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/app/09-practice-games.js', import.meta.url), 'utf8');

test('dictation compares normalized Hanzi only', () => {
  const match = source.match(/function dictationNormalize\(s\)\{[^\n]*\}/);
  assert.ok(match, 'dictationNormalize() is present');
  const normalize = new vm.Script('(' + match[0].replace('function dictationNormalize', 'function') + ')').runInNewContext();
  assert.equal(normalize('  参加！ '), '参加');
  assert.equal(normalize('ＡＢＣ 学习。'), '学习');
  assert.equal(normalize(''), '');
  assert.equal(normalize('你好，世界'), '你好世界');
});

test('audio dictation is wired into game menu, answer flow and SRS', () => {
  const app = readFileSync(new URL('../src/app/08-server-offline-mistakes-effects.js', import.meta.url), 'utf8');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(app, /GM\.mode==='dictation'/);
  assert.match(source, /data-dictcheck/);
  assert.match(source, /gCorrect\(q\)/);
  assert.match(source, /gMiss\(q\);srsGrade\(q\.h,0\)/);
  assert.match(html, /data-game="dictation" data-i18n="gDictation"/);
});
