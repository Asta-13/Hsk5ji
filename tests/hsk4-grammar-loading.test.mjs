import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('HSK4 grammar JSON is parsed into non-empty level 4 practice rows', () => {
  const grammar = JSON.parse(read('data/grammar.json'));
  assert.equal(typeof grammar, 'string');
  const rows = grammar.split(/\\r?\\n/).filter((line) => line.startsWith('4|'));
  assert.ok(rows.length >= 10, 'HSK4 grammar practice bank should contain its expected rows');
  assert.ok(rows.every((line) => line.split('|').length >= 5), 'each row should include pattern, meaning, example and translation');
});

test('HSK4 loader reads grammar.json as JSON, not raw escaped JSON text', () => {
  const source = read('js/hsk4.js');
  assert.match(source, /fetch\\('data\\/grammar\\.json'\\)\\.then\\(function\\(r\\)\\{if\\(!r\\.ok\\)throw Error\\('grammar'\\);return r\\.json\\(\\)\\}\\)/);
});
