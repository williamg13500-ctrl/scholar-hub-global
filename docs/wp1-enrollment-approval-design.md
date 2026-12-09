# WP1 — Administrator-approved enrollment and lecture access

**Status:** Implemented on `feat/enrollment-approval-gates`; deployable migrations are tracked in `supabase/migrations/`. Not merged or deployed.

## Owner decision

Enrollment requests require administrator approval before lectures or other protected learning content become visible. Self-enrollment is a request only; it never activates access.

## Enrollment lifecycle

- `pending`: request submitted; no protected learning access.
- `active`: administrator approved; protected learning access granted.
- `rejected`: declined; no access.
- `suspended`: temporarily disabled; no access.
- `withdrawn`: student or administrator ended participation; no access.
- `completed`: course completed; no active lecture access by default.

Only administrators can change an enrollment's status. Students can read their own request and submit a pending request. They cannot update approval fields, self-activate, or delete the audit trail.

## Production migrations

The deployable migration sequence is:

1. `20261209090000_secure_learning_rls.sql`
2. `20261209090100_approval_required_enrollment.sql`
3. `20261209090200_server_authoritative_quizzes.sql`
4. `20261209090300_lectures_signed_in_only.sql`
5. `20261209090400_active_enrollment_coursework_rls.sql`
6. `20261209090500_server_authoritative_assignment_submissions.sql`

The local PostgreSQL integration harness applies these exact files in this order and reapplies them to check idempotency. It uses a disposable local cluster and clears external database environment variables.

## Production audit findings (2026-12-09)

- The live database still has the legacy enrollment schema and public content policies; none of the six migrations is applied. The repository also has a separate pending governance migration (20261129090000) absent from production; resolve its scope before using an apply-all-pending migration command.
- There is one existing JavaScript Essentials enrollment from 2026-08-28 with no progress recorded. Eligibility has not been established.
- Migration 005 intentionally backfills existing enrollments to `pending`. Do not auto-activate the existing row; an administrator should approve it only after confirming eligibility.
- The production `faculty_lectures` table currently has zero rows, so there are no existing lectures to map to a course.
- The current production site remains on `main`; this feature branch has not been merged or deployed.

## Release requirements

1. The owner reviews the existing JavaScript Essentials enrollment and confirms whether it is eligible for approval.
2. Merge the validated feature branch and apply the six migrations through the normal Supabase migration process, not ad-hoc SQL.
3. Deploy the merged application.
4. Verify student request/pending/approved flows, administrator review queue, AI Tutor, quiz and coursework access, production sitemap/canonicals, faculty identity data, and actual post-deployment database access behavior.

No production data, policies, schema objects, or deployment have been changed by this work so far.
