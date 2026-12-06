import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/app/06-patterns-media-premium.js', import.meta.url), 'utf8');
const match = source.match(/function premiumDateActive\(until,todayISO\)\{[\s\S]*?\n  \}/);
assert.ok(match, 'premiumDateActive() exists');
const premiumDateActive = new vm.Script('(' + match[0].replace('function premiumDateActive', 'function') + ')').runInNewContext();

test('premium remains active through its inclusive expiry date', () => {
  assert.equal(premiumDateActive('2026-12-06', '2026-12-06'), true);
  assert.equal(premiumDateActive('2026-12-07', '2026-12-06'), true);
});

test('expired and malformed dates never unlock Pro', () => {
  for (const date of ['', null, '2026-12-05', 'not-a-date', '2026-99-99', '2026-2-06', '2026-12-06T00:00:00Z']) {
    assert.equal(premiumDateActive(date, '2026-12-06'), false, String(date));
  }
});

test('runtime UI gate uses the same strict expiry validator', () => {
  assert.match(source, /function isPrem\(\)\{return !PREM\.cfg\.on\|\|isOwner\|\|premiumDateActive\(PREM\.until,TODAY\)\}/);
  assert.match(source, /var has=premiumDateActive\(PREM\.until,TODAY\)/);
});

test('generated app bundle contains the strict Premium gate', () => {
  const bundle = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(bundle, /function premiumDateActive\(until,todayISO\)/);
  assert.match(bundle, /premiumDateActive\(PREM\.until,TODAY\)/);
});
