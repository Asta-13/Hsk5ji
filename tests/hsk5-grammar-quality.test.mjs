import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = JSON.parse(readFileSync(new URL('../data/grammar.json', import.meta.url), 'utf8'));
const rows = source.split(/\r?\n/).map(line => line.split('|')).filter(row => row[0] === '5' && row.length >= 5).slice(0, 10);
const byPattern = Object.fromEntries(rows.map(row => [row[1], row]));

test('first ten HSK5 grammar patterns have complete five-field rows', () => {
  assert.equal(rows.length, 10);
  for (const row of rows) {
    assert.equal(row.length, 5, JSON.stringify(row));
    assert.ok(row[1] && row[2] && row[3] && row[4], JSON.stringify(row));
  }
});

test('宁可……也不…… expresses choosing one option over another', () => {
  assert.match(byPattern['宁可……也不……'][2], /хийхээс/);
  assert.equal(byPattern['宁可……也不……'][4], 'Үүнийг идсэнээс өлссөн нь дээр.');
});

test('何况 and 甚至 examples have natural Mongolian meanings', () => {
  assert.match(byPattern['何况'][4], /Томчууд хүртэл ядарч байхад/);
  assert.match(byPattern['甚至'][4], /хоолоо идэхээ марттал/);
});

test('未必 means not necessarily, not an absolute negation', () => {
  assert.match(byPattern['未必'][2], /заавал .* гэсэн үг биш/);
  assert.match(byPattern['未必'][4], /заавал сайн гэсэн үг биш/);
});

test('难怪 gloss explains that the result is understandable', () => {
  assert.match(byPattern['难怪'][2], /гайхах зүйлгүй/);
  assert.match(byPattern['难怪'][4], /ирээгүй нь аргагүй/);
});
