import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Ludo item pickup handles every landing-cell item and supports a large stacked inventory', () => {
  const game = read('js/games/ludo.js');
  assert.match(game, /for\(let k=S\.it\.length-1;k>=0;k--\)/);
  assert.match(game, /ITEM_CAP=24/);
  assert.match(game, /BOARD_ITEM_TARGET=3,BOARD_ITEM_CAP=12/);
  assert.match(game, /S\.sk\[seat\]\.length<ITEM_CAP/);
  assert.match(game, /S\.sk\[seat\]\.length>=ITEM_CAP/);
  assert.match(game, /S\.bn=true;S\.ex=true/);
  assert.match(game, /ITEM_KINDS=\['c','b','r','e'\]/);
  assert.match(game, /attempts\+\+<160/);
  assert.match(game, /hand\.length\+'\/'\+ITEM_CAP/);
  assert.ok(game.indexOf('class="piece"') < game.indexOf('id="items"'), 'uncollected items render above pieces');
});

test('Ludo quiz rewards are turn-bound and the aggressive bot evaluates captures and danger', () => {
  const game = read('js/games/ludo.js');
  assert.match(game, /S\.turn!==seat\|\|S\.ph==='wait'/);
  assert.match(game, /function wouldBeThreatened\(/);
  assert.match(game, /if\(wouldCapture\(o,np\)\)sc\+=125/);
  assert.match(game, /if\(wouldBeThreatened\(o,np\)\)sc-=42/);
  assert.match(game, /if\(!botSkill\(t\)\)\{const c=botPick\(t\)/);
});

test('one-shot +1 item does not leak its bonus into a later dice roll', () => {
  const game = read('js/games/ludo.js');
  assert.match(game, /S\.bn=a===6;S\.ex=false/);
  assert.match(game, /S\.bn=v===6\|\|!!S\.ex;S\.ex=false/);
});
