import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('HSK5 meaning quiz keeps feedback compact and advances explicitly', () => {
  const js = read('src/app/04-words-srs-community-admin.js');
  assert.match(js, /h5qPoolCount/);
  assert.match(js, /h5qSize/);
  assert.match(js, /source=source\.slice\(0,Math\.min\(limit,source\.length\)\)/);
  assert.match(js, /h5q-result/);
  assert.match(js, /h5qNext/);
  assert.match(js, /var source=fresh\.length>=limit\?fresh:pool/);
  assert.doesNotMatch(js, /setTimeout\(function\(\)\{H5Q\.i\+\+;h5qRender\(\)/);
});

test('personal vocabulary lists persist, count words and can be reviewed as a deck', () => {
  const js = read('src/app/04-words-srs-community-admin.js');
  const html = read('index.html');
  assert.match(js, /S\.profile\.wordLists/);
  assert.match(js, /function saveWordLists\(lists\)/);
  assert.match(js, /function selectedWordList\(\)/);
  assert.match(js, /if\(m==='custom'\)/);
  assert.match(js, /addCurrentToWordList/);
  assert.match(js, /F\.customList/);
  for (const id of ['wordListSelect','wordListName','wordListCreate','wordListAddCurrent','wordListCount']) {
    assert.ok(html.includes('id="' + id + '"'), 'missing ' + id);
  }
});

test('complete HSK4 flashcards track learned words separately and allow later review', () => {
  const js = read('src/app/04-words-srs-community-admin.js');
  const loader = read('js/loader.js');
  const sw = read('sw.js');
  const html = read('index.html');
  const rows = JSON.parse(read('data/hsk4-official-vocab.json'));
  assert.equal(rows.length, 1000);
  assert.equal(new Set(rows.map((row) => row.id)).size, 1000);
  assert.ok(rows.every((row) => row.word && row.pinyin && row.translation), 'all cards need Hanzi, pinyin and Mongolian meaning');
  assert.match(loader, /HSK4OFFICIAL:'data\/hsk4-official-vocab\.json'/);
  assert.match(sw, /\.\/data\/hsk4-official-vocab\.json/);
  assert.match(js, /function hsk4Pool\(\)/);
  assert.match(js, /function hsk4Learned\(\)/);
  assert.match(js, /function saveHsk4Learned\(list\)/);
  assert.match(js, /function markHsk4Learned\(id,on\)/);
  assert.match(js, /if\(m==='hsk4new'\)/);
  assert.match(js, /if\(m==='hsk4saved'\)/);
  assert.match(js, /localStorage\.setItem\('hsk4-learned-v1'/);
  assert.match(js, /id="hsk4Save"/);
  assert.match(js, /F\.mode==='hsk4new'&&g===2/);
  assert.match(js, /F\.ids\.splice\(F\.i,1\)/);
  assert.ok(html.includes('id="modes"'), 'flashcard mode selector remains mounted');
  const corrected = Object.fromEntries(rows.map((row) => [row.id, row.translation]));
  assert.equal(corrected[1129], 'ойролцоогоор; бараг');
  assert.equal(corrected[1065], 'спортын талбай');
  assert.equal(corrected[1436], 'хоосон; сул; эзгүй (орон зай)');
  assert.equal(corrected[1982], 'бие даан хичээллэх');
});
