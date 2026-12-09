# WP1 implementation audit — release status

**Scope:** Feature-branch source, deployable Supabase migrations, generated Edge Functions, CI, and read-only inspection of the connected production database. The production database and live application have not been changed by this audit.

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

The six release migrations are tracked in the standard `supabase/migrations/` directory, after the latest migration already recorded in production. The local PostgreSQL integration harness applies these exact deployable files in dependency order and reapplies each to verify idempotency:

1. `20261209090000_secure_learning_rls.sql`
2. `20261209090100_approval_required_enrollment.sql`
3. `20261209090200_server_authoritative_quizzes.sql`
4. `20261209090300_lectures_signed_in_only.sql`
5. `20261209090400_active_enrollment_coursework_rls.sql`
6. `20261209090500_server_authoritative_assignment_submissions.sql`

The harness uses a disposable local PostgreSQL cluster and clears external database environment variables; it never connects to production. The unrelated draft `003_program_certificates_draft.sql` remains staged and is not part of this release.

## Automated validation evidence

On feature-branch head `f52673c77fc56452d9e22e791a1baa8303def846`:

- GitHub Actions Quality checks run `48353979259` completed successfully.
- CodeQL security analysis run `48353979182` completed successfully.
- Shared Scholars AI Deno tests and changed Edge Function type-check passed.
- The disposable PostgreSQL suite passed the learning-content and enrollment-approval role matrix, migration idempotency checks, quiz answer secrecy/index/count/attempt-limit tests, and coursework submission/grading controls.
- 19 test files and 154 unit tests passed.
- Lint, TypeScript, production build, SEO/sitemap checks and CI backend-isolation checks passed.
- The generated sitemap contained 311 unique canonical URLs. Live verification checked all 311 sitemap pages, all 6 image URLs, and confirmed all 311 sitemap/critical page routes reachable; the production sitemap matches the build. The prior 310-URL baseline changed because `/courses/aiml-101` and `/courses/data-101` were added while public `/lectures` was removed (it now redirects into the signed-in portal).
- Faculty identity verification passed for 8 official profiles; no faculty photo fields are published.
- npm production audit found 0 vulnerabilities; Bun audit found none across 476 packages.

## Read-only production database findings (2026-12-09)

- The connected Supabase project is enabled and the live project is still on the `main` commit `07967108b994013174746fd83c62ee1189791a6b`, not this feature branch. The published Lovable project currently reports `needs_attention` / `out_of_credits`.
- Production migration history ends at `20261127090000`; none of the six enrollment/access migrations is applied.
- The repository also contains an unrelated migration, `20261129090000_institutional_governance_foundation.sql`, absent from production history; all four governance tables are absent in production. A normal apply-all-pending operation would include it. It is outside this enrollment release. Its `prevent_policy_approval_mutation` function uses a lone `# WP1 implementation audit — release status

**Scope:** Feature-branch source, deployable Supabase migrations, generated Edge Functions, CI, and read-only inspection of the connected production database. The production database and live application have not been changed by this audit.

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

The six release migrations are tracked in the standard `supabase/migrations/` directory, after the latest migration already recorded in production. The local PostgreSQL integration harness applies these exact deployable files in dependency order and reapplies each to verify idempotency:

1. `20261209090000_secure_learning_rls.sql`
2. `20261209090100_approval_required_enrollment.sql`
3. `20261209090200_server_authoritative_quizzes.sql`
4. `20261209090300_lectures_signed_in_only.sql`
5. `20261209090400_active_enrollment_coursework_rls.sql`
6. `20261209090500_server_authoritative_assignment_submissions.sql`

The harness uses a disposable local PostgreSQL cluster and clears external database environment variables; it never connects to production. The unrelated draft `003_program_certificates_draft.sql` remains staged and is not part of this release.

## Automated validation evidence

On feature-branch head `f52673c77fc56452d9e22e791a1baa8303def846`:

- GitHub Actions Quality checks run `48353979259` completed successfully.
- CodeQL security analysis run `48353979182` completed successfully.
- Shared Scholars AI Deno tests and changed Edge Function type-check passed.
- The disposable PostgreSQL suite passed the learning-content and enrollment-approval role matrix, migration idempotency checks, quiz answer secrecy/index/count/attempt-limit tests, and coursework submission/grading controls.
- 19 test files and 154 unit tests passed.
- Lint, TypeScript, production build, SEO/sitemap checks and CI backend-isolation checks passed.
- The generated sitemap contained 311 unique canonical URLs. Live verification checked all 311 sitemap pages, all 6 image URLs, and confirmed all 311 sitemap/critical page routes reachable; the production sitemap matches the build. The prior 310-URL baseline changed because `/courses/aiml-101` and `/courses/data-101` were added while public `/lectures` was removed (it now redirects into the signed-in portal).
- Faculty identity verification passed for 8 official profiles; no faculty photo fields are published.
- npm production audit found 0 vulnerabilities; Bun audit found none across 476 packages.

## Read-only production database findings (2026-12-09)

- The connected Supabase project is enabled and the live project is still on the `main` commit, not this feature branch.
- Production migration history ends at `20261127090000`; none of the six enrollment/access migrations is applied.
 as a dollar-quote delimiter (`AS $ ... $;`), which is invalid PostgreSQL syntax. Do not run an apply-all migration operation until this migration is explicitly deferred from the release or repaired, tested and approved for inclusion.
- The production `enrollments` table has one existing row and does not yet have the approval lifecycle columns.
- The existing row is for JavaScript Essentials, enrolled 2026-08-28. Its `progress` field is 0, but `last_lesson_id` points to “The DOM and events” and there are two incomplete `lesson_progress` rows. The earlier note that no progress was recorded was inaccurate. The learner's eligibility has not been established.
- A separate learner has 11 incomplete Python for Artificial Intelligence `lesson_progress` rows but no matching enrollment record; this learner is not the JavaScript Essentials enrollee. Migration 005 will not create an enrollment for this learner. The owner should decide whether to invite a new enrollment request; do not create or activate an enrollment automatically.
- Migration 005 intentionally backfills the one existing enrollment to `pending`; do not auto-activate it. Approve it only after the owner confirms eligibility.
- `faculty_lectures` currently has zero rows, so there are no existing lectures to map to courses.
- Current production RLS policies still permit public reads of published lessons, lesson resources, assignments and lectures, and self-service enrollment writes.
- The storage bucket query returned no buckets.
- All production queries in this audit were read-only. No row, policy, schema object, or deployment was changed.

## Remaining release gates

1. The owner reviews the JavaScript Essentials enrollment and the separate Python-for-AI progress-only learner. Confirm eligibility for the existing enrollment and decide whether the progress-only learner should be invited to submit a new request. Neither learner is auto-approved or auto-enrolled.
2. Resolve the unrelated governance migration: defer it from this release or repair and test it before explicitly including it. Do not run apply-all-pending while its scope and invalid SQL remain unresolved.
3. Enable `main` branch protection and require the Quality Checks and CodeQL workflows before merging; GitHub currently reports `protected: false` for `main`.
4. After owner decisions, merge the validated feature branch and apply only the six enrollment/access migrations through the normal Supabase migration process, in the order above. Do not apply SQL by ad-hoc direct DDL.
5. Deploy the merged application and verify the actual production site, student request/pending/approved flows, administrator review queue, AI Tutor, quiz and coursework behavior, sitemap/canonicals, faculty identity data, and database access behavior after deployment.

## Explicit non-actions

- No production database query or write changed production state; inspection queries were SELECT-only.
- No migration has been applied to production.
- PR #42 remains open and draft; it has not been merged.
- No deployment or production content change has occurred.
