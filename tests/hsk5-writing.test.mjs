import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const d = JSON.parse(readFileSync('data/hsk5-writing.json', 'utf8'));
test('HSK5 writing topics are complete and model texts meet the length target', () => {
  assert.ok(d.topics.length >= 16);
  assert.equal(new Set(d.topics.map((t) => t.id)).size, d.topics.length);
  for (const t of d.topics) {
    const n = (t.model.match(/[\u3400-\u9fff]/g) || []).length;
    assert.ok(n >= (t.kind === 'essay' ? 200 : 100), t.id + ' model is too short: ' + n);
    assert.equal(t.scenes.length, t.kind === 'story' ? 4 : 1, t.id);
    for (const [w, mn] of t.words) assert.ok(w && mn && t.model.includes(w), t.id + ' word missing from model: ' + w);
  }
  assert.match(readFileSync('hsk5.html', 'utf8'), /href="hsk5-writing\.html"/);
});
