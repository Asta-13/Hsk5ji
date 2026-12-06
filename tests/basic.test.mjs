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


test('Neo UI нь тоглоомын цэс, story уншлага болон жижиг дэлгэцийн зохион байгуулалттай', () => {
  const ui = read('css/neo-ui.css');
  assert.match(ui, /#plMenu\s*\{[\s\S]*grid-template-columns/);
  assert.match(ui, /#plMenu>\[data-game\]/);
  assert.match(ui, /\.story-list\s*\{/);
  assert.match(ui, /@media\(max-width:520px\)/);
  assert.match(ui, /@media\(prefers-reduced-motion:reduce\)/);
});


test('navigation: grouped menu, URL history, keyboard flow and reduced-motion transition', () => {
  const shell = read('js/shell-enhancements.js');
  const ui = read('css/neo-ui.css');
  assert.match(shell, /navGroups\s*=\s*\[/);
  assert.match(shell, /history\[replace\?'replaceState':'pushState'\]/);
  assert.match(shell, /addEventListener\('popstate',applyRoute\)/);
  assert.match(shell, /routeTabObserver/);
  assert.match(shell, /ArrowDown/);
  assert.match(shell, /Focus stays inside the modal menu/);
  assert.match(ui, /\.menu-group-title/);
  assert.match(ui, /\.pane\.nav-enter/);
  assert.match(ui, /prefers-reduced-motion:reduce\)\{\.pane\.nav-enter/);
});


test('navigation group labels support all four app languages', () => {
  const shell = read('js/shell-enhancements.js');
  for (const label of ['СУРАХ','ДАСГАЛ','LEARN','PRACTICE','ОБУЧЕНИЕ','ПРАКТИКА','学習','練習']) {
    assert.ok(shell.includes(label), 'Missing navigation label: ' + label);
  }
});


test('story vocabulary can be saved into the personal word list and SRS', () => {
  const games = read('src/app/09-practice-games.js');
  assert.match(games, /data-story-save=/);
  assert.match(games, /function storySaveWord\(h\)/);
  assert.match(games, /addWord\(v\.h,v\.p,v\.m,'',TODAY,level\)/);
  assert.match(games, /syncSummary\(TODAY\)/);
  assert.match(games, /wordsArr\(\)\.some\(function\(w\)\{return w\.h===h\}\)/);
  assert.match(games, /data-story-save/);
  assert.match(games, /closest\('\[data-story-save\]'\)\)\)\{storySaveWord/);
});


test('story vocabulary save button reflects existing personal words', () => {
  const games = read('src/app/09-practice-games.js');
  assert.match(games, /saved\?T\('myWords'\):T\('addBtn'\)/);
  assert.match(games, /saved\?'disabled':''/);
});


test('game results offer one-tap practice for missed words', () => {
  const games = read('src/app/09-practice-games.js');
  assert.match(games, /data-wrong-practice/);
  assert.match(games, /WRONG=\(a\|\|\[\]\)\.slice\(0,12\)/);
  assert.match(games, /startGame\('mean',retry,'play'\)/);
  assert.match(games, /T\('lsPractice'\)/);
});


test('missed-word retry is hidden when a game has no mistakes', () => {
  const games = read('src/app/09-practice-games.js');
  assert.match(games, /if\(!WRONG\.length\)\{el\.hidden=true;return\}/);
  assert.match(games, /WRONG\.map\(function\(q\)/);
});


test('media first-open: static catalogs load in parallel and cloud media does not block them', () => {
  const media = read('src/app/06-patterns-media-premium.js');
  assert.match(media, /Promise\.all\(fl\.map/);
  assert.match(media, /remoteLoading/);
  assert.match(media, /Cloud media is non-blocking/);
  assert.match(media, /MED\.items=out/);
});

test('service worker serves cached book and media metadata before background refresh', () => {
  const sw = read('sw.js');
  assert.match(sw, /var update=fetch\(r,\{cache:'no-store'\}\)/);
  assert.match(sw, /if\(hit\)\{e\.waitUntil\(update\.catch/);
  assert.ok(sw.includes('books') && sw.includes('media-auto') && sw.includes('var update=fetch'));
});


test('book reader keeps page images lazy and preloads only adjacent pages', () => {
  const books = read('src/app/05-hsk-dict-books.js');
  assert.match(books, /loading="lazy" decoding="async"/);
  assert.match(books, /\[1,-1\]\.forEach/);
});
