import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const games = readFileSync(new URL('../src/app/09-practice-games.js', import.meta.url), 'utf8');

test('all game modes route correct recall through one SRS success helper', () => {
  assert.match(games, /function gCorrect\(q\)\{if\(!q\|\|!q\.h\)return;missOk\(q\.h\);srsGrade\(q\.h,2\)\}/);
  assert.equal((games.match(/missOk\(/g) || []).length, 1, 'direct mistake clearing is centralized');
  assert.match(games, /if\(ok\)\{g\.ok\+\+;gCorrect\(g\.q\)\}/);
  assert.match(games, /g\.ok\+\+;gCorrect\(g\.q\);g\.lock=1;micNext/);
  assert.match(games, /if\(ok\)\{GM\.ok\+\+;gCorrect\(GM\.q\)\}/);
  assert.match(games, /g\.ok\+\+;g\.earned\+=10;gCorrect\(g\.q\)/);
  assert.match(games, /gCorrect\(a\.w\);fxTone/);
});

test('incorrect answers still enter mistake review and reset an existing SRS interval', () => {
  assert.match(games, /else\{gMiss\(g\.q\);srsGrade\(g\.q\.h,0\)\}/);
  assert.match(games, /else\{gMiss\(GM\.q\);srsGrade\(GM\.q\.h,0\)\}/);
});
