# Scholars University — Secure Learning, Program Certificates and Isolated Testing (Development Plan)

## Verified current state (read-only, 29 Nov 2026)
- `lessons`: policy "Public can view published lessons" lets anyone (incl. anon) read full `content`, `transcript`, `resources`, `video_url`.
- `lesson_resources`: readable by anon/authenticated for any published lesson.
- `modules`: readable by anon for published courses (outline — acceptable as public).
- `quizzes`: any signed-in user can read rows of published lessons, including the `questions` jsonb (may carry answers).
- `quiz_questions`: no SELECT policy; view `quiz_questions_public` is `security_invoker=true`, so non-admin students get zero rows through it.
- `quiz_attempts`: "Users insert own quiz attempts" allows direct client inserts with arbitrary `score/percent/passed` — forged passes count toward progress and certificates.
- `enrollments`: self insert/update/delete allowed; progress columns protected by trigger.
- `issue_certificate(_course_id)` issues a per-course certificate at 100% course progress — conflicts with decision 2.
- 27 migration files; CI workflows: `quality.yml`, `codeql.yml`, `dependency-remediation.yml`.

## Work packages

### WP0 — Isolated staging environment (P0, blocks all E2E) — ~3–4 days
- Separate Lovable Cloud/backend project for staging; never the current instance (which serves preview + production).
- Config guard: `src/lib/envGuard.ts` asserts `VITE_APP_ENV` and refuses to run E2E/seed scripts if the backend ref equals the production ref; CI fails if a test job's URL matches production.
- Migrations replayed from `supabase/migrations/` into staging (also proves reproducibility, WP7).
- Seed script `scripts/staging/seed.ts`: test students (enrolled A, enrolled B, unenrolled C), instructor, admin; one test program, 2 courses, lessons, quizzes, one graded assignment. Emails on a reserved test domain; all rows tagged.
- Lifecycle: reset → seed → run → teardown; idempotent.
- Owner input: approve creating a staging project and any cost it carries.
- Acceptance: seed/reset runs twice cleanly; guard demonstrably refuses the production ref.

### WP1 — Lesson and material authorization (P0) — ~3 days
- Migration: replace public lesson SELECT with: admin OR (published AND enrolled in course). Public metadata via a `lessons_public` view (id, title, slug, objective, order, estimated_minutes, module_id, course_id, `is_preview`) — no body/transcript/resources.
- Add `lessons.is_preview boolean default false`; preview lessons readable by anyone (owner marks which).
- `lesson_resources`: enrolled or admin only.
- `quizzes`: hide `questions` jsonb from students (column revoke or move to a staff-only table); students read quiz metadata only if enrolled.
- `quiz_questions`: add enrolled-only SELECT through a security-definer function returning question text/options without `correct_answer`, `correct_answers`, `accepted_answers`, `explanation`; drop or redefine `quiz_questions_public` accordingly.
- Instructor role: currently only `admin` exists in `app_role`; propose `instructor` scoped by a `course_staff` table (owner decision).
- Update `useAcademy.ts`, `LessonPage.tsx`, `PublicLecturesPage.tsx`, catalog pages to use public views and show "Enroll to study" states.
- Tests (pgTAP-style SQL in `supabase/tests/` run in staging): anon, enrolled, unenrolled, other learner, instructor, admin × lessons/resources/quizzes/questions/attempts.
- Acceptance: anon and unenrolled cannot fetch any lesson body or question via REST; enrolled can; admin sees all.

### WP2 — Server-authoritative quizzes (P0) — ~2–3 days
- Drop the client INSERT policy on `quiz_attempts`; revoke INSERT from `authenticated`. Only `grade_quiz` writes attempts.
- `grade_quiz`: read questions from one source of truth, validate answer array length/types, support retake rules (owner: unlimited / cap / cooldown), reveal answers only after submission and per reveal policy.
- Lesson progress: keep trigger guards; add tests that completed progress cannot be reset or reassigned to another user/lesson.
- Tests: forged insert rejected; cross-user and unenrolled grading rejected; reveal not exposed before submit.

