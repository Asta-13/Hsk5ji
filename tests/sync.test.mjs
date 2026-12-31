import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (p) => readFileSync(p, 'utf8');

function load() {
  const window = { addEventListener() {} };
  vm.runInNewContext(read('js/sync.js'), { window, document: { addEventListener() {} }, localStorage: { getItem: () => null, setItem() {} }, setTimeout, clearTimeout });
  return window.HSKSync;
}

test('merging never loses finished steps and keeps the newest card', () => {
  const m = load().merge(
    { path: { done: { 'u1-1': 80 }, cur: { id: 'u3-2', at: 20 } }, cards: { 我: { box: 3, at: 10 } }, today: { date: '2026-12-30', done: { path: true } } },
    { path: { done: { 'u1-1': 90, 'u2-1': 75 }, cur: { id: 'u1-1', at: 5 } }, cards: { 我: { box: 0, at: 15 }, 你: { box: 1, at: 1 } }, today: { date: '2026-12-30', done: { gram: true } } },
  );
  assert.deepEqual({ ...m.path.done }, { 'u1-1': 90, 'u2-1': 75 });
  assert.equal(m.path.cur.id, 'u3-2');
  assert.equal(m.cards['我'].box, 0);
  assert.ok(m.cards['你']);
  assert.deepEqual({ ...m.today.done }, { path: true, gram: true });
});

test('progress pages load sync, may reach Supabase, and the table is private', () => {
  for (const n of ['start', 'path', 'review', 'search', 'dict', 'book', 'mywords', 'today', 'profile']) {
    const html = read(n + '.html');
    assert.match(html, /js\/sync\.js/, n);
    const extra = n === 'search' || n === 'dict' ? ' https://inputtools.google.com https://cdn.jsdelivr.net' : '';
    assert.ok(html.includes("connect-src 'self' https://nyrhcrsylkhdkzahtgnl.supabase.co" + extra + ';'), n);
  }
  const sql = read('supabase/migrations/20261230110000_zh_progress.sql');
  assert.match(sql, /enable row level security/);
  assert.match(sql, /using \(uid = \(select auth\.uid\(\)\)\)/);
});

test('levels studied in the old word order keep it after merging', () => {
  const m = load().merge({ path: { done: { 'u3-1': 90, 'u1-1': 80 } } }, { path: { v: 2, legacy: [2], done: { 'u4-1': 80 } } });
  assert.deepEqual([...m.path.legacy], [2, 3]);
  assert.equal(m.path.v, 2);
});
