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
const pairKey = (a, b) => [a, b].sort().join('|');

test('merge question bank uses verified Mongolian meanings and pinyin for every recipe', () => {
  assert.ok(recipes.length >= 50, 'expected at least 50 playable Hanzi');
  assert.equal(new Set(recipes.map((row) => row.h)).size, recipes.length, 'Hanzi must be unique');
  assert.equal(new Set(recipes.map((row) => row.m)).size, recipes.length, 'Mongolian meanings must be unique');
  for (const row of recipes) {
    assert.equal(typeof hanziMn[row.h], 'string', row.h + ' must have a Mongolian meaning');
    assert.equal(row.m, hanziMn[row.h], row.h + ' must use the canonical Mongolian meaning');
    assert.equal(row.p, hanzi[row.h]?.[0], row.h + ' must use dictionary pinyin');
    assert.equal(row.parts.length, 2, row.h + ' must have exactly two merge components');
    assert.ok(radicals.some((r) => r[0] === row.h && r[1].length === 2 &&
      pairKey(...r[1].map((part) => String(part).replace(/^~/, ''))) === pairKey(...row.parts)),
      row.h + ' components must match the source radical dataset');
  }
});

test('each generated 4x3 board can contain exactly one valid merge pair', () => {
  const validPairs = new Set(recipes.map((row) => pairKey(...row.parts)));
  const components = [...new Set(recipes.flatMap((row) => row.parts))];
  for (const target of recipes) {
    const board = target.parts.slice();
    for (const candidate of components) {
      if (target.parts.includes(candidate)) continue;
      if (board.some((part) => validPairs.has(pairKey(part, candidate)))) continue;
      board.push(candidate);
      if (board.length === 12) break;
    }
    assert.equal(board.length, 12, target.h + ' must generate 10 safe decoys');
    const matches = [];
    for (let i = 0; i < board.length; i++) {
      for (let j = i + 1; j < board.length; j++) {
        const pair = pairKey(board[i], board[j]);
        if (validPairs.has(pair)) matches.push(pair);
      }
    }
    assert.deepEqual(matches, [pairKey(...target.parts)], target.h + ' board must have one intended pair');
  }
});

test('answer selection and round progression use the curated question bank', () => {
  for (const token of [
    "fetch('./data/hanzi-merge-meanings.json'",
    'state.deck = shuffle(state.recipes)',
    "state.round + '/' + state.deck.length",
    'ЭНЭ ҮЕИЙН ЗОРИЛТОТ ХАНЗ',
    'esc(state.currentRecipe.h)',
    'function makeBoard(recipe)',
    "state.phase = 'guess'",
    "button.hasAttribute('data-hm-answer')",
    'state.correctWords.push({ h: word.h, p: word.p, m: word.m })',
    'bridge.finish(state.sessionId, state.score, state.correctWords)',
    'data-hm-next',
    'data-hm-retry'
  ]) assert.ok(game.includes(token), 'missing: ' + token);
  assert.ok(!game.includes('HSKRAW'), 'must not match single Hanzi against multi-character HSK word records');
  assert.ok(!game.includes('Ханзны утгыг таа'), 'must not use placeholder meanings');
  assert.ok(!game.includes('state.board.some(function(t){return t.c===w.h})'), 'SRS must use answered words, not remaining board tiles');
});

test('arena exposes accessible feedback, disabled merge state, and offline styling', () => {
  for (const token of ['aria-live="polite"', 'aria-pressed=', 'data-hm-merge', 'data-hm-answer']) assert.ok(game.includes(token), token);
  for (const token of ['.hm-board', '.hm-tile.picked', '.hm-options', '.hm-answer-result', '.hm-loading', '.hm-error']) assert.ok(css.includes(token), token);
});

test('all verified merge recipes are included in each shuffled session, not truncated to eight', () => {
  assert.match(game, /state\.deck = shuffle\(state\.recipes\);/);
  assert.doesNotMatch(game, /state\.recipes\)\.slice\(0,\s*8\)/);
  assert.match(game, /state\.round \+ '\/' \+ state\.deck\.length/);
  assert.match(game, /esc\(state\.currentRecipe\.h\)/);
  assert.ok(recipes.length >= 60);
});
