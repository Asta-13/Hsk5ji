import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const json = (path) => JSON.parse(read(path));

test('all HSK 1-6 core vocabulary rows resolve to a Mongolian meaning', () => {
  const words = json('data/hsk-words.json');
  const raw = json('data/hsk-mongolian.json');
  const dict = new Map(raw.split('|').map((entry) => {
    const i = entry.indexOf('=');
    return [entry.slice(0, i), entry.slice(i + 1)];
  }));
  let total = 0;
  for (let level = 1; level <= 6; level++) {
    const rows = words[level].split(',').map((entry) => entry.split('|'));
    assert.ok(rows.length > 0, 'HSK ' + level + ' vocabulary must not be empty');
    for (const [hanzi, pinyin] of rows) {
      assert.ok(hanzi && pinyin, 'HSK ' + level + ' row must include hanzi and pinyin');
      assert.ok(dict.get(hanzi), 'Missing Mongolian meaning for HSK ' + level + ': ' + hanzi);
      total++;
    }
  }
  assert.equal(total, 7432);
});

test('HSK4 official vocabulary and HSK5 official batch have Mongolian meanings', () => {
  const hsk4 = json('data/hsk4-official-vocab.json');
  const hsk5 = json('data/hsk5-official-vocab-batch1.json');
  assert.equal(hsk4.length, 1000);
  assert.equal(hsk5.entries.length, 320);
  assert.ok(hsk4.every((row) => row.translation && row.translation.trim()));
  assert.ok(hsk5.entries.every((row) => row.mn && row.mn.trim() && row.pinyin));
  const hsk6 = json('data/hsk6-extension-verified.json');
  assert.equal(hsk6.entries.length, 18);
  assert.ok(hsk6.entries.every((row) => row.mn && row.mn.trim()));
  const dictionary = new Set(json('data/hsk-mongolian.json').split('|').map((entry) => entry.slice(0, entry.indexOf('='))));
  assert.ok(hsk4.every((row) => dictionary.has(row.word)));
});

test('HSK5 practice page loads the full level-five core list and official entries', () => {
  const source = read('js/hsk5.js');
  assert.match(source, /'hsk5-official-vocab-batch1\\.json'/);
  assert.ok(source.includes('officialWords.forEach(function(x){if(x&&x.word)addHsk5Word'));
  assert.ok(source.includes("d[1]&&d[1]['5']"));
  assert.ok(source.includes("var py=String(p||'').replace(/\\\\s+/g,'').toLowerCase(),id=h+'|'+py"));
  assert.ok(source.includes('var example=w.example&&w.exampleMn?'));
  assert.match(source, /D\\.ex=d\\[3\\]/);
  assert.ok(source.includes("id:id"));
  assert.ok(source.includes('S.review[wordKey]'));
  const homographs = json('data/hsk5-official-vocab-batch1.json').entries.filter((row) => row.word === '处');
  assert.deepEqual(homographs.map((row) => row.pinyin), ['chǔ', 'chù']);
});

test('polysemous HSK5 translations and example sentences agree', () => {
  const hsk5 = json('data/hsk5-official-vocab-batch1.json').entries;
  const byWord = Object.fromEntries(hsk5.map((row) => [row.word, row]));
  const examples = json('data/examples.json');
  assert.match(byWord['才'].mn, /авьяас|чадвар/);
  assert.match(byWord['才'].mn, /дөнгөж|зөвхөн/);
  assert.equal(byWord['当'].pinyin, 'dāng');
  assert.match(examples['当'][0], /当老师/);
  assert.equal(byWord['倒'].pinyin, 'dǎo');
  assert.match(byWord['倒'].example, /树倒了/);
  assert.match(byWord['倒'].exampleMn, /мод унажээ/);
  assert.match(examples['倒'][0], /倒杯水/);
  const dict = new Map(json('data/hsk-mongolian.json').split('|').map((entry) => { const i = entry.indexOf('='); return [entry.slice(0, i), entry.slice(i + 1)]; }));
  assert.match(dict.get('倒'), /dǎo: унах, хөмрөх/);
  assert.match(dict.get('倒'), /dào: асгах, юүлэх/);
  assert.match(dict.get('度'), /градус; хэмжээ, зэрэг/);
  assert.doesNotMatch(dict.get('度'), /амралтаа өнгөрүүлэх/);
  assert.match(dict.get('处'), /chǔ:.*харьцах/);
  assert.match(dict.get('处'), /chù: газар, байр/);
  assert.match(byWord['别'].mn, /битгий/);
});


test('HSK5 legacy meanings align with verified official entries when word and pinyin match', () => {
  const core = new Map(json('data/hsk-words.json')['5'].split(',').map((entry) => { const [word, pinyin] = entry.split('|'); return [word, pinyin]; }));
  const dict = new Map(json('data/hsk-mongolian.json').split('|').map((entry) => { const i = entry.indexOf('='); return [entry.slice(0, i), entry.slice(i + 1)]; }));
  const verified = json('data/hsk5-official-vocab-batch1.json').entries.filter((row) => core.get(row.word) === row.pinyin && !/[：:]/.test(row.word));
  assert.equal(verified.length, 78);
  for (const row of verified) assert.equal(dict.get(row.word), row.mn, 'HSK5 meaning mismatch: ' + row.word);
});

