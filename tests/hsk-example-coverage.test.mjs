import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'));
const words = read('data/hsk-words.json');
const examples = read('data/examples.json');

test('HSK 1–3 vocabulary keeps a Chinese example and Mongolian translation', () => {
  for (const level of ['1', '2', '3']) {
    const entries = words[level].split(',');
    for (const entry of entries) {
      const hanzi = entry.split('|')[0].trim();
      const example = examples[hanzi];
      const available = (Array.isArray(example) && example[0]?.trim() && example[1]?.trim()) ||
        Object.values(examples).some((entry) => Array.isArray(entry) && entry[0]?.includes(hanzi) && entry[1]?.trim());
      assert.ok(available, 'Missing bilingual example for HSK ' + level + ': ' + hanzi);
    }
  }
});

test('HSK 6 半决赛 has a contextual bilingual example', () => {
  assert.deepEqual(examples['半决赛'], [
    '这支球队成功进入了半决赛。',
    'Энэ баг амжилттай хагас шигшээд шалгарлаа.'
  ]);
});
