import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'));
const examples = read('data/examples.json');

test('visible HSK6 Hanzi collection words have contextual bilingual examples', () => {
  const visible = ['挨','挨打','挨着','安检','罢工','罢了','白领','百分点','办公','办事处','办学','半决赛','傍晚','保健','报刊','报考','抱歉','暴风雨','暴力','暴露'];
  for (const word of visible) {
    const row = examples[word];
    assert.ok(Array.isArray(row) && row[0]?.trim() && row[1]?.trim(),
      'Missing bilingual example for Hanzi collection word: ' + word);
  }
});

test('Hanzi collection falls back to corpus sentences and shows an explicit empty state', () => {
  const source = readFileSync(new URL('../js/hanzi-collection.js', import.meta.url), 'utf8');
  assert.match(source, /function wordExamples\(word,ex\)/);
  assert.match(source, /String\(row\[0\]\)\.indexOf\(word\)<0/);
  assert.match(source, /function characterExamples\(o,ex\)/);
  assert.match(source, /validExample\(key,row\)/);
  assert.match(source, /T\.noEx/);
});
