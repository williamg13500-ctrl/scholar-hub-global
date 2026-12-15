# Scholars University — Development Implementation Roadmap

Scope: development-only code, staged migrations, tests, and CI. No production migrations, writes, settings changes, publishing, or paid credits.

- [x] WP0: Staging environment guard (`src/lib/envGuard.ts` + tests) and idempotent staging seed/reset scripts (`scripts/staging/seed.ts`, `scripts/staging/reset.ts`)
- [x] WP1: Staged RLS/grants migration for lessons, modules, resources, quizzes, and `quiz_questions` (`supabase/migrations_staged/001_secure_learning_rls.sql`) + SQL policy tests (`supabase/tests/01_learning_rls.sql`)
- [x] WP2: Staged server-authoritative `quiz_attempts` and hardened `grade_quiz` migration with 3/day attempt cap and delayed reveal (`supabase/migrations_staged/002_server_authoritative_quizzes.sql`) + SQL tests (`supabase/tests/02_quiz_integrity.sql`)
- [x] WP3 (draft): Program completion schema draft scoped to AI Foundations first (`supabase/migrations_staged/003_program_certificates_draft.sql`) — awaits remaining academic rules (required courses/assignments/pass marks & legacy cert handling)
- [x] WP4: Isolated staging E2E guard & stubbed AI Tutor harness (`scripts/staging/e2e-journey.mjs`) + AI Tutor prompt policy guardrails (`supabase/functions/chat/index.ts`)
- [x] WP5: Remove swallowed persistence/query errors (`src/hooks/useAcademy.ts`), add accessible keyboard/ARIA attributes on quiz controls (`src/components/LessonQuiz.tsx`)
- [x] WP6: SEO/robots verified (`public/robots.txt` keeps `/auth` crawlable for `noindex` de-indexing, disallows private portal routes, `scripts/verify-seo-assets.mjs` passes)
- [x] WP7: CI workflow updates (`.github/workflows/quality.yml`) with production-ref safety guard
- [x] Verify: tests, lint (`--max-warnings 0`), staging guard, SEO check, and preview build

## Selected security findings (source-only; no live changes)
- [x] Protect review lessons through verified server sign-in and remove browser-bundled lesson data.
- [x] Remove the staging password fallback and test fail-closed seeding.
- [x] Keep caller-supplied tutor history out of privileged model roles and test the boundary.
- [x] Verify selected fixes: 181 tests pass; zero-warning lint; build OK typecheck; production build; all 42 review bodies absent from browser assets; visitor program/course browser checks pass.
- [x] Live quiz-result forgery protection applied: learners can no longer write quiz results directly (the attempt cap and delayed reveal in staged WP2 remain unapplied).
- [ ] Review function and tutor fixes await owner approval to deploy; existing staging passwords require rotation.
## First ad campaign (AI beginners)
- On hold by owner (15 Dec 2026): budget is $0, no paid ads. Resume only on the owner's request.
