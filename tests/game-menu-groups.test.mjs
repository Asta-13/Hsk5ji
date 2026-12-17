import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');

test('practice menu groups every existing game exactly once by skill', () => {
  const groups = [...html.matchAll(/<section class="pl-game-group"[\s\S]*?<\/section>/g)].map(match => match[0]);
  assert.equal(groups.length, 3, 'expected three skill groups');
  const expected = [
    ['scramble', 'mean', 'sprint', 'match'],
    ['listen', 'dictation', 'tone', 'speak'],
    ['type', 'cloze', 'build', 'write']
  ];
  const actual = groups.map(group => [...group.matchAll(/data-game="([^"]+)"/g)].map(match => match[1]));
  assert.deepEqual(actual, expected);
  const all = actual.flat();
  assert.equal(new Set(all).size, 12, 'no duplicate game entry');
  assert.equal(html.split('data-game="').length - 1, 12, 'all game entries are grouped; none are orphaned');
});

test('grouped practice menu remains responsive and preserves full-width Sprint', () => {
  assert.match(css, /#plMenu>\.pl-game-group\{grid-column:1\/-1/);
  assert.match(css, /#plMenu \.pl-game-grid\{display:grid/);
  assert.match(css, /data-game="sprint"\]\{grid-column:1\/-1/);
  assert.match(css, /@media\(max-width:360px\)/);
});
