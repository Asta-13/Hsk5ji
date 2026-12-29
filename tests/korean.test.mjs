import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const ko = createRequire(import.meta.url)('../js/korean.js');
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Korean reading applies the main sound-change rules', () => {
  const cases = {
    '한국어': 'хангүго', '감사합니다': 'камсахамнида', '작년': 'чангнён', '연락': 'ёллак',
    '좋다': 'чутха', '좋아요': 'чуаёо', '같이': 'качхи', '학교': 'хаккёо', '아버지': 'абожи', '학꾜': 'хаккёо', '물': 'мүл', '없어요': 'опсоёо'
  };
  for (const [word, expected] of Object.entries(cases)) assert.equal(ko.read(word), expected, word);
});

test('Korean data is complete and the page is linked and cached', () => {
  const d = JSON.parse(read('data/korean.json'));
  const words = d.words.flatMap((u) => u.w);
  assert.ok(words.length >= 200);
  assert.equal(new Set(words.map((w) => w[0])).size, words.length, 'duplicate word');
  for (const w of words) assert.ok(w.length === 3 && w.every(Boolean), w[0]);
  for (const g of d.grammar) assert.ok(g.e.length && g.e.every((e) => e.length === 3), g.p);
  assert.match(read('index.html'), /href="korean\.html"/);
  for (const f of ['./korean.html', './js/korean.js', './css/korean.css', './data/korean.json']) assert.ok(read('sw.js').includes("'" + f + "'"), f);
});

test('Korean study streak counts consecutive days, today optional', () => {
  const now = new Date(2026, 11, 27, 12).getTime();
  const key = (d) => ko.dayKey(new Date(2026, 11, d));
  assert.equal(ko.streak({}, now), 0);
  assert.equal(ko.streak({ [key(27)]: 1, [key(26)]: 2 }, now), 2);
  assert.equal(ko.streak({ [key(26)]: 1, [key(25)]: 1 }, now), 2);
  assert.equal(ko.streak({ [key(25)]: 1 }, now), 0);
});

test('every Chinese comparison string has pinyin', () => {
  const d = JSON.parse(read('data/korean.json'));
  const zh = [...d.words.flatMap((u) => u.w.map((w) => w[2])), ...d.hanja.same.map((r) => r[2]), ...d.hanja.false.map((r) => r[2]), ...d.compare.map((c) => c.zh), ...d.dialogs.flatMap((t) => t.l.map((l) => l[3]))];
  for (const s of zh) assert.ok(d.py[s], s);
});

test('Korean conjugator handles regular and irregular verbs', () => {
  const cases = {
    '가다': ['가요', '갔어요', '갈 거예요'], '오다': ['와요', '왔어요', '올 거예요'], '먹다': ['먹어요', '먹었어요', '먹을 거예요'],
    '마시다': ['마셔요', '마셨어요', '마실 거예요'], '주다': ['줘요', '줬어요', '줄 거예요'], '공부하다': ['공부해요', '공부했어요', '공부할 거예요'],
    '쓰다': ['써요', '썼어요', '쓸 거예요'], '바쁘다': ['바빠요', '바빴어요', '바쁠 거예요'], '예쁘다': ['예뻐요', '예뻤어요', '예쁠 거예요'],
    '덥다': ['더워요', '더웠어요', '더울 거예요'], '듣다': ['들어요', '들었어요', '들을 거예요'], '모르다': ['몰라요', '몰랐어요', '모를 거예요'],
    '알다': ['알아요', '알았어요', '알 거예요'], '배우다': ['배워요', '배웠어요', '배울 거예요'], '좋다': ['좋아요', '좋았어요', '좋을 거예요'],
    '보다': ['봐요', '봤어요', '볼 거예요'], '기다리다': ['기다려요', '기다렸어요', '기다릴 거예요'], '켜다': ['켜요', '켰어요', '켤 거예요']
  };
  for (const [verb, [now, past, future]] of Object.entries(cases)) {
    const f = ko.conjugate(verb);
    assert.deepEqual([f.now, f.past, f.future], [now, past, future], verb);
  }
});

test('TOPIK word bank is complete, levelled and searchable', () => {
  const { counts } = JSON.parse(read('data/kobank/index.json'));
  assert.equal(counts.length, 6);
  const all = [];
  counts.forEach((n, i) => {
    const rows = JSON.parse(read(`data/kobank/${i + 1}.json`));
    assert.equal(rows.length, n);
    for (const r of rows) { assert.equal(r.length, 9, r[0]); assert.ok(r[0] && r[4], r[0]); if (r[6]) assert.ok(r[7], r[0]); r.lv = i + 1; }
    all.push(...rows);
  });
  assert.ok(all.length > 10000);
  const top = (q) => ko.search(all, q).slice(0, 8).map((r) => r[0]);
  assert.ok(top('학교').includes('학교'));
  assert.ok(top('сургууль').includes('학교'));
  assert.ok(top('学校').includes('학교'));
  assert.ok(top('xuexiao').includes('학교'));
  assert.ok(top('가요').includes('가다'));
  assert.equal(ko.kindOf('ㅎㄱ'), 'cho');
  assert.ok(ko.search(all, 'ㅎㄱ').some((r) => r[0] === '학교'));
});

