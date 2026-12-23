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
  assert.match(game, /if\(wouldCapture\(o,np\)\)sc\+=180/);
  assert.match(game, /if\(wouldBeThreatened\(o,np\)\)sc-=95/);
  assert.match(game, /if\(!botSkill\(t\)\)\{const c=botPick\(t\)/);
});

test('one-shot +1 item does not leak its bonus into a later dice roll', () => {
  const game = read('js/games/ludo.js');
  assert.match(game, /S\.bn=a===6;S\.ex=false/);
  assert.match(game, /S\.bn=v===6\|\|!!S\.ex;S\.ex=false/);
});


test('Ludo enforces the three-consecutive-sixes penalty and resets the counter after a non-six', () => {
  const game = read('js/games/ludo.js');
  assert.match(game, /sixRun=\[0,0,0,0\]/);
  assert.match(game, /S\.sixRun\[seat\]>=3/);
  assert.match(game, /Гурван удаа дараалан 6 буулгасан тул ээлж хүчингүй боллоо/);
  assert.match(game, /S\.sixRun\[seat\]=0/);
});

test('Ludo protects a same-colour two-piece blockade from capture', () => {
  const game = read('js/games/ludo.js');
  assert.match(game, /function stacked\(q,j\)/);
  assert.match(game, /filter\(x=>x>=0&&x<=50&&\(13\*q\+x\)%52===cell\)\.length>=2/);
  assert.match(game, /\|\|stacked\(q,j\)/);
});

test('Ludo board switches to a board-and-sidebar layout on wide screens', () => {
  const game = read('js/games/ludo.js');
  const css = read('css/ludo.css');
  assert.match(game, /ludo-play-layout/);
  assert.match(css, /grid-template-columns:minmax\(0,1\.35fr\) minmax\(280px,\.85fr\)/);
  assert.match(css, /@media\(max-width:820px\)/);
});
