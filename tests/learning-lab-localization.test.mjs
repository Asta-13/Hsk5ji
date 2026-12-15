import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../js/learning-lab.js', import.meta.url), 'utf8');

test('Learning Lab menu labels and descriptions are localized in all supported languages', () => {
  for (const key of ['grammarDesc', 'examDesc', 'analyticsDesc', 'teacherDesc']) {
    assert.equal((source.match(new RegExp(key + ':', 'g')) || []).length, 4, key + ' must exist in mn/en/ru/ja');
  }
  assert.match(source, /<small>'\+esc\(t\('grammarDesc'\)\)\+'<\/small>/);
  assert.match(source, /<small>'\+esc\(t\('examDesc'\)\)\+'<\/small>/);
  assert.match(source, /<small>'\+esc\(t\('analyticsDesc'\)\)\+'<\/small>/);
  assert.match(source, /<small>'\+esc\(t\('teacherDesc'\)\)\+'<\/small>/);
  assert.doesNotMatch(source, /<small>Interactive grammar questions<\/small>|<small>Contextual help<\/small>/);
});

test('Mongolian Learning Lab avoids untranslated English feature names', () => {
  const mn = source.match(/mn:\{([\s\S]*?)\},\n en:/);
  assert.ok(mn, 'Mongolian dictionary exists');
  assert.match(mn[1], /title:'HSK Суралцах лаборатори'/);
  assert.match(mn[1], /grammar:'Дүрмийн дасгал'/);
  assert.match(mn[1], /exam:'Хугацаатай сорил'/);
  assert.match(mn[1], /analytics:'Суралцах ахиц'/);
  assert.match(mn[1], /tip:'Сорил болон дүрмийн дасгалын үр дүн/);
});

test('Learning Lab script remains syntactically valid', () => {
  assert.doesNotThrow(() => new vm.Script(source, { filename: 'js/learning-lab.js' }));
});
