// node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('JS файлууд синтакс алдаагүй', () => {
  for (const f of ['js/app.js', 'js/loader.js', 'js/hanzi.js', 'js/shell-enhancements.js', 'sw.js']) {
    assert.doesNotThrow(() => new vm.Script(read(f), { filename: f }), f);
  }
});

test('Hanzi collection search supports multiple terms separated by spaces, commas and newlines', () => {
  const src = read('js/hanzi-collection.js');
  const m = src.match(/function searchTerms\(q\)\{[\s\S]*?\n  \}/);
  assert.ok(m, 'searchTerms() олдсонгүй');
  const fn = new vm.Script('(' + m[0].replace('function searchTerms', 'function') + ')').runInNewContext();
  assert.deepEqual(Array.from(fn('你好, 谢谢\n再见；朋友')), ['你好', '谢谢', '再见', '朋友']);
  assert.deepEqual(Array.from(fn('hello hello, world')), ['hello', 'world']);
  assert.deepEqual(Array.from(fn('我今天想去学校。')), ['我今天想去学校。']);
  assert.match(src, /terms\.forEach\(function\(term,ti\)/, 'Олон хайлтын үгийг тус бүрээр хайхгүй байна');
  assert.match(src, /found\[id\]/, 'Давхардсан үр дүнг нэгтгэхгүй байна');
  assert.match(src, /var phrase=src\.filter/, 'Бүтэн өгүүлбэрээр эхэлж хайхгүй байна');
  assert.match(src, /if\(q&&phrase\.length\)/, 'Бүтэн өгүүлбэрийн үр дүнг давуу эрэмбэлэхгүй байна');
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

test('sw.js contains a versioned cache key; exact source hash is checked by the push workflow', () => {
  assert.match(read('sw.js'), /var VER='hsk-[a-f0-9]{8}'/);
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
  for (const f of ['measure-words', 'confusables', 'exam-goal', 'today-lite', 'placement']) {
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
  assert.match(shell, /history\.pushState/);
  assert.match(shell, /history\.replaceState/);
  assert.match(shell, /hskNavIndex/);
  assert.match(shell, /navBackBtn/);
  assert.match(shell, /routeIndex>0/);
  assert.match(shell, /display-mode: standalone/);
  assert.match(shell, /routeHistory=\['today'\]/);
  assert.match(shell, /addEventListener\('popstate',applyRoute\)/);
  assert.match(shell, /routeTabObserver/);
  assert.match(shell, /ArrowDown/);
  assert.match(shell, /Focus stays inside the modal menu/);
  assert.match(ui, /\.menu-group-title/);
  assert.match(ui, /\.pane\.nav-enter/);
  assert.match(ui, /prefers-reduced-motion:reduce\)\{\.pane\.nav-enter/);
});



test('navigation listeners initialize once at startup, not inside a keydown callback', () => {
  const shell = read('js/shell-enhancements.js');
  const keydown = shell.indexOf("document.addEventListener('keydown',function(e){");
  const routeInit = shell.indexOf("/* URL-backed navigation: each in-app tab is a real history entry.");
  assert.ok(keydown >= 0 && routeInit > keydown, 'keyboard and route handlers exist in expected order');
  const close = shell.indexOf('  });', keydown);
  assert.ok(close >= 0 && close < routeInit, 'keyboard shortcut listener must close before route observers are registered');
  assert.match(shell.slice(routeInit), /new MutationObserver/);
  assert.match(shell.slice(routeInit), /addEventListener\('popstate',applyRoute\)/);
  assert.match(shell.slice(routeInit), /function initializeRoute\(\)/);
  assert.match(shell.slice(routeInit), /writeRoute\(id,true\)/);
});


test('HSK4 internal navigation updates the active visible tab button', () => {
  const html = read('hsk4.html');
  const js = read('js/hsk4.js');
  assert.match(html, /<nav class="h4-tabs"/);
  assert.match(js, /querySelectorAll\('\.h4-tabs \[data-tab\]'\)/);
  assert.doesNotMatch(js, /querySelectorAll\('\.h4-nav \[data-tab\]'\)/);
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

test('shell-enhancements.js: $ нэг элемент буцаадаг тул .forEach-ийг зөвхөн $$-тай хэрэглэнэ', () => {
  const src = read('js/shell-enhancements.js');
  assert.doesNotMatch(src, /(^|[^$])\$\([^)]*\)\.(forEach|map|filter|some|every)\b/m);
});

test('game UI: мэдэгдэл хариултыг таглахгүй, асуултын шилжилт reduced-motion-ийг хүндэтгэнэ', () => {
  const ui = read('css/neo-ui.css');
  assert.match(ui, /body:has\(#plGame:not\(\[hidden\]\)\) \.hzbox,\s*body:has\(#storyView:not\(\[hidden\]\)\) \.hzbox\{[^}]*bottom:auto;top:calc\(/);
  assert.match(ui, /@keyframes plQIn/);
  // :where() нь .gpop/.gshake-ийн хөдөлгөөнийг дарахгүй байх нөхцөл
  assert.match(ui, /:where\(#plOpts\)>\*\{animation:plQIn/);
  assert.doesNotMatch(ui, /(^|[^(])#plOpts>\*\{animation/m);
  assert.match(ui, /prefers-reduced-motion:reduce\)\{[^}]*:where\(#plPrompt\)>\*[^}]*animation:none/);
});

test('PWA икон нь Ханзи багш, apple-touch тусдаа, today-lite/placement бүртгэлтэй', () => {
  const html = read('index.html'), sw = read('sw.js'), man = JSON.parse(read('manifest.json'));
  assert.match(html, /rel="apple-touch-icon" href="apple-touch-icon\.png"/);
  assert.match(sw, /apple-touch-icon\.png/);
  assert.ok(man.icons.some(i => /maskable/.test(i.purpose || '')));
  for (const f of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']) assert.ok(existsSync(f), f);
  assert.match(read('js/today-lite.js'), /data-golearn/);
  assert.match(read('js/placement.js'), /#obLv \[data-l=/);
});

test('зурж хайх: CC-CEDICT нөөц, зураасны дараалал автоматаар, жишээ өгүүлбэр нэмэгдсэн', () => {
  const hw = read('js/hw-lite.js'), app = read('src/app/10-hsk-test-classes.js');
  assert.match(hw, /animateCharacter\(\{onComplete/);
  assert.match(hw, /strokes:strokes/);
  assert.match(app, /id="hwDict"/);
  assert.match(app, /cdLoad\(first\)/);
  const ex = JSON.parse(read('data/examples.json'));
  for (const w of ['好多', '白菜', '做客', '电子邮件']) {
    assert.ok(Array.isArray(ex[w]) && ex[w][0].includes(w) && ex[w][1], w);
  }
  assert.ok(Object.keys(ex).length >= 3100);
});

test('Номын OCR: давхарга app.js дотор, ocr.json бүтэцтэй, library.json холбогдсон', () => {
  const app = read('js/app.js');
  const iife = app.lastIndexOf('})();');
  assert.ok(app.indexOf('function ocrAttach') > 0 && app.indexOf('function ocrAttach') < iife, 'ocr функц IIFE-ийн дотор байх ёстой');
  assert.match(app, /ocrSearchHtml\(o,v\)/);
  const lib = JSON.parse(read('data/books/library.json'));
  const b = lib.books.find((x) => x.ocr);
  assert.ok(b, 'ocr-тай ном');
  const o = JSON.parse(read(b.ocr));
  assert.equal(o.n, b.pages.count);
  const lines = o.pages['30'];
  assert.ok(lines.length > 10 && lines.every((l) => l.length === 5 && /[㐀-鿿]/.test(l[4])));
  assert.match(read('tools/ocr_book.py'), /chi_sim/);
});

test('hanzi card collection is wired in', () => {
  const js = read('js/hanzi-collection.js');
  const css = read('css/hanzi-collection.css');
  assert.match(read('index.html'), /js\/hanzi-collection\.js/);
  assert.match(read('index.html'), /css\/hanzi-collection\.css/);
  assert.match(read('sw.js'), /hanzi-collection\.js/);
  assert.match(read('sw.js'), /hanzi-collection\.css/);
  assert.match(js, /window\.HanziCollection/);
  assert.match(css, /\.hzcard/);
  // must not reuse the legacy global .hzc modal class from style.css
  assert.doesNotMatch(css, /\.hzc[\s{,.:]/);
});

test('hanzi collection has word mode', () => {
  const js = read('js/hanzi-collection.js');
  assert.match(js, /data-hzm/);
  assert.match(js, /backW/);
  assert.match(read('css/hanzi-collection.css'), /\.hzcard\.word/);
});

test('footbar search opens hanzi collection and old bank is hidden from menu', () => {
  const js = read('js/hanzi-collection.js');
  assert.match(js, /HIDE_OLD_BANK=true/);
  assert.match(js, /gsForm/);
  assert.match(js, /stopImmediatePropagation/);
  assert.match(js, /window\.HanziCollection=\{[^}]*open:open[^}]*search:search[^}]*\}/);
  assert.match(js, /normalize\('NFD'\)/);
  assert.match(read('css/hanzi-collection.css'), /hzcIn/);
});

test('hanzi collection opens above the book reader without closing it', () => {
  const js = read('js/hanzi-collection.js');
  assert.match(js, /classList\.contains\('rdq'\)/);
  assert.match(js, /\.rdrow/);
  assert.match(js, /prevOv/);
  assert.match(read('css/hanzi-collection.css'), /\.hzc-view\{position:fixed;inset:0;z-index:400/);
});

test('hanzi collection has stacked page navigation, back, menu and styled reader search', () => {
  const js = read('js/hanzi-collection.js');
  const css = read('css/hanzi-collection.css');
  assert.match(js, /data-hzb/);
  assert.match(js, /function backNav/);
  assert.match(js, /data-hzmenu/);
  assert.match(js, /data-hzw/);
  assert.match(css, /\.hzd-card\[data-depth/);
  assert.match(css, /\.rdsrch\{/);
});

test('browser OCR tool and PDF reader OCR convention exist', () => {
  const t = read('tools/ocr.html');
  assert.match(t, /tesseract\.js@5\.1\.1/);
  assert.match(t, /chi_sim/);
  assert.match(t, /createScheduler/);
  const app = read('js/app.js');
  assert.match(app, /data\/books\/ocr\//);
  assert.match(app, /o\.__off/);
});

test('hanzi collection is windowed and draw-search shows cards', () => {
  const js = read('js/hanzi-collection.js');
  assert.match(js, /function renderWin/);
  assert.match(js, /function peek/);
  assert.doesNotMatch(js, /function more\(/);
  assert.match(read('js/hw-lite.js'), /HanziCollection\.peek/);
  assert.match(read('css/hanzi-collection.css'), /#hwCards/);
});

test('draw-search candidates show pinyin and meaning', () => {
  assert.match(read('js/hanzi-collection.js'), /meta:meta/);
  assert.match(read('js/hw-lite.js'), /HanziCollection\.meta/);
  assert.match(read('css/hanzi-collection.css'), /hzq-cand/);
});

test('hanzi collection: CEDICT fallback + reader input fix', () => {
  const js = read('js/hanzi-collection.js'), css = read('css/hanzi-collection.css');
  assert.match(js, /function dictFill/);
  assert.match(js, /data\/cd\//);
  assert.match(css, /\.rdsrch input\.rdq/);
  assert.match(css, /\.hzc-dict/);
});

test('cedict mongolian glosses', () => {
  const j = JSON.parse(read('data/cedict-mn.json'));
  assert.ok(Object.keys(j).length > 1000);
  assert.match(read('js/hanzi-collection.js'), /cedict-mn\.json/);
});


test('PWA manifest colors match the app shell and all shortcut icons exist', () => {
  const manifest = JSON.parse(read('manifest.json'));
  const html = read('index.html');
  const theme = html.match(/<meta name="theme-color" content="([^"]+)"/);
  assert.ok(theme, 'index.html theme-color meta exists');
  assert.equal(manifest.theme_color, theme[1], 'installed app theme must match browser theme');
  assert.equal(manifest.background_color, theme[1], 'installed splash background must match app shell');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.lang, 'mn');
  assert.equal(manifest.scope, './');
  for (const icon of manifest.icons) assert.ok(existsSync(icon.src), 'missing manifest icon: ' + icon.src);
  assert.equal(manifest.start_url, './index.html#today');
  assert.equal(manifest.launch_handler.client_mode, 'navigate-existing');
  assert.equal(manifest.shortcuts.length, 4, 'Android launchers support up to four app shortcuts');
  for (const shortcut of manifest.shortcuts || []) {
    assert.match(shortcut.url, /^\.\/(index\.html#(today|cards)|(korean|games)\.html)$/u, 'shortcut must stay inside the app scope');
    for (const icon of shortcut.icons || []) assert.ok(existsSync(icon.src), 'missing shortcut icon: ' + icon.src);
  }
  const twa = JSON.parse(read('android/twa-manifest.json'));
  assert.equal(twa.startUrl, '/Hsk5ji/index.html#today');
  assert.equal(twa.launchHandlerClientMode, 'navigate-existing');
  assert.equal(twa.shortcuts.length, 4);
  assert.equal(twa.themeColor, theme[1]);
  for (const shortcut of twa.shortcuts) {
    assert.ok(shortcut.url.startsWith('/Hsk5ji/'), 'TWA shortcut must stay inside the app scope');
    assert.ok(shortcut.chosenIconUrl.startsWith('https://asta-13.github.io/Hsk5ji/'));
  }
});


test('HSK4 tabs support accessible tab semantics, keyboard navigation and URL history', () => {
  const html = read('hsk4.html');
  const js = read('js/hsk4.js');
  assert.match(html, /role="tablist"/);
  assert.match(html, /role="tab" aria-controls="box"/);
  assert.match(html, /role="tabpanel" aria-labelledby="tab-word"/);
  assert.match(js, /function validTab\(id\)/);
  assert.match(js, /ArrowRight/);
  assert.match(js, /ArrowLeft/);
  assert.match(js, /e\.key==='Home'/);
  assert.match(js, /e\.key==='End'/);
  assert.match(js, /history\.pushState/);
  assert.match(js, /addEventListener\('popstate',applyHash\)/);
  assert.match(js, /setAttribute\('aria-selected',String\(active\)\)/);
});

test('HSK4 practice shows safe empty states when word or grammar datasets are empty', () => {
  const js = read('js/hsk4.js');
  assert.match(js, /if\(!WORDS\.length\)/);
  assert.match(js, /if\(!GRAM\.length\)/);
});


test('first ten beginner lessons include accurate structure and contextual sentence examples', () => {
  const lessons = JSON.parse(read('data/course-lessons.json'));
  const translations = JSON.parse(read('data/course-translations.json'));
  const source = read('src/app/11-pinyin-and-init.js');
  const app = read('js/app.js');
  assert.ok(lessons.length >= 10);
  for (const lesson of lessons.slice(0, 10)) {
    assert.ok(lesson.t && lesson.n && Array.isArray(lesson.i) && lesson.i.length >= 4, lesson.t);
    assert.ok(Array.isArray(lesson.e) && lesson.e.length >= 2, lesson.t + ' examples');
    for (const [hanzi, pinyin, meaning] of lesson.e) {
      assert.ok(/[\u3400-\u9fff]/u.test(hanzi), hanzi);
      assert.ok(/[a-zāáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜü]/i.test(pinyin), pinyin);
      assert.ok(meaning && Array.isArray(translations[meaning]) && translations[meaning].length === 3, meaning);
    }
    for (const key of [lesson.t, lesson.n, ...lesson.i.map(x => x[2])]) {
      assert.ok(Array.isArray(translations[key]) && translations[key].length === 3, 'missing course translation: ' + key);
    }
  }
  assert.match(source, /lesson-examples/);
  assert.match(source, /data-speak=/);
  assert.match(app, /lesson-examples/);
  assert.match(read('css/neo-ui.css'), /\.lesson-example-hanzi/);
});

test('beginner lesson notes teach third-tone sandhi, aspirated initials, ü spelling and 两 vs 二', () => {
  const lessons = JSON.parse(read('data/course-lessons.json'));
  assert.match(lessons[0].n, /nǐ hǎo → ní hǎo/);
  assert.match(lessons[1].n, / амьсгал/);
  assert.match(lessons[2].n, /ju, qu, xu/);
  assert.match(lessons[3].n, /两个人/);
  assert.match(lessons[9].n, /外公\/外婆/);
});


test('beginner sentence examples expose the shared speech action next to the Hanzi', () => {
  const source = read('src/app/11-pinyin-and-init.js');
  assert.match(source, /lesson-example-main/);
  assert.match(source, /data-speak=.*esc\(x\[0\]\)/);
  assert.match(source, /lesson-example-pinyin/);
  assert.match(source, /lesson-example-meaning/);
});


test('lessons 11–20 include translated contextual examples and complete vocabulary', () => {
  const lessons = JSON.parse(read('data/course-lessons.json')).slice(10, 20);
  const translations = JSON.parse(read('data/course-translations.json'));
  assert.equal(lessons.length, 10);
  for (const lesson of lessons) {
    assert.ok(lesson.t && lesson.n && lesson.i.length >= 4, lesson.t);
    assert.ok(Array.isArray(lesson.e) && lesson.e.length >= 4, lesson.t + ' examples');
    for (const key of [lesson.t, lesson.n, ...lesson.i.map(x => x[2]), ...lesson.e.map(x => x[2])]) {
      assert.ok(Array.isArray(translations[key]) && translations[key].length === 3, 'missing translation: ' + key);
    }
    const hanzi = new Set(lesson.i.map(x => x[0]));
    assert.equal(hanzi.size, lesson.i.length, 'duplicate Hanzi in ' + lesson.t);
  }
});

test('weather, question particles and restaurant lessons use context-accurate vocabulary', () => {
  const lessons = JSON.parse(read('data/course-lessons.json'));
  const questions = Object.fromEntries(lessons[12].i.map(x => [x[0], x[2]]));
  const weather = Object.fromEntries(lessons[16].i.map(x => [x[0], x[2]]));
  const restaurant = Object.fromEntries(lessons[18].i.map(x => [x[0], x[2]]));
  assert.match(questions['吗'], /тийм\/үгүй/);
  assert.match(questions['呢'], /буцааж асуух/);
  assert.ok(weather['晴天'] && weather['阴天']);
  assert.equal(weather['山'], undefined);
  assert.ok(restaurant['请给我一份菜单']);
});


test('Service Worker checks runtime asset edits on branch pushes and dataset edits sync generated assets on main pushes', () => {
  const versionWorkflow = read('.github/workflows/sw-version-check.yml');
  const syncWorkflow = read('.github/workflows/sync-generated-assets.yml');
  assert.ok(versionWorkflow.includes('  push:'));
  assert.ok(versionWorkflow.includes('paths:'));
  assert.ok(!versionWorkflow.includes('data/*.json'));
  assert.ok(!versionWorkflow.includes('pull_request:'));
  assert.ok(syncWorkflow.includes('  push:'));
  assert.ok(syncWorkflow.includes("'data/*.json'"));
  assert.ok(!syncWorkflow.includes('pull_request:'));
  assert.equal(syncWorkflow.split("'data/*.json'").length - 1, 1);
});


test('lessons 21–30 include translated grammar examples and complete vocabulary', () => {
  const lessons = JSON.parse(read('data/course-lessons.json')).slice(20, 30);
  const translations = JSON.parse(read('data/course-translations.json'));
  assert.equal(lessons.length, 10);
  for (const lesson of lessons) {
    assert.ok(lesson.t && lesson.n && lesson.i.length >= 3, lesson.t);
    assert.ok(Array.isArray(lesson.e) && lesson.e.length >= 4, lesson.t + ' examples');
    for (const key of [lesson.t, lesson.n, ...lesson.i.map(x => x[2]), ...lesson.e.map(x => x[2])]) {
      assert.ok(Array.isArray(translations[key]) && translations[key].length === 3, 'missing translation: ' + key);
    }
  }
});

test('advanced beginner grammar lessons distinguish comparisons, aspect, 把, 被 and 越来越', () => {
  const lessons = JSON.parse(read('data/course-lessons.json'));
  assert.match(lessons[20].n, /比/);
  assert.match(lessons[21].n, /过/);
  assert.match(lessons[22].n, /可以/);
  assert.match(lessons[23].n, /一边/);
  assert.match(lessons[27].n, /把/);
  assert.match(lessons[28].n, /被/);
  assert.match(lessons[29].n, /越来越/);
  assert.ok(lessons[29].e.some(x => x[0] === '你越练习，发音越好。'));
  assert.ok(!lessons[29].i.some(x => x[0] === '他一回家就睡觉'));
});


test('lessons 31–40 include translated contextual examples and complete vocabulary', () => {
  const lessons = JSON.parse(read('data/course-lessons.json')).slice(30, 40);
  const translations = JSON.parse(read('data/course-translations.json'));
  assert.equal(lessons.length, 10);
  for (const lesson of lessons) {
    assert.ok(lesson.t && lesson.n && lesson.i.length >= 3, lesson.t);
    assert.ok(Array.isArray(lesson.e) && lesson.e.length >= 3, lesson.t + ' examples');
    for (const key of [lesson.t, lesson.n, ...lesson.i.map(x => x[2]), ...lesson.e.map(x => x[2])]) {
      assert.ok(Array.isArray(translations[key]) && translations[key].length === 3, 'missing translation: ' + key);
    }
  }
});

test('lessons 31–40 correct key conjunctions, idioms and daily-use phrases', () => {
  const lessons = JSON.parse(read('data/course-lessons.json'));
  assert.match(lessons[30].n, /不但/);
  assert.match(lessons[35].n, /即使/);
  assert.match(lessons[36].n, /恭喜发财/);
  assert.match(lessons[37].n, /тогтсон утгатай/);
  assert.ok(lessons[38].i.some(x => x[0] === '我吃面包，喝牛奶'));
  assert.ok(lessons[39].i.some(x => x[0] === '我可以试穿吗？'));
});


test('daily routine and shopping examples use natural Chinese verbs', () => {
  const lessons = JSON.parse(read('data/course-lessons.json'));
  assert.ok(lessons[38].i.some(x => x[0] === '我吃面包，喝牛奶'));
  assert.ok(lessons[38].e.some(x => x[0] === '我吃面包，喝牛奶。'));
  assert.ok(lessons[39].i.some(x => x[0] === '我可以试穿吗？'));
  assert.match(lessons[38].n, /吃面包/);
  assert.match(lessons[38].n, /喝牛奶/);
});


test('lessons 41–50 include translated travel, phone, health, home and shopping examples', () => {
  const lessons = JSON.parse(read('data/course-lessons.json')).slice(40, 50);
  const translations = JSON.parse(read('data/course-translations.json'));
  assert.equal(lessons.length, 10);
  for (const lesson of lessons) {
    assert.ok(lesson.t && lesson.n && lesson.i.length >= 3, lesson.t);
    assert.ok(Array.isArray(lesson.e) && lesson.e.length >= 3, lesson.t + ' examples');
    for (const key of [lesson.t, lesson.n, ...lesson.i.map(x => x[2]), ...lesson.e.map(x => x[2])]) {
      assert.ok(Array.isArray(translations[key]) && translations[key].length === 3, 'missing translation: ' + key);
    }
  }
});

test('travel, hospitality and work phrases use context-appropriate Mongolian meanings', () => {
  const lessons = JSON.parse(read('data/course-lessons.json'));
  const travel = Object.fromEntries(lessons[40].i.map(x => [x[0], x[2]]));
  const visiting = Object.fromEntries(lessons[43].i.map(x => [x[0], x[2]]));
  const work = Object.fromEntries(lessons[44].i.map(x => [x[0], x[2]]));
  const phone = Object.fromEntries(lessons[49].i.map(x => [x[0], x[2]]));
  assert.match(travel['我坐几路车？'], /автобусаар/);
  assert.match(visiting['慢走'], /болгоомжтой/);
  assert.doesNotMatch(visiting['慢走'], /удаан алх/);
  assert.match(work['这个字怎么读？'], /ханзыг/);
  assert.ok(work['我做完作业了']);
  assert.match(phone['哪里哪里'], /магтаж/);
  assert.ok(phone['加个微信吧']);
});
