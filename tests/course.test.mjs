import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const course = require('../js/course.js');
const ko = require('../js/korean.js');
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const practice = JSON.parse(read('data/course-practice.json'));
const day = 86400000;

for (const [lang, file, count] of [['zh','course-lessons',50], ['ko','korean',18]]) {
  const list = course.lessons(lang, JSON.parse(read('data/' + file + '.json')), practice);
  test(lang + ' · every lesson has a playable complete round and a translated model', () => {
    assert.equal(list.length, count);
    const state = {course:{}};
    for (const l of list) {
      assert.equal(l.id, course.summary(lang, state, 100).next);
      assert.ok(l.t && l.n && l.i.length > 1, l.t);
      const qs = course.questions(l, lang);
      for (const q of qs.slice(0, -1)) {
        assert.ok(q.script && q.gloss && q.answer, l.t);
        assert.ok(q.pool.length > 0, l.t);
        assert.equal(new Set([q.answer, ...q.pool]).size, q.pool.length + 1, l.t);
      }
      const last = qs.at(-1);
      assert.ok(last.build && l.model.parts.length > 1);
      assert.match(last.script, lang === 'ko' ? /^[가-힣 .?]+$/u : /^[一-鿿，。！？]+$/u);
      assert.equal(course.normalize(last.script, lang), l.model.parts.join(l.model.join));
      assert.match(l.model.mn, /[А-Яа-яөү]/u);
      assert.match(l.model.why, /[А-Яа-яөү]/u);
      if (lang === 'zh') assert.ok(l.model.py && !/[А-Яа-я]/.test(l.model.py));
      let run = course.begin(null, qs.length);
      for (const _ of qs) run = course.grade(run, true, 100);
      assert.equal(run.score, 100);
      assert.equal(run.done, true);
      state.course[l.id] = run;
    }
    assert.equal(course.summary(lang, state, 100).target, 0);
    assert.equal(course.summary(lang, state, day + 100).due.length, count);
  });
}

test('Hangul and HSK legacy IDs stay independent, including a four-item lesson', () => {
  const d = JSON.parse(read('data/korean.json'));
  const l = course.lessons('ko', d, practice)[2];
  assert.equal(l.i.length, 4);
  assert.equal(course.questions(l, 'ko').length, 6);
  assert.equal(course.summary('ko', {done:{0:1,1:1}}).target, 3);
  assert.equal(course.summary('zh', {done:{'u1-1':95}}).done, 0);
  assert.equal(course.summary('ko', {done:{0:1}, course:{1:{done:true}}}).done, 1);
});

test('a missed prompt survives a reload and repeats until corrected without inflating the first score', () => {
  let run = course.begin(null, 2);
  run = course.grade(run, false, 10);
  assert.deepEqual(run.pending, [1,0]);
  run = course.begin(JSON.parse(JSON.stringify(run)), 2);
  run = course.grade(run, true, 20);
  run = course.grade(run, false, 30);
  assert.ok(!run.done);
  assert.deepEqual(run.pending, [0]);
  assert.equal(course.summary('ko', {course:{5:run}}).resume, 5);
  run = course.grade(run, true, 40);
  assert.deepEqual([run.best, run.score, run.due], [50,50,40 + day]);
  assert.equal(course.summary('ko', {course:{5:run}}, 39 + day).target, 1);
  assert.equal(course.summary('ko', {course:{5:run}}, 40 + day).target, 5);
});

test('review intervals advance only when due and reset when a learner makes a mistake', () => {
  const pass = (r, now) => course.grade(course.begin(r, 1), true, now);
  let run = pass(null, 1000);
  run = pass(run, 2000);
  assert.equal(run.box, 0);
  for (const days of [3,7,14,30,30]) {
    const now = run.due;
    run = pass(run, now);
    assert.equal(run.due, now + days * day);
  }
  run = course.grade(course.begin(run, 1), false, run.due);
  run = course.grade(run, true, run.at + 1);
  assert.deepEqual([run.box,run.score,run.best], [0,0,100]);
});

test('typed models tolerate punctuation and composition while preserving Korean word boundaries', () => {
  assert.equal(course.normalize(' 妈妈 骑马。','zh'), '妈妈骑马');
  assert.equal(course.normalize('저는   학생이에요.'.normalize('NFD'),'ko'), '저는 학생이에요');
  assert.notEqual(course.normalize('저는학생이에요','ko'), '저는 학생이에요');
  assert.notEqual(course.normalize('我不去','zh'), '我去');
});

test('both sync engines retain course completion, the highest score and the latest pending questions', () => {
  const window = {addEventListener(){}};
  vm.runInNewContext(read('js/sync.js'), {window,document:{addEventListener(){}},localStorage:{getItem:()=>null},clearTimeout});
  const a={course:{1:{at:10,done:true,best:90},2:{at:1,done:true}}};
  const b={course:{1:{at:20,pending:[2,3]},3:{at:2,done:true}}};
  for (const merge of [ko.merge, (x,y)=>window.HSKSync.merge({path:x},{path:y}).path]) {
    for (const result of [merge(a,b),merge(b,a)]) {
      assert.deepEqual([...result.course[1].pending], [2,3]);
      assert.equal(result.course[1].best, 90);
      for (let id=1;id<=3;id++) assert.equal(result.course[id].done, true);
    }
  }
  assert.equal(ko.merge({stage:0,mod:3},{stage:4,mod:1}).stage,0);
});

test('course and HSK dependencies load from the installed shell', () => {
  const sw = read('sw.js').split('var OPT=')[0];
  for (const file of ['js/course.js','css/course.css','data/course-practice.json','data/course-lessons.json',
    'data/hsk-order-v2.json','data/korean.json','data/korean-topik.json']) assert.ok(sw.includes("'./"+file+"'"),file);
  for (const file of ['path','korean','start','today']) {
    const html = read(file + '.html');
    assert.ok(html.includes('js/course.js') && html.indexOf('js/course.js') < html.indexOf('js/'+file+'.js'));
  }
});

test('offline HSK keeps the same numbered units without preloading the full examples file', async () => {
  async function load(offline, legacy) {
    const window = {};
    const fetch = async file => {
      if (offline && file === 'data/examples.json') throw Error('offline');
      return {ok:true, json:() => JSON.parse(read(file))};
    };
    vm.runInNewContext(read('js/words.js'), {window,fetch,localStorage:{getItem:()=>JSON.stringify({v:2,legacy})}});
    return window.HSK.load();
  }
  const online = await load(false, []), offline = await load(true, []), old = await load(true,[2,4]);
  const source = JSON.parse(read('data/hsk-words.json'));
  const order = JSON.parse(read('data/hsk-order-v2.json'));
  const words = (d,l) => d.units[l].flat().map(w=>w[0]).join(',');
  assert.ok(Object.keys(offline.ex).length > 0);
  for (let l=1;l<=6;l++) {
    assert.equal(words(online,l),words(offline,l));
    if (l === 1) continue;
    const raw = source[l].split(',').map(x=>x.split('|')[0]);
    assert.deepEqual(order[l].split(',').sort(), raw.slice().sort());
    assert.equal(words(online,l),order[l]);
    if ([2,4].includes(l)) assert.equal(words(old,l),raw.join(','));
  }
});
