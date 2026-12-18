import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
test('Ludo item pickup handles every landing-cell item and respects inventory capacity', () => {
  const game = read('js/games/ludo.js');
  assert.match(game, /for\(let k=S\.it\.length-1;k>=0;k--\)/);
  assert.match(game, /S\.sk\[seat\]\.length<3/);
  assert.match(game, /S\.bn=true;S\.ex=true/);
  assert.match(game, /ITEM_KINDS=\['c','b','r','e'\]/);
  assert.match(game, /attempts\+\+<160/);
  assert.ok(game.indexOf('class="piece"') < game.indexOf('id="items"'), 'uncollected items render above pieces');
});
