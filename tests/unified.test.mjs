import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (p) => readFileSync(p, 'utf8');
test('start page is the front door, deep links stay in the app, and pages are cached', () => {
  assert.match(read('index.html'), /src="js\/front\.js"/);
  assert.match(read('js/front.js'), /!h \|\| h === '#today' \? 'start\.html'/);
  assert.doesNotMatch(read('start.html'), /href="index\.html"/);
  for (const f of ['start.html', 'path.html', 'js/start.js', 'js/path.js', 'js/front.js', 'css/unified.css']) {
    assert.ok(existsSync(f) && read('sw.js').includes("'./" + f + "'"), f);
  }
});

test('study pages share the site menu', () => {
  for (const f of ['hsk4.html', 'hsk5.html', 'hsk5-writing.html', 'sentences.html', 'games.html']) assert.match(read(f), /js\/site-nav\.js/, f);
  assert.match(read('korean.html'), /href="start\.html"/);
});

test('menu pages exist, are cached, and every listed page is a real file', () => {
  for (const f of ['review.html', 'search.html', 'menu.html', 'js/words.js', 'js/review.js', 'js/search.js', 'js/menu.js', 'js/pages.js']) assert.ok(existsSync(f) && read('sw.js').includes("'./" + f + "'"), f);
  for (const m of read('js/pages.js').matchAll(/\['([a-z0-9-]+\.html)(#[a-z]+)?'/g)) assert.ok(existsSync(m[1]), m[1]);
  assert.doesNotMatch(read('js/site-nav.js'), /index\.html#/);
});

test('grammar, dictionary and textbook have their own pages in the new style', () => {
  const pages = read('js/pages.js'), sw = read('sw.js');
  assert.doesNotMatch(pages, /index\.html#(gram|hsk|book)'/);
  for (const n of ['grammar', 'dict', 'book']) {
    assert.match(read(n + '.html'), /class="u"/);
    assert.match(read(n + '.html'), /js\/site-nav\.js/);
    for (const f of [n + '.html', 'js/' + n + '.js']) assert.ok(existsSync(f) && sw.includes("'./" + f + "'"), f);
  }
});

test('every old-app link in the menu is a tab the app opens from the address', () => {
  const app = read('js/app.js');
  for (const m of read('js/pages.js').matchAll(/index\.html#([a-z]+)/g)) assert.ok(app.includes("h==='" + m[1] + "'"), m[1]);
});

test('today and my words read the app data and are linked from the menu', () => {
  for (const n of ['today', 'mywords']) {
    assert.match(read('js/pages.js'), new RegExp(n + '\\.html'));
    for (const f of [n + '.html', 'js/' + n + '.js']) assert.ok(read('sw.js').includes("'./" + f + "'"), f);
  }
  assert.match(read('js/words.js'), /hsk-snap-/);
  assert.match(read('js/review.js'), /HSK\.myWords\(\)/);
});

test('video and news page is in the menu and cached', () => {
  assert.match(read('js/pages.js'), /media\.html/);
  for (const f of ['media.html', 'js/media.js']) assert.ok(read('sw.js').includes("'./" + f + "'"), f);
});

test('group and profile pages replace the old menu links', () => {
  assert.doesNotMatch(read('js/pages.js'), /index\.html#(group|me|media|today|words)'/);
  for (const f of ['group.html', 'js/group.js', 'profile.html', 'js/profile.js']) assert.ok(read('sw.js').includes("'./" + f + "'"), f);
});

test('a part of the old app opened from the new pages hides the old frame', () => {
  assert.match(read('index.html'), /js\/embed\.js/);
  assert.match(read('css/app-unified.css'), /html\.embed \.topbar/);
  for (const f of ['js/today.js', 'js/profile.js', 'js/korean.js']) assert.doesNotMatch(read(f), /index\.html#today/);
});
