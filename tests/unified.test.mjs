import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (p) => readFileSync(p, 'utf8');
test('start page is the front door, deep links stay in the app, and pages are cached', () => {
  assert.match(read('index.html'), /src="js\/front\.js"/);
  assert.match(read('js/front.js'), /!location\.search && !location\.hash/);
  assert.doesNotMatch(read('start.html'), /href="index\.html"/);
  for (const f of ['start.html', 'path.html', 'js/start.js', 'js/path.js', 'js/front.js', 'css/unified.css']) {
    assert.ok(existsSync(f) && read('sw.js').includes("'./" + f + "'"), f);
  }
});

test('study pages share the site menu', () => {
  for (const f of ['hsk4.html', 'hsk5.html', 'hsk5-writing.html', 'sentences.html', 'games.html']) assert.match(read(f), /js\/site-nav\.js/, f);
  assert.match(read('korean.html'), /href="start\.html"/);
});
