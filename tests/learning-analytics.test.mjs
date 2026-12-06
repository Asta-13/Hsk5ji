import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/app/02-state-today.js', import.meta.url), 'utf8');
const match = source.match(/function learningSnapshot\(activity,misses,todayISO\)\{[\s\S]*?\n  \}/);
assert.ok(match, 'learningSnapshot() exists');
const learningSnapshot = new vm.Script('(' + match[0].replace('function learningSnapshot', 'function') + ')').runInNewContext();

test('30-day learning snapshot counts active days and new words', () => {
  const result = learningSnapshot({
    '2026-12-06': { w: 4 },
    '2026-12-05': { w: 2 },
    '2026-11-20': { w: 3 },
    '2026-11-19': { w: 0, m: 1 }
  }, {}, '2026-12-06');
  assert.equal(result.activeDays, 4);
  assert.equal(result.words, 9);
  assert.equal(result.average, 2.3);
  assert.equal(result.bestDay, 4);
});

test('weekly trend compares the latest seven days with the previous seven', () => {
  const result = learningSnapshot({
    '2026-12-06': { w: 6 },
    '2026-12-05': { w: 4 },
    '2026-11-29': { w: 3 },
    '2026-11-28': { w: 2 }
  }, {}, '2026-12-06');
  assert.equal(result.recent7, 10);
  assert.equal(result.previous7, 5);
  assert.equal(result.change, 100);
});

test('weak words are ranked by repeat mistakes and limited to three', () => {
  const result = learningSnapshot({}, {
    '学习': { n: 2 }, '因为': { n: 7 }, '如果': { n: 4 }, '参加': { n: 3 }, '无': { n: 0 }
  }, '2026-12-06');
  assert.deepEqual(Array.from(result.weak, x => [x.h, x.n]), [['因为', 7], ['如果', 4], ['参加', 3]]);
});

test('empty or malformed activity safely produces zeroed metrics', () => {
  const result = learningSnapshot({ 'bad-date': { w: 100 } }, {}, '2026-12-06');
  assert.equal(result.activeDays, 0);
  assert.equal(result.words, 0);
  assert.equal(result.average, 0);
  assert.equal(result.bestDay, 0);
  assert.equal(result.change, null);
});