### WP3 — Program completion and certificates (P0 design, P1 build) — ~4–6 days after decisions
- Tables: `program_versions` (program, version, effective dates), `program_requirements` (course, required, min grade), `program_assessment_requirements` (assignment/project, pass mark), `program_enrollments` (student, version, status: active/withdrawn/completed), `certificate_events` (issue/revoke, reason, actor).
- Function `evaluate_program_completion(user, program_version)` returns per-requirement status; `issue_program_certificate` issues only when all pass; admin `revoke_certificate`.
- Retire per-course `issue_certificate` (keep existing rows readable; owner decides how to treat them).
- `verify_certificate` returns program name, version, issue date, status (valid/revoked).
- Align wording: `CredentialsPage.tsx`, `Footer.tsx`, `AcademicRecordPage.tsx`, verification page.
- Tests: 100% course progress alone never issues; missing graded project blocks; revoked shows revoked.

### WP4 — Isolated E2E journey (P1) — ~3 days, after WP0–WP3
- Playwright in staging: sign up → enroll → open lesson → quiz → assignment submit → instructor grades → program evaluation → certificate → verify → reload persistence.
- AI Tutor/chat tested with a stub gateway (no paid calls); assert no YouTube/other-university links in responses and system prompts.

### WP5 — Error handling and accessibility (P1) — ~2 days
- Remove swallowed errors in hooks (`useAcademy.ts`, `usePortalRecords.ts`, enrollment/progress writes) — surface toasts and logged errors.
- Axe checks on lesson, quiz, record, certificate pages; keyboard quiz flow.

### WP6 — SEO/indexing (P1) — ~1 day
- Canonical host decision (apex vs www), sitemap regenerated from public routes only, robots disallow portal/auth; verify via Search Console after publish.

### WP7 — CI and migration reproducibility (P0 for release) — ~2 days
- `quality.yml`: install, `tsgo -b --noEmit`, `eslint --max-warnings 0`, `vitest run`, `vite build`, migration replay into an ephemeral database, SQL policy tests. No job holds production secrets.
- Limitation: platform preview builds are not a substitute; CI is the evidence.

## Backlog and order
- P0: WP0 → WP1 → WP2 → WP7; WP3 design + owner decisions in parallel.
- P1: WP3 build → WP4 → WP5 → WP6.
- P2: instructor scoping UI, curriculum version migration tooling, certificate PDF.
- Total ≈ 4–5 weeks of development.

## Owner / academic decisions required (before WP3 build)
1. Which programs carry certificates first (recommend AI Foundations only).
2. Required course set per program and minimum course pass definition.
3. Required graded assignments/projects and pass marks.
4. Quiz retake policy and answer-reveal policy.
5. Withdrawal, exceptions, and retake effect on completion.
6. Fate of existing per-course certificates.
7. Instructor role scoping; which lessons are public previews.
8. Canonical domain; approval of staging project.
Legal: certificate wording review (no accreditation claims).

## Autonomous after approval
WP0 code/scripts (once staging exists), WP1, WP2, WP5, WP6 code, WP7. Needs input: WP3 rules, preview list, instructor scope, faculty identity verification, production migration and publish.

## Release checklist
- [ ] CI green: typecheck, lint, tests, build, migration replay, policy tests.
- [ ] Staging E2E journey passes with seeded users only.
- [ ] Anon/unenrolled cannot read lesson bodies, resources, questions or keys.
- [ ] Forged quiz attempts impossible.
- [ ] Certificates only by program evaluation; wording consistent.
- [ ] Faculty identities/media/affiliations verified by owner.
- [ ] Sitemap/canonical/indexing verified.
- [ ] Owner authorizes production migration; post-deploy critical workflows verified on production without test writes.
