import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Hanzi carousel content is concise and complete', () => {
  const items = JSON.parse(read('Reel/carousel-content.json'));
  assert.ok(items.length >= 100, 'The curated carousel library must contain at least 100 lessons');
  const hskWords = JSON.parse(read('data/hsk-words.json'));
  const officialLevel = new Map();
  for (const [level, blob] of Object.entries(hskWords)) {
    for (const entry of blob.split(',')) officialLevel.set(entry.split('|')[0], Number(level));
  }
  const ids = new Set();
  const hanzi = new Set();
  for (const item of items) {
    assert.ok(item.id && !ids.has(item.id), item.id);
    ids.add(item.id);
    assert.ok(!hanzi.has(item.hanzi), item.id + ':duplicate hanzi');
    hanzi.add(item.hanzi);
    if (item.id.startsWith('vocab-')) {
      const level = officialLevel.get(item.hanzi);
      assert.equal(item.level, level ? 'HSK ' + level : '日常', item.id + ':HSK level mismatch');
    }
    for (const key of ['series','level','hanzi','pinyin','meaning','breakdown','example','example_pinyin','example_mn','tip','caption']) {
      assert.ok(typeof item[key] === 'string' && item[key].trim(), item.id + ':' + key);
    }
    assert.ok(Array.isArray(item.parts));
    assert.ok(item.breakdown.length < 180, item.id + ' explanation too long');
    assert.ok(item.hook && item.hook.length < 100, item.id + ':hook');
    assert.ok(item.quiz_question && item.quiz_question.length < 100, item.id + ':quiz_question');
    assert.equal(item.quiz_options.length, 3, item.id + ':quiz_options');
    assert.ok(Number.isInteger(item.quiz_answer) && item.quiz_answer >= 0 && item.quiz_answer <= 2, item.id + ':quiz_answer');
    assert.ok(item.quiz_options.every(option => typeof option === 'string' && option.trim()), item.id + ':empty quiz option');
    assert.equal(new Set(item.quiz_options).size, 3, item.id + ':duplicate quiz options');
    assert.ok(typeof item.quiz_explanation === 'string' && item.quiz_explanation.trim(), item.id + ':quiz_explanation');
  }
});

test('Four daily slots render four different lessons', () => {
  const ids = [];
  for (let slot = 1; slot <= 4; slot++) {
    const out = `/tmp/hanzi-carousel-slot-${slot}`;
    execFileSync('python3', ['Reel/make_carousel.py', '--out', out, '--date', '2026-12-14', '--slot', String(slot)], {
      cwd: new URL('..', import.meta.url), stdio: 'pipe'
    });
    const manifest = JSON.parse(readFileSync(`${out}/manifest.json`, 'utf8'));
    assert.equal(manifest.slot, slot);
    assert.equal(manifest.slides.length, 4);
    ids.push(manifest.content_id);
  }
  assert.equal(new Set(ids).size, 4, 'Daily slots must not repeat content');
});

test('Carousel Python modules compile', () => {
  execFileSync('python3', ['-m', 'py_compile', 'Reel/make_carousel.py', 'Reel/post_carousel_instagram.py', 'Reel/brand.py'], {
    cwd: new URL('..', import.meta.url), stdio: 'pipe'
  });
});

test('Carousel uses the existing Hanzi Laoshi mascot and shared Reel brand palette', () => {
  const renderer = read('Reel/make_carousel.py');
  const videoBrand = read('Reel/brand.py');
  assert.ok(renderer.includes('os.path.join(ROOT, "Reel", "teacher", "cheer.png")'));
  assert.match(renderer, /HANZI LAOSHI/);
  assert.match(renderer, /#070D1E/i);
  assert.match(renderer, /#54E6FF/i);
  assert.match(renderer, /#FFD166/i);
  assert.match(renderer, /ЖИЖИГ СОРИЛ/);
  assert.match(renderer, /ХАРИУЛТАА COMMENT-Д БИЧЭЭРЭЙ/);
  assert.match(videoBrand, /BRAND_EN = 'HANZI LAOSHI'/);
  assert.ok(videoBrand.includes('d.text((250, 209), BRAND_EN'));
});

test('Video and story templates share the Hanzi Laoshi wordmark', () => {
  const videoBrand = read('Reel/brand.py');
  const story = read('Reel/stories/template.html');
  assert.match(videoBrand, /BRAND_EN = 'HANZI LAOSHI'/);
  assert.match(story, /class="brand-en">HANZI LAOSHI/);
  assert.match(story, /teacherFloat|mascotFloat/);
});
