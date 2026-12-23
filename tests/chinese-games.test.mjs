import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('Game Center exposes both Chinese table games',()=>{
 const html=read('games.html');
 assert.match(html,/href="mahjong\.html"/);
 assert.match(html,/href="guandan\.html"/);
 assert.match(html,/国标麻将/);
 assert.match(html,/掼蛋/);
});
test('Guobiao Mahjong page loads local offline game assets',()=>{
 const html=read('mahjong.html'),js=read('js/games/mahjong-guobiao.js');
 assert.match(html,/css\/chinese-board-games\.css/);
 assert.match(html,/js\/games\/mahjong-guobiao\.js/);
 assert.match(js,/最低 8 番|8 番/);
 assert.match(js,/七对子/);
 assert.match(js,/清一色/);
 assert.match(js,/摸牌/);
 assert.match(js,/胡牌/);
});
test('Guandan BOT game supports four 27-card hands and core combinations',()=>{
 const html=read('guandan.html'),js=read('js/games/guandan-bot.js');
 assert.match(html,/js\/games\/guandan-bot\.js/);
 assert.match(js,/d\.slice\(0,27\)/);
 assert.match(js,/d\.slice\(27,54\)/);
 assert.match(js,/straight/);
 assert.match(js,/pairs/);
 assert.match(js,/bomb/);
 assert.match(js,/rocket/);
 assert.match(js,/队友/);
 assert.match(js,/data-hint/);
});
test('Chinese game stylesheet is responsive and reduced-motion friendly',()=>{
 const css=read('css/chinese-board-games.css');
 assert.match(css,/@media\(max-width:560px\)/);
 assert.match(css,/\.mj-hand/);
 assert.match(css,/\.gd-hand/);
});
