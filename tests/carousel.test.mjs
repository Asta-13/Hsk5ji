import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Hanzi carousel content is concise and complete', () => {
  const items = JSON.parse(read('Reel/carousel-content.json'));
  assert.ok(items.length >= 8);
  const ids = new Set();
  for (const item of items) {
    assert.ok(item.id && !ids.has(item.id), item.id);
    ids.add(item.id);
    for (const key of ['series','level','hanzi','pinyin','meaning','breakdown','example','example_pinyin','example_mn','tip','caption']) {
      assert.ok(typeof item[key] === 'string' && item[key].trim(), item.id + ':' + key);
    }
    assert.ok(Array.isArray(item.parts));
    assert.ok(item.breakdown.length < 180, item.id + ' explanation too long');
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
  execFileSync('python3', ['-m', 'py_compile', 'Reel/make_carousel.py', 'Reel/post_carousel_instagram.py'], {
    cwd: new URL('..', import.meta.url), stdio: 'pipe'
  });
});
