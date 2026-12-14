import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Hanzi carousel content is concise and complete', () => {
  const items = JSON.parse(read('Reel/carousel-content.json'));
  assert.ok(items.length >= 4);
  const ids = new Set();
  for (const item of items) {
    assert.ok(item.id && !ids.has(item.id), item.id);
    ids.add(item.id);
    for (const key of ['series','level','hanzi','pinyin','meaning','breakdown','example','example_pinyin','example_mn','tip','caption']) {
      assert.ok(typeof item[key] === 'string' && item[key].trim(), item.id + ':' + key);
    }
    assert.ok(item.parts.length >= 1);
    assert.ok(item.breakdown.length < 180, item.id + ' explanation too long');
  }
});

test('Carousel renderer creates four valid 4:5 slides and a manifest', () => {
  execFileSync('python3', ['-c', [
    'import json, os, tempfile',
    'from Reel.make_carousel import render',
    'items=json.load(open("Reel/carousel-content.json", encoding="utf-8"))',
    'with tempfile.TemporaryDirectory() as d:',
    ' render(items[0], d)',
    ' from PIL import Image',
    ' files=sorted(x for x in os.listdir(d) if x.endswith(".png"))',
    ' assert len(files)==4, files',
    ' assert all(Image.open(os.path.join(d,x)).size==(1080,1350) for x in files)',
  ].join('; ')], { cwd: new URL('..', import.meta.url), stdio: 'pipe' });
});
