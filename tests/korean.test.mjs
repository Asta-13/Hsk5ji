import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const ko = createRequire(import.meta.url)('../js/korean.js');
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Korean reading applies the main sound-change rules', () => {
  const cases = {
    '한국어': 'хангүго', '감사합니다': 'камсахамнида', '작년': 'чангнён', '연락': 'ёллак',
    '좋다': 'чутха', '좋아요': 'чуаёо', '같이': 'качхи', '학교': 'хаккёо', '아버지': 'абожи', '물': 'мүл', '없어요': 'опсоёо'
  };
  for (const [word, expected] of Object.entries(cases)) assert.equal(ko.read(word), expected, word);
});

test('Korean data is complete and the page is linked and cached', () => {
  const d = JSON.parse(read('data/korean.json'));
  const words = d.words.flatMap((u) => u.w);
  assert.ok(words.length >= 200);
  assert.equal(new Set(words.map((w) => w[0])).size, words.length, 'duplicate word');
  for (const w of words) assert.ok(w.length === 3 && w.every(Boolean), w[0]);
  for (const g of d.grammar) assert.ok(g.e.length && g.e.every((e) => e.length === 3), g.p);
  assert.match(read('index.html'), /href="korean\.html"/);
  for (const f of ['./korean.html', './js/korean.js', './css/korean.css', './data/korean.json']) assert.ok(read('sw.js').includes("'" + f + "'"), f);
});

test('Korean study streak counts consecutive days, today optional', () => {
  const now = new Date(2026, 11, 27, 12).getTime();
  const key = (d) => ko.dayKey(new Date(2026, 11, d));
  assert.equal(ko.streak({}, now), 0);
  assert.equal(ko.streak({ [key(27)]: 1, [key(26)]: 2 }, now), 2);
  assert.equal(ko.streak({ [key(26)]: 1, [key(25)]: 1 }, now), 2);
  assert.equal(ko.streak({ [key(25)]: 1 }, now), 0);
});

test('every Chinese comparison string has pinyin', () => {
  const d = JSON.parse(read('data/korean.json'));
  const zh = [...d.words.flatMap((u) => u.w.map((w) => w[2])), ...d.hanja.same.map((r) => r[2]), ...d.hanja.false.map((r) => r[2]), ...d.compare.map((c) => c.zh), ...d.dialogs.flatMap((t) => t.l.map((l) => l[3]))];
  for (const s of zh) assert.ok(d.py[s], s);
});
