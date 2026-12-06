import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const core = readFileSync(new URL('../src/app/08-server-offline-mistakes-effects.js', import.meta.url), 'utf8');
const games = readFileSync(new URL('../src/app/09-practice-games.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../src/app/01-i18n.js', import.meta.url), 'utf8');

test('active recall game prompts learners to recall and type Hanzi from the Mongolian meaning', () => {
  assert.match(core, /if\(GM\.mode==='type'\)[\s\S]*?data-typecheck/);
  assert.match(core, /typePlaceholder/);
  assert.match(games, /typeCheck=t\.closest\('\[data-typecheck\]'\)/);
  assert.match(games, /expected=String\(g\.q\.h\|\|''\)\.normalize\('NFC'\)/);
  assert.match(games, /GM\.mode==='type'&&e\.key==='Enter'/);
  assert.match(html, /data-game="type" data-i18n="gType"/);
  assert.match(i18n, /gType:\[/);
});

test('typed Hanzi game awards XP only for correct answers and updates recall progress', () => {
  assert.match(games, /g\.ok\+\+;g\.earned\+=10;missOk\(g\.q\.h\);srsGrade\(g\.q\.h,2\)/);
  assert.match(games, /gMiss\(g\.q\);srsGrade\(g\.q\.h,0\)/);
  assert.match(core, /GM\.mode==='type'\?\(GM\.earned\|\|0\)/);
});
