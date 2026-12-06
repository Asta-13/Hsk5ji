/**
 * HSK5ji subscription entitlement rules.
 * Pure domain helpers only. Client-side checks are NOT a security boundary.
 * Protected data and paid operations must be authorised server-side.
 */
export const FREE_FEATURES = Object.freeze([
  'vocabulary', 'grammar', 'flashcards', 'daily_practice', 'basic_exam'
]);
export const PRO_FEATURES = Object.freeze([
  'advanced_srs', 'learning_analytics', 'ai_tutor',
  'writing_feedback', 'advanced_exam', 'personal_plan'
]);
const FREE_SET = new Set(FREE_FEATURES);
const PRO_SET = new Set(PRO_FEATURES);

function isoDate(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString().slice(0, 10);
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value ? value : null;
}

/** The existing premium.until DATE is inclusive. */
export function getSubscriptionState(premiumRow, now = new Date()) {
  const today = isoDate(now);
  const until = isoDate(premiumRow && premiumRow.until);
  const plan = premiumRow && typeof premiumRow.plan === 'string' ? premiumRow.plan : null;
  if (!today || !until || until < today || !plan) {
    return Object.freeze({ active: false, plan: null, until: null, daysRemaining: 0, tier: 'free' });
  }
  const daysRemaining = Math.floor((Date.parse(until + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 86400000) + 1;
  return Object.freeze({ active: true, plan, until, daysRemaining, tier: 'pro' });
}

/** UI rendering helper only; never rely on it to protect server data. */
export function canUseFeature(feature, subscription) {
  if (typeof feature !== 'string' || !feature) return false;
  if (FREE_SET.has(feature)) return true;
  return PRO_SET.has(feature) && Boolean(subscription && subscription.active === true);
}

export function getFeatureAccess(subscription) {
  const active = Boolean(subscription && subscription.active === true);
  return Object.freeze({
    vocabulary: true, grammar: true, flashcards: true, daily_practice: true, basic_exam: true,
    advanced_srs: active, learning_analytics: active, ai_tutor: active,
    writing_feedback: active, advanced_exam: active, personal_plan: active
  });
}
