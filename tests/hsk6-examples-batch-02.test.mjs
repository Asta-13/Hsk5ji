import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const examples = JSON.parse(readFileSync(new URL('../data/examples.json', import.meta.url), 'utf8'));

test('HSK6 example batch 02 has contextual Chinese and Mongolian sentences', () => {
  const words = ['暴雨','爆','爆发','爆炸','悲惨','背心','背着','被告','奔跑','本地','本期','本身','本土','逼','笔试','必将','必修','闭','边缘','编制','扁','变更','变换','变形','便是','遍地','表面上','病房','病情','拨打','波动','波浪'];
  for (const word of words) {
    const row = examples[word];
    assert.ok(Array.isArray(row) && row[0]?.trim() && row[1]?.trim(),
      'Missing bilingual example for HSK6 batch 02 word: ' + word);
  }
});
