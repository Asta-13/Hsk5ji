// Хөзрийн тоглоом бүр бодитоор эхэлж байгааг шалгана (энгийн DOM орлуулагчтай).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../js/games/card-classics.js', import.meta.url), 'utf8');

for (const mode of ['spider', 'freecell', 'hearts']) {
  test(mode + ' starts without errors', () => {
    const errors = [];
    const stub = () => ({ innerHTML: '', textContent: '', dataset: {}, disabled: false, hidden: false, open: false });
    const els = new Map();
    const root = { innerHTML: '', addEventListener() {}, querySelector(s) {
      const attr = (s.match(/\[(data-[a-z]+)/) || [])[1];
      if (attr && !this.innerHTML.includes(attr)) return null;
      return els.get(s) || els.set(s, stub()).get(s);
    } };
    vm.runInNewContext(src, {
      window: {}, console: { error: (...a) => errors.push(a.join(' ')), warn() {} },
      document: { getElementById: () => root, querySelector: () => ({ dataset: { cardGame: mode } }) },
      setInterval: () => 0, clearInterval() {},
    });
    assert.deepEqual(errors, []);
  });
}
