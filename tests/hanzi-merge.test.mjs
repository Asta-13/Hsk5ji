import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const base = new URL('../', import.meta.url);
const readJson = async (path) => JSON.parse(await readFile(new URL(path, base), 'utf8'));
const [recipes, radicals, hanziMn, hanzi] = await Promise.all([
  readJson('data/hanzi-merge-meanings.json'),
  readJson('data/radicals.json'),
  readJson('data/hanzi-mn.json'),
  readJson('data/hanzi.json')
]);
const game = await readFile(new URL('js/hanzi-merge.js', base), 'utf8');
const css = await readFile(new URL('css/hanzi-merge.css', base), 'utf8');
const mergeKey = (parts) => parts.length + '|' + parts.slice().sort().join('|');
function combinations(items, size) {
  const out = [];
  function visit(start, picked) {
    if (picked.length === size) { out.push(picked.slice()); return; }
    for (let i = start; i <= items.length - (size - picked.length); i++) {
      picked.push(items[i]); visit(i + 1, picked); picked.pop();
    }
  }
  visit(0, []);
  return out;
}

test('merge bank includes every verified two- and three-component recipe', () => {
  assert.equal(recipes.length, 64);
  assert.equal(new Set(recipes.map((row) => row.h)).size, recipes.length, 'Hanzi must be unique');
  assert.equal(new Set(recipes.map((row) => mergeKey(row.parts))).size, recipes.length, 'component combinations must be unique');
  assert.equal(new Set(recipes.map((row) => row.m)).size, recipes.length, 'Mongolian meanings must be unique');
  for (const row of recipes) {
    assert.equal(typeof hanziMn[row.h], 'string', row.h + ' must have a Mongolian meaning');
    assert.equal(row.m, hanziMn[row.h], row.h + ' must use the canonical Mongolian meaning');
    assert.equal(row.p, hanzi[row.h]?.[0], row.h + ' must use dictionary pinyin');
    assert.ok([2, 3].includes(row.parts.length), row.h + ' must have two or three components');
    assert.ok(radicals.some((r) => r[0] === row.h && r[1].length === row.parts.length &&
      mergeKey(r[1].map((part) => String(part).replace(/^~/, ''))) === mergeKey(row.parts)),
      row.h + ' components must match the source radical dataset');
  }
});

test('every generated 4x3 board has exactly one valid merge of the required size', () => {
  const valid = new Set(recipes.map((row) => mergeKey(row.parts)));
  const components = [...new Set(recipes.flatMap((row) => row.parts))];
  for (const target of recipes) {
    const size = target.parts.length;
    const board = target.parts.slice();
    for (const candidate of components) {
      if (target.parts.includes(candidate)) continue;
      const createsAnotherMerge = combinations(board, size - 1)
        .some((parts) => valid.has(mergeKey(parts.concat(candidate))));
      if (!createsAnotherMerge) board.push(candidate);
      if (board.length === 12) break;
    }
    assert.equal(board.length, 12, target.h + ' must generate safe decoys');
    const matches = combinations(board, size).map(mergeKey).filter((key) => valid.has(key));
    assert.deepEqual(matches, [mergeKey(target.parts)], target.h + ' board must have one intended merge');
  }
});

test('merge UI selects the recipe component count and uses the full shuffled deck', () => {
  for (const token of [
    "fetch('./data/hanzi-merge-meanings.json'",
    'state.deck = shuffle(state.recipes)',
    "state.round + '/' + state.deck.length",
    'ЭНЭ ҮЕИЙН ЗОРИЛТОТ ХАНЗ',
    'esc(state.currentRecipe.h)',
    'state.currentRecipe.parts.length',
    'function createsMergeWithCandidate(board, candidate, size)',
    'function mergeKey(parts)',
    '64 ханз',
    'requiredParts + \' хэсэг зорилтот ханзыг үүсгэхгүй. −10% энерги.\',
    'state.pairMap[mergeKey(selectedParts)]',
    "button.hasAttribute('data-hm-answer')",
    'state.correctWords.push({ h: word.h, p: word.p, m: word.m })',
    'bridge.finish(state.sessionId, state.score, state.correctWords)',
    'data-hm-next',
    'data-hm-retry'
  ]) assert.ok(game.includes(token), 'missing: ' + token);
  assert.doesNotMatch(game, /state\.recipes\)\.slice\(0,\s*8\)/);
  assert.ok(!game.includes('HSKRAW'), 'must not match single Hanzi against multi-character HSK word records');
  assert.ok(!game.includes('Ханзны утгыг таа'), 'must not use placeholder meanings');
  assert.ok(!game.includes('state.board.some(function(t){return t.c===w.h})'), 'SRS must use answered words, not remaining board tiles');
});

test('arena exposes accessible feedback, dynamic merge state, and offline styling', () => {
  for (const token of ['aria-live="polite"', 'aria-pressed=', 'data-hm-merge', 'data-hm-answer']) assert.ok(game.includes(token), token);
  for (const token of ['.hm-board', '.hm-tile.picked', '.hm-options', '.hm-answer-result', '.hm-loading', '.hm-error']) assert.ok(css.includes(token), token);
});
