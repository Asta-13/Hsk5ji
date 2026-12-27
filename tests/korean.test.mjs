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
