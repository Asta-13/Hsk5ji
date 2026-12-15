import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lessons = JSON.parse(readFileSync(new URL('../data/course-lessons.json', import.meta.url), 'utf8')).slice(0, 10);

test('the first ten beginner lessons have complete, non-duplicated learning items', () => {
  assert.equal(lessons.length, 10);
  for (const [index, lesson] of lessons.entries()) {
    assert.ok(lesson.t && lesson.n, 'lesson ' + (index + 1) + ' needs a title and explanation');
    assert.ok(Array.isArray(lesson.i) && lesson.i.length >= 4, 'lesson ' + (index + 1) + ' needs examples');
    const seen = new Set();
    for (const item of lesson.i) {
      assert.equal(item.length, 3, 'lesson ' + (index + 1) + ': ' + JSON.stringify(item));
      assert.ok(item.every(value => typeof value === 'string' && value.trim()), 'empty lesson item: ' + JSON.stringify(item));
      assert.ok(!seen.has(item[0]), 'duplicate Hanzi in lesson ' + (index + 1) + ': ' + item[0]);
      seen.add(item[0]);
    }
  }
});

test('tone, initial and final lessons retain correct pronunciation examples', () => {
  assert.deepEqual(lessons[0].i.map(x => x[1]), ['mā', 'má', 'mǎ', 'mà']);
  assert.ok(lessons[1].i.some(x => x[2] === 'zh') && lessons[1].i.some(x => x[2] === 'q'));
  assert.ok(lessons[2].i.some(x => x[0] === '鱼' && x[1] === 'yú' && x[2] === 'ü'));
  assert.match(lessons[1].n, /амьсгал/);
  assert.match(lessons[2].n, /уруулаа дугуйруул/);
});

test('basic vocabulary translations distinguish 是, 不 and 家', () => {
  const rows = Object.fromEntries(lessons[6].i.map(x => [x[0], x[2]]));
  assert.match(rows['是'], /холбох/);
  assert.match(rows['不'], /үгүйсгэх/);
  assert.match(rows['家'], /гэр бүл/);
});

test('stroke-order lesson explains core direction and enclosure rules', () => {
  assert.match(lessons[7].n, /дээрээс доош/);
  assert.match(lessons[7].n, /зүүнээс баруун/);
  assert.match(lessons[7].n, /хүрээг сүүлд хаах/);
});

test('colour lesson uses complete Chinese colour words including 橙色', () => {
  const rows = Object.fromEntries(lessons[8].i.map(x => [x[0], x[1]]));
  for (const h of ['红色', '黄色', '蓝色', '绿色', '白色', '黑色', '紫色', '橙色', '灰色', '粉色']) {
    assert.ok(rows[h], 'missing colour word: ' + h);
  }
  assert.equal(rows['橙色'], 'chéngsè');
});

test('family lesson distinguishes paternal and maternal grandparents', () => {
  const rows = Object.fromEntries(lessons[9].i.map(x => [x[0], x[2]]));
  assert.match(lessons[9].n, /аавын талын өвөө/);
  assert.match(lessons[9].n, /ээжийн талын өвөө/);
  assert.match(rows['外公'], /ээжийн тал/);
  assert.match(rows['外婆'], /ээжийн тал/);
  assert.equal(rows['朋友'], undefined);
});


test('lessons 11–20 have complete unique vocabulary and practical sentence examples', () => {
  const all = JSON.parse(readFileSync(new URL('../data/course-lessons.json', import.meta.url), 'utf8'));
  const next = all.slice(10, 20);
  assert.equal(next.length, 10);
  for (const [index, lesson] of next.entries()) {
    assert.ok(lesson.t && lesson.n, 'lesson ' + (index + 11) + ' needs a title and explanation');
    assert.ok(Array.isArray(lesson.i) && lesson.i.length >= 4, lesson.t);
    assert.ok(Array.isArray(lesson.e) && lesson.e.length >= 4, lesson.t + ' needs contextual sentences');
    const seen = new Set();
    for (const item of lesson.i) {
      assert.equal(item.length, 3, 'lesson ' + (index + 11) + ': ' + JSON.stringify(item));
      assert.ok(item.every(value => typeof value === 'string' && value.trim()), 'empty lesson item: ' + JSON.stringify(item));
      assert.ok(!seen.has(item[0]), 'duplicate Hanzi in lesson ' + (index + 11) + ': ' + item[0]);
      seen.add(item[0]);
    }
    for (const [hanzi, pinyin, meaning] of lesson.e) {
      assert.ok(/[\u3400-\u9fff]/u.test(hanzi), hanzi);
      assert.ok(/[a-zāáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜü]/i.test(pinyin), pinyin);
      assert.ok(meaning && meaning.trim(), lesson.t + ' example meaning');
    }
  }
  assert.match(next[2].n, /吗/);
  assert.match(next[6].n, /晴天/);
  assert.match(next[8].n, /两位/);
  assert.match(next[9].n, /我听不懂/);
});


