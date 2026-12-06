# HSK5ji Product Architecture

**Strategy:** Mongolia-first market · PWA-first delivery · subscription revenue.

## Product promise

HSK5ji helps Mongolian-speaking learners study Chinese systematically, prepare for HSK exams and use Chinese in real situations. Mongolian is the primary learning language; the content model remains locale-ready for future expansion.

## Product layers

1. **Experience:** responsive PWA, accessible navigation, onboarding and learning dashboard.
2. **Learning domain:** HSK vocabulary, grammar, examples, flashcards, SRS, tests, books and media.
3. **User domain:** account, learner profile, preferences, learning goals and progress.
4. **Entitlements:** Free/Pro access resolution, trial and subscription lifecycle.
5. **Services:** Supabase Auth/Postgres/RLS, trusted RPC or Edge Functions, Cloudflare R2.
6. **Delivery:** GitHub Pages, Service Worker, offline content and Android/iOS install surfaces.

## Product tiers

### Free
- HSK vocabulary and Mongolian translations
- Core grammar and examples
- Flashcards and daily practice
- Basic progress and selected exams

### Pro
- Advanced spaced repetition and review controls
- Detailed learning analytics
- AI tutor and writing feedback with explicit usage quotas
- Advanced mock exams
- Personal learning plan

Free must remain genuinely useful. Pro should sell measurable learning value, not remove basic learning access.

## Subscription source of truth

The existing `public.premium(uid, until, plan)` table is the migration starting point. The `until` date is inclusive. Existing `premium_requests` and `premium_trials` must be preserved until a reviewed migration replaces them.

Client-side entitlement checks are for rendering and navigation only. Supabase RLS, trusted RPCs or Edge Functions must enforce access to protected records, AI usage and paid operations. Never accept a client-supplied user ID, plan, amount or expiry as proof of payment.

## PWA requirements

- Preserve the current offline-first Service Worker behavior.
- Never cache authenticated Supabase responses or private user data.
- Keep video/audio Range requests outside the Service Worker response cache.
- Load large optional datasets only when a feature needs them.
- Keep iOS Safari and Android Chrome install and offline paths in regression tests.
- Bump the Service Worker version using `node scripts/sw-version.mjs` after runtime asset changes.

## Existing repository constraints

- `src/app/*.js` is the source of `js/app.js`; build with `node scripts/build-app.mjs`.
- Do not hand-edit generated `js/app.js`.
- Do not hand-edit generated `data/book-words.json`.
- Keep R2 media and existing scheduled content workflows working.
- Make changes on feature branches and merge only after tests and regression checks pass.

## Initial domain module

`src/platform/entitlements.mjs` provides pure, testable subscription state and UI feature checks. It is not a security boundary and is not wired to the UI until the current auth/profile lifecycle is fully mapped.
