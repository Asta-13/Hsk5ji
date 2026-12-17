import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('HSK5 meaning quiz keeps feedback compact and advances explicitly', () => {
  const js = read('src/app/04-words-srs-community-admin.js');
  assert.match(js, /h5qPoolCount/);
  assert.match(js, /h5qSize/);
  assert.match(js, /source,Math\.min\(limit,source\.length\)/);
  assert.match(js, /h5q-result/);
  assert.match(js, /h5qNext/);
  assert.match(js, /var source=fresh\\.length>=limit\\?fresh:pool/);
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