test('lessons 21–30 have complete vocabulary and practical grammar examples', () => {
  const all = JSON.parse(readFileSync(new URL('../data/course-lessons.json', import.meta.url), 'utf8'));
  const next = all.slice(20, 30);
  assert.equal(next.length, 10);
  for (const [index, lesson] of next.entries()) {
    assert.ok(lesson.t && lesson.n, 'lesson ' + (index + 21) + ' needs a title and explanation');
    assert.ok(Array.isArray(lesson.i) && lesson.i.length >= 3, lesson.t);
    assert.ok(Array.isArray(lesson.e) && lesson.e.length >= 4, lesson.t + ' needs contextual sentences');
    const seen = new Set();
    for (const item of lesson.i) {
      assert.equal(item.length, 3, 'lesson ' + (index + 21) + ': ' + JSON.stringify(item));
      assert.ok(item.every(value => typeof value === 'string' && value.trim()), 'empty lesson item: ' + JSON.stringify(item));
      assert.ok(!seen.has(item[0]), 'duplicate Hanzi in lesson ' + (index + 21) + ': ' + item[0]);
      seen.add(item[0]);
    }
    for (const [hanzi, pinyin, meaning] of lesson.e) {
      assert.ok(/[\u3400-\u9fff]/u.test(hanzi), hanzi);
      assert.ok(/[a-zāáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜü]/i.test(pinyin), pinyin);
      assert.ok(meaning && meaning.trim(), lesson.t + ' example meaning');
    }
  }
});


test('lessons 31–40 have complete vocabulary and contextual sentence examples', () => {
  const all = JSON.parse(readFileSync(new URL('../data/course-lessons.json', import.meta.url), 'utf8'));
  const next = all.slice(30, 40);
  assert.equal(next.length, 10);
  for (const [index, lesson] of next.entries()) {
    assert.ok(lesson.t && lesson.n, 'lesson ' + (index + 31) + ' needs a title and explanation');
    assert.ok(Array.isArray(lesson.i) && lesson.i.length >= 3, lesson.t);
    assert.ok(Array.isArray(lesson.e) && lesson.e.length >= 3, lesson.t + ' needs contextual sentences');
    const seen = new Set();
    for (const item of lesson.i) {
      assert.equal(item.length, 3, 'lesson ' + (index + 31) + ': ' + JSON.stringify(item));
      assert.ok(item.every(value => typeof value === 'string' && value.trim()), 'empty lesson item: ' + JSON.stringify(item));
      assert.ok(!seen.has(item[0]), 'duplicate Hanzi in lesson ' + (index + 31) + ': ' + item[0]);
      seen.add(item[0]);
    }
    for (const [hanzi, pinyin, meaning] of lesson.e) {
      assert.ok(/[\u3400-\u9fff]/u.test(hanzi), hanzi);
      assert.ok(/[a-zāáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜü]/i.test(pinyin), pinyin);
      assert.ok(meaning && meaning.trim(), lesson.t + ' example meaning');
    }
  }
});


test('lessons 41–50 have complete vocabulary and practical dialogue examples', () => {
  const all = JSON.parse(readFileSync(new URL('../data/course-lessons.json', import.meta.url), 'utf8'));
  const next = all.slice(40, 50);
  assert.equal(next.length, 10);
  for (const [index, lesson] of next.entries()) {
    assert.ok(lesson.t && lesson.n, 'lesson ' + (index + 41) + ' needs a title and explanation');
    assert.ok(Array.isArray(lesson.i) && lesson.i.length >= 3, lesson.t);
    assert.ok(Array.isArray(lesson.e) && lesson.e.length >= 3, lesson.t + ' needs contextual sentences');
    const seen = new Set();
    for (const item of lesson.i) {
      assert.equal(item.length, 3, 'lesson ' + (index + 41) + ': ' + JSON.stringify(item));
      assert.ok(item.every(value => typeof value === 'string' && value.trim()), 'empty lesson item: ' + JSON.stringify(item));
      assert.ok(!seen.has(item[0]), 'duplicate Hanzi in lesson ' + (index + 41) + ': ' + item[0]);
      seen.add(item[0]);
    }
    for (const [hanzi, pinyin, meaning] of lesson.e) {
      assert.ok(/[\u3400-\u9fff]/u.test(hanzi), hanzi);
      assert.ok(/[a-zāáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜü]/i.test(pinyin), pinyin);
      assert.ok(meaning && meaning.trim(), lesson.t + ' example meaning');
    }
  }
});
