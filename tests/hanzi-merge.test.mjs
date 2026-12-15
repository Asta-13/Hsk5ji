import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const radicals = JSON.parse(await readFile(new URL('../data/radicals.json', import.meta.url), 'utf8'));
const game = await readFile(new URL('../js/hanzi-merge.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../css/hanzi-merge.css', import.meta.url), 'utf8');

test('curated radical dataset has enough unique two-part merge recipes', () => {
  const recipes = radicals.filter((row) => Array.isArray(row) && row.length === 2 && Array.isArray(row[1]) && row[1].length === 2);
  assert.ok(recipes.length >= 30, 'expected at least 30 recipes, got ' + recipes.length);
  assert.equal(new Set(recipes.map((row) => row[0])).size, recipes.length, 'recipe characters must be unique');
});

test('merge game normalizes phonetic markers and validates exact component pairs', () => {
  assert.ok(game.includes("String(p).replace(/^~/,'' )") || game.includes("String(p).replace(/^~/,'')"));
  assert.ok(game.includes("x.parts.slice().sort().join('|')"));
  assert.ok(game.includes('state.correctWords.push(w)'));
});

test('game has a dedicated arena, guess choices, accessible feedback and offline assets', () => {
  for (const token of ['data-hm-merge', 'data-hm-answer', 'aria-live="polite"', 'HSK5jiGameBridge']) assert.ok(game.includes(token), token);
  for (const token of ['.hm-board', '.hm-tile.picked', '.hm-options', '.hm-result']) assert.ok(css.includes(token), token);
});
