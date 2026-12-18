import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('game pages load the shared HSK review after the vocabulary module', () => {
  for (const [page, gameScript] of [['chess-online.html', 'js/games/chess-online.js'], ['ludo.html', 'js/games/ludo.js'], ['word-merge.html', 'js/games/word-merge.js']]) {
    const html = read(page);
    assert.match(html, /id="gameReview"/, page + ' mounts the review panel');
    assert.ok(html.indexOf('js/games/words.js') < html.indexOf('js/games/review.js'), page + ' loads HSKWords first');
    assert.ok(html.indexOf('js/games/review.js') < html.indexOf(gameScript), page + ' loads review before the game module');
  }
});

test('review supports HSK level selection and a persistent missed-word queue', () => {
  const js = read('js/games/review.js');
  assert.match(js, /hsk-game-review-level/);
  assert.match(js, /hsk-game-review-wrong/);
  assert.match(js, /data-level/);
  assert.match(js, /data-mode="wrong"/);
  assert.match(js, /mode==='wrong'&&!p\.length/);
  assert.match(js, /data-choice/);
});

test('review module is included in the offline service-worker core', () => {
  const sw = read('sw.js');
  assert.match(sw, /\.\/js\/games\/review\.js/);
  assert.match(sw, /var VER='hsk-[a-f0-9]{8}'/);
});

test('game center has responsive cards and reduced-motion support', () => {
  const css = read('css/games.css');
  assert.match(css, /\.games-grid/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /\.review-choices/);
});

test('review uses level chips and chess has Chinese phrases', async () => {
  const fs = await import('node:fs');
  const review = fs.readFileSync(new URL('../js/games/review.js', import.meta.url), 'utf8');
  const chess = fs.readFileSync(new URL('../js/games/chess-online.js', import.meta.url), 'utf8');
  assert.match(review, /data-lv=/);
  assert.doesNotMatch(review, /<select data-level/);
  assert.match(chess, /PHRASES=\[/);
  assert.match(chess, /R\.on\('say'/);
});
