import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const readJson = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'));
const words = readJson('data/hsk5-words30.json').split(',').map(x => x.split('|'));
const glosses = Object.fromEntries(readJson('data/hsk-mongolian.json').split('|').map(x => {
  const i = x.indexOf('=');
  return i > 0 ? [x.slice(0, i), x.slice(i + 1)] : ['', ''];
}));
const examples = readJson('data/examples.json');
const firstTen = words.slice(0, 10);

test('first ten HSK5 vocabulary entries have pinyin, Mongolian meanings and examples', () => {
  assert.equal(firstTen.length, 10);
  for (const [hanzi, pinyin] of firstTen) {
    assert.ok(hanzi && pinyin, 'missing Hanzi or pinyin: ' + JSON.stringify([hanzi, pinyin]));
    assert.ok(glosses[hanzi], 'missing Mongolian gloss: ' + hanzi);
    assert.ok(Array.isArray(examples[hanzi]) && examples[hanzi].length === 2, 'missing example pair: ' + hanzi);
    assert.ok(examples[hanzi][0].includes(hanzi), 'Chinese example must contain target word: ' + hanzi);
    assert.ok(examples[hanzi][1], 'missing Mongolian example translation: ' + hanzi);
  }
});

test('selected HSK5 glosses distinguish the intended meanings', () => {
  assert.match(glosses['安慰'], /тайвшруулах/);
  assert.match(glosses['白酒'], /Хятадын нэрмэл архи/);
  assert.match(glosses['包装'], /сав баглаа боодол/);
  assert.match(glosses['保养'], /техникийн үйлчилгээ/);
  assert.match(glosses['报答'], /ачийг хариулах/);
});

test('new HSK5 examples cover the target vocabulary naturally', () => {
  for (const h of ['岸上', '拔', '白酒', '包围', '包装', '保卫', '保养', '报答']) {
    assert.ok(examples[h][0].includes(h), h);
    assert.ok(examples[h][1].length >= 8, h);
  }
});
