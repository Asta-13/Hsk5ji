// node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('JS файлууд синтакс алдаагүй', () => {
  for (const f of ['js/app.js', 'js/loader.js', 'js/hanzi.js', 'sw.js']) {
    assert.doesNotThrow(() => new vm.Script(read(f), { filename: f }), f);
  }
});

test('esc() HTML тэмдэгтүүдийг escape хийнэ', () => {
  const m = read('js/app.js').match(/function esc\(s\)\{[^\n]*\}/);
  assert.ok(m, 'esc() олдсонгүй');
  const esc = new vm.Script('(' + m[0].replace('function esc', 'function') + ')').runInNewContext();
  assert.equal(esc('<img src=x onerror="a()">'), '&lt;img src=x onerror=&quot;a()&quot;&gt;');
  assert.equal(esc(null), '');
  assert.equal(esc("O'Neil & Co"), 'O&#39;Neil &amp; Co');
});

test('чат дахь nick нь esc() хийгдэж байна (XSS regression)', () => {
  const s = read('js/app.js');
  assert.doesNotMatch(s, /hzBot\(HT\('st_(hi|thanks)',\{n:nick\}\)/);
  assert.doesNotMatch(s, /hzBot\(nick\?T\(g,\{n:nick\}\)/);
});

test('data/hsk-words.json: HSK 1-6 түвшин, "үг|пиньинь" хэлбэр', () => {
  const d = JSON.parse(read('data/hsk-words.json'));
  for (const lv of ['1', '2', '3', '4', '5']) assert.ok(d[lv], 'HSK ' + lv);
  for (const lv of Object.keys(d)) {
    const items = d[lv].split(',');
    assert.ok(items.length > 50, `HSK ${lv} хэт цөөн үгтэй`);
    for (const it of items.slice(0, 200)) assert.match(it, /^.+\|.+$/, `HSK ${lv}: ${it}`);
  }
});

test('data/book-words.json: мөр бүр 8 талбартай, үг/пиньинь хоосон биш', () => {
  const rows = JSON.parse(read('data/book-words.json')).w;
  assert.ok(rows.length > 1000);
  for (const r of rows) {
    assert.equal(r.length, 8, JSON.stringify(r));
    assert.ok(r[0] && r[1], JSON.stringify(r));
  }
});

test('sw.js VER кодын хэштэй таарч байна', () => {
  assert.doesNotThrow(() =>
    execFileSync('node', ['scripts/sw-version.mjs', '--check'], { cwd: new URL('..', import.meta.url), stdio: 'pipe' }));
});

test('js/app.js нь src/app/*.js-ээс угсарсан үр дүнтэй байтаар таарна', () => {
  assert.doesNotThrow(() =>
    execFileSync('node', ['scripts/build-app.mjs', '--check'], { cwd: new URL('..', import.meta.url), stdio: 'pipe' }));
});

test('data/measure-words.json: хэмжих үг бүр тодорхойлогдсон, жишээ бүр бүрэн', () => {
  const d = JSON.parse(read('data/measure-words.json'));
  const ms = Object.keys(d.measures);
  assert.ok(ms.length >= 20 && d.items.length >= 80);
  for (const m of ms) assert.ok(d.measures[m].p && d.measures[m].mn && d.measures[m].en, m);
  const seen = new Set();
  for (const it of d.items) {
    assert.ok(it.length >= 5 && it.slice(0, 5).every(Boolean), JSON.stringify(it));
    assert.ok(d.measures[it[4]], 'тодорхойлоогүй хэмжих үг: ' + it[4]);
    assert.ok(!seen.has(it[0]), 'давхардсан: ' + it[0]);
    seen.add(it[0]);
  }
  for (const m of ms) assert.ok(d.items.some((it) => it[4] === m), 'жишээгүй хэмжих үг: ' + m);
});

test('js/measure-words.js синтакс алдаагүй, sw.js-д бүртгэлтэй', () => {
  assert.doesNotThrow(() => new vm.Script(read('js/measure-words.js'), { filename: 'js/measure-words.js' }));
  const sw = read('sw.js');
  assert.match(sw, /js\/measure-words\.js/);
  assert.match(sw, /data\/measure-words\.json/);
  assert.match(read('index.html'), /id="measureCard"/);
});

test('data/confusables.json: сонголт бүрт зөв хариулт байна, хоосон зай нэг', () => {
  const d = JSON.parse(read('data/confusables.json'));
  const gs = Object.keys(d.groups);
  assert.ok(gs.length >= 15 && d.items.length >= 40);
  for (const g of gs) {
    assert.ok(d.groups[g].t && d.groups[g].mn && d.groups[g].en, g);
    assert.ok(d.items.some((it) => it[0] === g), 'жишээгүй бүлэг: ' + g);
  }
  for (const it of d.items) {
    const [g, s, opts, ans, mn, en, alt] = it;
    assert.ok(d.groups[g], g);
    assert.equal(s.split('＿').length - 1, 1, s);
    assert.ok(opts.length >= 2 && new Set(opts).size === opts.length, s);
    assert.ok(opts.includes(ans), s);
    for (const a of alt || []) assert.ok(opts.includes(a) && a !== ans, s);
    assert.ok(mn && en, s);
  }
});

test('шинэ картуудын JS: синтакс, sw.js бүртгэл, апп-ын глобал data-* handler-тэй зөрчилгүй', () => {
  const sw = read('sw.js'), html = read('index.html');
  for (const f of ['measure-words', 'confusables', 'exam-goal']) {
    const src = read(`js/${f}.js`);
    assert.doesNotThrow(() => new vm.Script(src, { filename: f }));
    assert.match(sw, new RegExp(`js/${f}\\.js`));
    assert.match(html, new RegExp(`js/${f}\\.js`));
    // app.js нь [data-opt] / [data-clear]-ийг document түвшинд барьдаг тул ашиглахгүй
    assert.doesNotMatch(src, /data-(opt|clear|next|start)\b/, f);
  }
  assert.match(sw, /data\/confusables\.json/);
  for (const id of ['confusableCard', 'examGoalCard']) assert.match(html, new RegExp(`id="${id}"`));
});