test('TOPIK 3-6 content is well formed', () => {
  const t = JSON.parse(readFileSync(new URL('../data/korean-topik.json', import.meta.url)));
  for (const g of t.grammar) {
    assert.ok([3, 4, 5, 6].includes(g.lv) && g.p && g.m && g.f && g.x && g.z && g.e.length === 2, g.p);
    assert.equal(g.c[0].split('___').length, 2, g.p);
    assert.equal(new Set(g.c.slice(1)).size, 4, g.p);
    for (const zh of [g.z, ...g.e.map(e => e[2])]) assert.ok(t.py[zh], zh);
  }
  for (const set of [...t.read, ...t.listen]) for (const q of set.q) assert.equal(new Set(q.o).size, 4, q.q);
  for (let lv = 1; lv <= 6; lv++) for (const k of ['read', 'listen']) assert.ok(t[k].some(x => x.lv === lv), k + lv);
  for (const w of t.write) {
    const n = w.model.replace(/\n/g, '').length;
    assert.ok(n >= w.min && n <= w.max, w.t + ' ' + n);
  }
});

test('plan days and phases', () => {
  assert.equal(ko.planDay('2026-12-28', new Date(2026, 11, 28, 23, 0)), 0);
  assert.equal(ko.planDay('2026-12-28', new Date(2027, 0, 1, 1, 0)), 4);
  assert.equal(ko.phaseOf(0).lv, 0);
  assert.equal(ko.phaseOf(14).lv, 1);
  assert.equal(ko.phaseOf(153).lv, 2);
  assert.equal(ko.phaseOf(500).lv, 6);
  assert.equal(ko.phaseOf(500).exam, undefined);
  assert.equal(ko.phaseOf(584).exam, true);
  assert.deepEqual(ko.PHASES.map((p) => p.lv), [0, 1, 2, 3, 4, 5, 6, 6]);
  assert.equal(ko.PHASES.at(-1).to, 584);
});

test('Korean beginner onboarding and realistic learning load are present', () => {
  const js = read('js/korean.js');
  assert.match(js, /Солонгос хэлийг тэгээс эхэлье/);
  assert.match(js, /Өдөр бүрийн энгийн арга/);
  assert.match(js, /var NEW_PER_DAY=10/);
  assert.match(js, /TOPIK 6 хүртэл/);
  assert.match(js, /18–19 сарын уян хатан зам/);
});


test('offline Korean sentence coach catches a few common beginner patterns', () => {
  const check = ko.analyzeSentence;
  let r = check('저는 학교를 가요');
  assert.ok(r.issues.some(x => x.title === 'Очих газрын -에'));
  assert.ok(r.issues.some(x => x.after === '저는 학교에 가요'));
  r = check('저는 한국어가 공부해요.');
  assert.ok(r.issues.some(x => x.after === '저는 한국어를 공부해요.'));
  r = check('저는 밥을 먹다.');
  assert.ok(r.issues.some(x => x.after === '저는 밥을 먹어요.'));
  r = check('안먹어요');
  assert.equal(r.normalized, '안 먹어요');
  assert.ok(r.issues.some(x => x.title === 'Үг хоорондын зай'));
});

test('sentence coach avoids splitting 안녕하세요 and explains its limits for empty input', () => {
  const r = ko.analyzeSentence('안녕하세요');
  assert.equal(r.normalized, '안녕하세요');
  assert.ok(!r.issues.some(x => x.after === '안 녕하세요'));
  const empty = ko.analyzeSentence('   ');
  assert.equal(empty.count, 0);
  assert.match(empty.issues[0].title, /Эхлээд/);
});

test('sentence coach is exposed in the Korean practice hub and saves its draft', () => {
  const js = read('js/korean.js');
  assert.match(js, /function sentenceCoach\(\)/);
  assert.match(js, /coach:sentenceCoach/);
  assert.match(js, /KEYS=\[[^\]]*'coach'/);
  assert.match(js, /Өөрийн өгүүлбэрээ шалгая/);
  assert.match(js, /дүрэмд суурилсан/);
});

test('beginner guide tables are rectangular', () => {
  const d = JSON.parse(read('data/korean.json'));
  assert.ok(d.guide.length >= 8);
  for (const g of d.guide) for (const b of g.b) if (b.rows) for (const r of b.rows) assert.equal(r.length, b.head.length, g.t);
});
