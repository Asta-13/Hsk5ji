import test from 'node:test';
import assert from 'node:assert/strict';
import { canUseFeature, getFeatureAccess, getSubscriptionState } from '../src/platform/entitlements.mjs';

const today = new Date('2026-12-06T12:00:00.000Z');

test('premium expiry date is inclusive', () => {
  const state = getSubscriptionState({ plan: '30', until: '2026-12-06' }, today);
  assert.equal(state.active, true);
  assert.equal(state.tier, 'pro');
  assert.equal(state.daysRemaining, 1);
});

test('expired, malformed and missing subscriptions fall back to Free', () => {
  for (const row of [null, undefined, {}, { plan: '30', until: '2026-12-05' },
    { plan: '30', until: 'not-a-date' }, { plan: '30', until: '2026-99-99' },
    { plan: '', until: '2026-12-20' }]) {
    const state = getSubscriptionState(row, today);
    assert.equal(state.active, false);
    assert.equal(state.tier, 'free');
    assert.equal(state.daysRemaining, 0);
  }
});

test('trial plan uses the same time-bounded Pro entitlement', () => {
  const state = getSubscriptionState({ plan: 'trial', until: '2026-12-08' }, today);
  assert.equal(state.active, true);
  assert.equal(state.plan, 'trial');
  assert.equal(state.daysRemaining, 3);
});

test('Free features stay available and Pro features require an active entitlement', () => {
  const free = getSubscriptionState(null, today);
  const pro = getSubscriptionState({ plan: '365', until: '2027-12-05' }, today);
  assert.equal(canUseFeature('vocabulary', free), true);
  assert.equal(canUseFeature('grammar', free), true);
  assert.equal(canUseFeature('ai_tutor', free), false);
  assert.equal(canUseFeature('ai_tutor', pro), true);
  assert.equal(canUseFeature('unknown_feature', pro), false);
  assert.equal(canUseFeature('', pro), false);
});

test('feature access map is immutable and tier-aware', () => {
  const free = getFeatureAccess({ active: false });
  const pro = getFeatureAccess({ active: true });
  assert.equal(free.vocabulary, true);
  assert.equal(free.ai_tutor, false);
  assert.equal(pro.ai_tutor, true);
  assert.equal(pro.advanced_exam, true);
  assert.equal(Object.isFrozen(pro), true);
});
