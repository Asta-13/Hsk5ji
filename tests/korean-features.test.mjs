import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ko = require('../js/korean.js');

test('хурдан зам тасралтгүй, TOPIK 4 хүртэл', () => {
  ko.FAST.forEach((p, i) => assert.equal(p.from, i ? ko.FAST[i - 1].to : 0));
  assert.equal(ko.phaseOf(130, ko.FAST).lv, 4);
  assert.equal(ko.phaseOf(999, ko.FAST).exam, true);
});
test('шалгалтын барагцаа түвшин', () => {
  assert.equal(ko.estimate(1, 40, 40).level, 1);
  assert.equal(ko.estimate(1, 70, 70).level, 2);
  assert.equal(ko.estimate(2, 50, 50).level, 4);
  assert.equal(ko.estimate(2, 20, 20).level, 0);
});
test('алдааны дэвтэр: дараалсан 2 зөвөөр гарна', () => {
  const m = {};
  ko.noteAnswer(m, 'a', true, {}, 1);
  assert.deepEqual(m, {});
  ko.noteAnswer(m, 'a', false, {}, 2);
  ko.noteAnswer(m, 'a', true, {}, 3);
  assert.equal(m.a.ok, 1);
  ko.noteAnswer(m, 'a', false, {}, 4);
  assert.deepEqual([m.a.ok, m.a.n], [0, 2]);
});
test('ахиц нэгтгэхэд юу ч алдагдахгүй', () => {
  const a = { mod: 5, xp: 10, days: { d1: 2 }, srs: { x: { box: 0, due: 1, at: 9 } }, stars: {}, unstar: { s: 8 }, plan: null, planAt: 3 };
  const b = { mod: 2, xp: 4, days: { d1: 1, d2: 3 }, srs: { x: { box: 4, due: 99, at: 1 }, y: { box: 1, due: 2 } }, stars: { s: { at: 1 } }, plan: { start: 'p', done: {} }, planAt: 1 };
  const m = ko.merge(a, b);
  assert.equal(m.xp, 10);
  assert.deepEqual(m.days, { d1: 2, d2: 3 });
  assert.equal(m.srs.x.box, 0);
  assert.ok(m.srs.y);
  assert.equal(m.stars.s, undefined);
  assert.equal(m.plan, null);
  assert.equal(ko.merge(b, null).plan.start, 'p');
});
test('асуулт бүр 4 ялгаатай сонголттой', () => {
  const t = JSON.parse(fs.readFileSync('data/korean-topik.json'));
  for (const set of [...t.read, ...t.listen]) for (const q of set.q) assert.equal(new Set(q.o).size, 4, set.id);
  assert.equal(new Set([...t.read, ...t.listen, ...t.write].map((x) => x.id)).size, t.read.length + t.listen.length + t.write.length);
  for (const w of t.write.slice(5).filter((w) => w.n >= 53)) assert.ok(w.model.replace(/\n/g, '').length >= w.min, w.id);
});