test('adaptive flashcards prefer curated word-specific meanings over generic dictionary senses', () => {
  const source = read('src/app/04-words-srs-community-admin.js');
  assert.match(source, /function h5qMean\(w\)\{var c=h5qContext\(w\);return\(c&&c\.meaning\)\|\|w\.m\|\|hM\(w\.h\)\|\|''\}/);
});

test('adaptive HSK4/HSK5 multiple-choice options always retain the correct answer', () => {
  const source = read('src/app/04-words-srs-community-admin.js');
  const start = source.indexOf('function h5qUniqueOptions(correct,candidates){');
  assert.notEqual(start, -1, 'h5qUniqueOptions helper must exist');
  const end = source.indexOf('\n  }', start);
  assert.notEqual(end, -1, 'h5qUniqueOptions helper must close');
  const helper = source.slice(start, end + 4);
  const pick = new Function('h5qPick', helper + '; return h5qUniqueOptions;');
  const deterministicPick = (items, count) => items.slice().reverse().slice(0, count);
  const options = pick(deterministicPick)('баавгай', [
    'бөөлжих, гаргах', 'хонхны дуу, хонхны чимээ',
    'арай л ..., бараг', 'эрвээхэй', 'баавгай', 'эрвээхэй'
  ]);
  assert.equal(options.length, 4);
  assert.ok(options.includes('баавгай'), 'correct meaning must never be shuffled out');
  assert.equal(new Set(options).size, options.length, 'answer options must be unique');
  assert.equal(options.filter((x) => x === 'баавгай').length, 1);
});

test('HSK5 study pool contains only level-five words plus official level-five batch entries', () => {
  const levels = json('data/hsk-words.json');
  const parse = (value) => value.split(',').map((entry) => entry.slice(0, entry.lastIndexOf('|')));
  const lower = new Set(['1', '2', '3', '4'].flatMap((level) => parse(levels[level])));
  const core5 = parse(levels['5']);
  assert.equal(core5.length, 1327);
  assert.equal(core5.filter((word) => lower.has(word)).length, 0, 'core HSK5 must not contain HSK1–4 words');
  const official = json('data/hsk5-official-vocab-batch1.json').entries;
  assert.equal(official.length, 320);
  const combined = new Set(core5.concat(official.map((entry) => entry.word)));
  assert.equal(combined.size, 1566, 'combined HSK5 headword pool must deduplicate official/core overlaps');
  const key = (word, pinyin) => word + '|' + String(pinyin || '').replace(/\\s+/g, '').toLowerCase();
  const lexicalEntries = new Set(core5.map((word) => { const row = levels['5'].split(',').find((entry) => entry.startsWith(word + '|')); return key(word, row.slice(row.lastIndexOf('|') + 1)); }).concat(official.map((entry) => key(entry.word, entry.pinyin))));
  assert.equal(lexicalEntries.size, 1569, 'distinct official homograph readings must remain separate entries');
  for (const entry of official) assert.ok(combined.has(entry.word), 'missing official HSK5 word: ' + entry.word);
  const page = read('js/hsk5.js');
  assert.doesNotMatch(page, /hsk5-words30\.json/, 'legacy mixed-level list must not feed HSK5 study');
  assert.match(page, /d\[1\]\s*&&\s*d\[1\]\['5'\]/, 'HSK5 page must use the level-five core list');
});

test('adaptive HSK5 shuffle completes the current cycle before repeating words', () => {
  const source = read('src/app/04-words-srs-community-admin.js');
  const start = source.indexOf('function h5qNextBatch(pool,seen,limit){');
  assert.notEqual(start, -1, 'shuffle-cycle helper must exist');
  const end = source.indexOf('\n  }', start);
  assert.notEqual(end, -1, 'shuffle-cycle helper must close');
  const helper = source.slice(start, end + 4);
  const pick = new Function('h5qPick', helper + '; return h5qNextBatch;');
  const nextBatch = pick((items, count) => items.slice(0, count));
  const pool = [{h:'甲'}, {h:'乙'}, {h:'丙'}, {h:'丁'}, {h:'戊'}];
  let seen = {};
  const first = nextBatch(pool, seen, 3);
  assert.equal(first.items.length, 3);
  assert.equal(first.reset, false);
  first.items.forEach((item) => { first.seen[item.h] = 1; });
  const second = nextBatch(pool, first.seen, 3);
  assert.deepEqual(second.items.map((item) => item.h), ['丁', '戊']);
  assert.equal(second.reset, false, 'last partial batch must not recycle seen words');
  second.items.forEach((item) => { second.seen[item.h] = 1; });
  const third = nextBatch(pool, second.seen, 3);
  assert.equal(third.reset, true, 'only an exhausted pool may begin a new shuffle cycle');
  assert.deepEqual(third.items.map((item) => item.h), ['甲', '乙', '丙']);
});
