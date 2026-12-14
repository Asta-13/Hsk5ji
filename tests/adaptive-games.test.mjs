import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/app/08-server-offline-mistakes-effects.js', import.meta.url), 'utf8');
const match = source.match(/function gSelect\(pool,limit\)\{[\s\S]*?\n  \}/);
assert.ok(match, 'gSelect() exists');

function select(pool, misses = {}, srs = [], favorites = [], limit = pool.length) {
  const context = {
    hasProfile: () => true,
    S: { profile: { miss: misses, fav: Object.fromEntries(favorites.map(h => [h, {}])) } },
    missDue: () => Object.keys(misses),
    srsDue: () => srs,
    Math
  };
  return new vm.Script('(' + match[0].replace('function gSelect', 'function') + ')').runInNewContext(context)(pool, limit);
}

test('adaptive game selection prioritizes due mistakes before due SRS words', () => {
  const pool = [{ h: '普通', m: 'энгийн' }, { h: '学习', m: 'сурах' }, { h: '认真', m: 'нухацтай' }];
  const ordered = select(pool, { '认真': { n: 3 } }, ['学习']);
  assert.deepEqual(Array.from(ordered, x => x.h), ['认真', '学习', '普通']);
});

test('adaptive game selection deduplicates Hanzi before choosing questions', () => {
  const pool = [
    { h: '学习', m: 'сурах' },
    { h: '学习', m: 'суралцах' },
    { h: '朋友', m: 'найз' }
  ];
  const ordered = select(pool);
  assert.deepEqual(Array.from(ordered, x => x.h).sort(), ['学习', '朋友'].sort());
});

test('favorites receive priority over ordinary random questions', () => {
  const pool = [{ h: '普通', m: 'энгийн' }, { h: '朋友', m: 'найз' }];
  const ordered = select(pool, {}, [], ['朋友']);
  assert.equal(ordered[0].h, '朋友');
});

test('adaptive game selection respects an explicit zero-question limit', () => {
  const pool = [{ h: '普通', m: 'энгийн' }, { h: '学习', m: 'сурах' }];
  assert.deepEqual(Array.from(select(pool, {}, [], [], 0), x => x.h), []);
});
