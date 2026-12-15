import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('Miku knowledge datasets have the structures consumed by the local tutor', () => {
  const hsk = JSON.parse(read('data/hsk-words.json'));
  const mn = JSON.parse(read('data/hsk-mongolian.json'));
  const radicals = JSON.parse(read('data/radicals.json'));
  const bookWords = JSON.parse(read('data/book-words.json'));
  const grammar = JSON.parse(read('data/grammar.json'));
  const translations = JSON.parse(read('data/grammar-translations.json'));
  const lessons = JSON.parse(read('data/course-lessons.json'));
  const ocr = JSON.parse(read('data/books/zhongji-zonghe-2/ocr.json'));
  const library = JSON.parse(read('data/books/library.json'));
  assert.ok(hsk['1'] && hsk['6']);
  assert.equal(typeof mn, 'string');
  assert.ok(mn.includes('你=') || mn.includes('我='));
  assert.ok(Array.isArray(radicals) && Array.isArray(radicals[0]));
  assert.ok(Array.isArray(bookWords.w) && Array.isArray(bookWords.w[0]));
  assert.equal(typeof grammar, 'string');
  assert.ok(translations && typeof translations === 'object');
  assert.ok(Array.isArray(lessons) && lessons.length > 0);
  assert.ok(ocr.pages && Object.keys(ocr.pages).length > 0);
  assert.ok(Array.isArray(library.books) && library.books.length > 0);
});

test('Miku loads the HSK5ji sources and refuses to answer with an empty knowledge base', () => {
  const js = read('js/miku-laoshi.js');
  for (const path of ['data/hsk-words.json','data/hsk-mongolian.json','data/radicals.json','data/book-words.json','data/grammar.json','data/grammar-translations.json','data/course-lessons.json','data/books/zhongji-zonghe-2/ocr.json','data/books/library.json']) {
    assert.ok(js.includes(path), 'Miku is missing source ' + path);
  }
  assert.match(js, /knowledgeReady = db\.counts\.hsk > 0 && db\.counts\.documents > 0/);
  assert.match(js, /if \(!knowledgeReady\)/);
  assert.match(js, /HSK5ji-ийн мэдлэгийн сан бүрэн ачаалагдаагүй/);
  assert.match(read('miku-laoshi.html'), /AI-ийн тайлбар алдаатай байж болно/);
});

test('Miku uses only the local Ollama endpoint and is precached for offline navigation', () => {
  const js = read('js/miku-laoshi.js');
  const html = read('miku-laoshi.html');
  const sw = read('sw.js');
  assert.match(js, /http:\/\/127\.0\.0\.1:8787/);
  assert.doesNotMatch(js, /https:\/\/[^'"]+\/(?:api\/chat|v1\/chat)/);
  assert.match(html, /connect-src 'self' http:\/\/127\.0\.0\.1:8787 http:\/\/localhost:8787/);
  assert.match(sw, /'\.\/miku-laoshi\.html'/);
  assert.match(sw, /'\.\/css\/miku-laoshi\.css'/);
  assert.match(sw, /'\.\/js\/miku-laoshi\.js'/);
});

test('HSK4 refreshed page retains its speaking practice and local recording CSP', () => {
  const html = read('hsk4.html');
  assert.match(html, /css\/hsk-speaking\.css/);
  assert.match(html, /js\/hsk-speaking\.js/);
  assert.match(html, /media-src 'self' blob:/);
  assert.match(html, /id="h4-speaking-open"/);
  assert.match(html, /id="h4-exam-open"/);
});
