import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(new URL('../' + p, import.meta.url), 'utf8'));

test('every HSK 1-6 word has a Cyrillic Mongolian meaning', () => {
  const mn = {};
  String(read('data/hsk-mongolian.json')).split('|').forEach((p) => { const i = p.indexOf('='); if (i > 0) mn[p.slice(0, i)] = p.slice(i + 1); });
  const words = read('data/hsk-words.json');
  const missing = [];
  for (const level of Object.keys(words)) {
    for (const item of words[level].split(',')) {
      const h = item.split('|')[0].trim();
      if (!/[\u0400-\u04ff]/.test(mn[h] || '')) missing.push(level + ':' + h);
    }
  }
  assert.deepEqual(missing, []);
});
