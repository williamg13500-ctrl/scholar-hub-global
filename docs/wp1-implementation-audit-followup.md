# WP1 implementation audit — release status

**Scope:** Feature-branch source, deployable Supabase migrations, generated Edge Functions, CI, and a read-only inspection of the connected production database. The production database and live application have not been changed by this audit.

## Implemented on the feature branch

- Student enrollment requests use the pending lifecycle state. Course list/detail screens distinguish pending, active, rejected, suspended, withdrawn and completed states; duplicate requests return the existing status instead of being reported as a new request.
- The administrator panel has a dedicated enrollment-review queue, separate from admissions applications, with status filters, reviewer notes, approval, rejection, suspension and reactivation actions. Database audit fields record the reviewer and decision time.
- RLS migrations require active status for lesson bodies/resources, quizzes, standalone lectures, assignments, lesson progress and coursework submission. Students cannot self-activate, update or delete their enrollment records.
- Standalone faculty lectures require a linked course before publication. Student visibility is limited to published lectures for courses with active enrollment; administrators retain access to unassigned and draft records.
- Public course catalogue availability uses course_teaching_summary(), which returns course IDs and aggregate published lesson counts/minutes rather than lesson IDs/titles, module titles or assignment instructions.
- The AI Tutor checks active enrollment before assembling lesson context and preserves administrator access through the has_role check. Course and lesson screens also preserve administrator access.
- The generated MCP Edge Function is updated with the source tools: course listings report enrollment status and assignment listings require active enrollment.
- Quiz grading is server-authoritative, validates quiz identity and answer indexes, serializes attempts, enforces the attempt limit and reveals answer keys only on a passing or final allowed attempt. The answer-bearing base table is protected by administrator-only RLS; students use the answer-free view.
- Coursework submission/finalization and grading use server-authoritative RPCs. The internal recalc_course_progress helper is no longer executable by anon/authenticated clients.
- Generated Supabase types and student/admin UI are updated for the enrollment lifecycle.

## Deployable migration packaging

The six release migrations are now in the standard `supabase/migrations/` directory, after the latest tracked production migration. The local PostgreSQL integration harness applies these exact deployable files in dependency order and re-applies each to verify idempotency:

1. `20261209090000_secure_learning_rls.sql`
2. `20261209090100_approval_required_enrollment.sql`
3. `20261209090200_server_authoritative_quizzes.sql`
4. `20261209090300_lectures_signed_in_only.sql`
5. `20261209090400_active_enrollment_coursework_rls.sql`
6. `20261209090500_server_authoritative_assignment_submissions.sql`

The local fixture is disposable and the harness clears external database environment variables before starting; it does not connect to production.

## Automated validation evidence

On the current feature-branch head `15f2a72029aae00fca76caeda2c269ba74d5a708`, GitHub Actions Quality checks run `48345712359` and CodeQL run `48345712071` both completed successfully. The quality log confirms:

- Shared Scholars AI Deno tests and changed Edge Function type-check passed.
- The disposable PostgreSQL suite passed the learning-content and enrollment approval role matrix, quiz answer secrecy/index/count/attempt-limit tests, and coursework submission/grading controls.
- 19 test files and 154 unit tests passed.
- Lint, TypeScript, production build, SEO/sitemap checks and CI backend-isolation checks passed.
- The generated sitemap contained 311 unique canonical URLs; live production verification confirmed 311 canonical URLs and 24 critical routes reachable.
- Faculty identity verification passed for 8 official profiles; no faculty photo fields are published.
- npm production audit found 0 vulnerabilities; Bun audit found none across 476 packages.
- CodeQL completed successfully for the same feature-branch head.

Any subsequent source commit must be validated on its own head before release.

## Read-only production database findings (2026-12-09)

- The connected Supabase project is enabled and the live project is still on the `main` commit, not this feature branch.
- The production migration history ends at `20261127090000`; none of the six new enrollment/access migrations is applied.
- The production `enrollments` table has one existing row and does not yet have the approval lifecycle columns.
- That existing row belongs to JavaScript Essentials, dated 2026-08-28, and has no progress recorded. Its student's eligibility has not been established by this audit.
- `faculty_lectures` currently has zero rows, so there are no existing published lectures to map to courses.
- Current production RLS policies still permit public reads of published lessons, lesson resources, assignments and lectures, and self-service enrollment writes.
- The storage bucket query returned no buckets.
- All production queries in this audit were read-only. No row, policy, schema object, or deployment was changed.

## Remaining release gates

1. The owner must review the one existing JavaScript Essentials enrollment. Migration 005 intentionally backfills it to `pending`; do not auto-activate it. Approve it after the migration only if the owner confirms eligibility.
2. Merge the validated feature branch and apply the six tracked migrations through the project's normal Supabase migration process, in the order above. Do not apply SQL by ad-hoc direct DDL.
3. Deploy the merged application and verify the actual production site, student request/pending/approved flows, administrator review queue, AI Tutor, quiz and coursework behavior, sitemap/canonicals, faculty identity data, and database access behavior after deployment.

## Explicit non-actions

- No production database query or write changed production state; inspection queries were SELECT-only.
- No migration has been applied to production.
- PR #42 remains open and draft; it has not been merged.
- No deployment or production content change has occurred.
