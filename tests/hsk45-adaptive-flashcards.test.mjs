import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const cards = JSON.parse(read('data/hsk45-flashcards.json')).cards;
const official4 = JSON.parse(read('data/hsk4-official-vocab.json'));
const hsk = JSON.parse(read('data/hsk-words.json'));

test('HSK4/HSK5 contextual flashcard data is complete and level-correct', () => {
  assert.equal(cards.length, 24);
  assert.equal(new Set(cards.map((x) => x.word)).size, cards.length);
  assert.equal(cards.filter((x) => x.level === 4).length, 12);
  assert.equal(cards.filter((x) => x.level === 5).length, 12);
  const level5 = new Set(hsk['5'].split(',').map((x) => x.split('|')[0]));
  for (const card of cards) {
    assert.ok(card.word && card.pinyin && card.meaning && card.sentence && card.translation);
    assert.ok(card.sentence.includes(card.word), card.word + ' must appear in its example sentence');
    if (card.level === 4) assert.ok(official4.some((x) => x.word === card.word), card.word + ' must be in official HSK4');
    if (card.level === 5) assert.ok(level5.has(card.word), card.word + ' must be in HSK5 core vocabulary');
  }
});

test('adaptive quiz supports meaning, pinyin, context, and an end-of-session retry queue', () => {
  const source = read('src/app/04-words-srs-community-admin.js');
  const loader = read('js/loader.js');
  const app = read('js/app.js');
  const sw = read('sw.js');
  assert.match(loader, /H45CARDS:'data\/hsk45-flashcards\.json'/);
  assert.ok(loader.includes("HSK5OFFICIAL:'data/hsk5-official-vocab-batch1.json'"));
  assert.match(sw, /\.\/data\/hsk45-flashcards\.json/);
  assert.match(source, /type==='pinyin'/);
  assert.match(source, /type==='context'/);
  assert.match(source, /H5Q\.items\.push\(w\)/);
  assert.ok(source.includes('H5Q.retry[key]'));
  assert.match(source, /Давтан зөв болгосон/);
  assert.match(source, /ctx\.translation/);
  const quizBlock = source.slice(source.indexOf('/* ---------- Adaptive HSK4/HSK5 flashcard quiz ---------- */'), source.indexOf('// Mounted from 05-hsk-dict-books.js after HSKED and HSKMN are initialized.'));
  assert.ok(app.includes(quizBlock));
});

test('HSK flashcards offer stable groups of 50 words', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../src/app/04-words-srs-community-admin.js', import.meta.url), 'utf8');
  assert.match(src, /var H5G=50/);
  assert.match(src, /id="h5qGroup"/);
  assert.match(src, /grp\[gi-1\]/);
  const built = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(built, /h5qGroups/);
});
