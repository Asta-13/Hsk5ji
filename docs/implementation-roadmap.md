# HSK5ji Implementation Roadmap

## Phase 0 — Safe delivery baseline
- Branch-based development; no direct experimental commits to `main`.
- Run the existing test suite and build/cache consistency checks.
- Record current app startup, dataset and offline behavior before changing it.
- Keep a regression checklist for Mongolian/Cyrillic, Hanzi, Pinyin, mobile, iOS, Android and media.

## Phase 1 — Product foundation
- Map the current auth, profile, progress and premium lifecycle.
- Add pure domain modules with unit tests.
- Establish consistent UI tokens and typography fallbacks.
- Improve first-load performance without changing the data contract.
- Add structured error reporting without collecting sensitive learner content.

## Phase 2 — Learning experience
- Rework Today into a clear learning dashboard.
- Make daily goal, due reviews, weak words and next action prominent.
- Improve SRS scheduling and sync conflict handling.
- Add useful progress analytics and lightweight motivation.

## Phase 3 — Subscription
- Migrate existing premium rows safely.
- Define Free/Pro entitlements and server-side enforcement.
- Improve trial and manual payment request flows.
- Integrate a Mongolia-appropriate payment provider only after merchant, webhook and refund requirements are confirmed.
- Add subscription history, expiry, renewal and cancellation handling.

## Phase 4 — AI learning
- Add a server-side AI gateway; never expose provider keys in the PWA.
- Enforce per-user quotas, rate limits and cost ceilings.
- Add tutor, writing correction and mistake explanations.
- Keep AI optional and preserve deterministic/offline learning paths.

## Phase 5 — Launch and growth
- Invite a small Mongolian beta cohort.
- Measure activation, D7/D30 retention, Free-to-Pro conversion, AI cost and support burden.
- Fix onboarding and retention problems before scaling acquisition.
- Add referral and content distribution only after core retention is healthy.

## Merge gate

A feature is mergeable only when:
1. Existing and new automated tests pass.
2. Generated app and Service Worker version checks pass when applicable.
3. No known regression in learning, account, media, offline or responsive behavior.
4. No secret or privileged key is exposed in client code.
5. The PR describes migration, rollback and manual verification steps.
