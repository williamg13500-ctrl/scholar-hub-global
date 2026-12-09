# WP1 implementation audit — current release status

**Scope:** Source, staged SQL, generated Supabase Edge Function, and CI review for the administrator-approved enrollment release. This document describes the feature branch only; it does not describe production as updated.

## Implemented on the feature branch

- Student enrollment requests use the pending lifecycle state. Course list/detail screens distinguish pending, active, rejected, suspended, withdrawn and completed states; duplicate requests return the existing status instead of being reported as a new request.
- The administrator panel has a dedicated enrollment-review queue, separate from admissions applications, with status filters, reviewer notes, approval, rejection, suspension and reactivation actions. Database audit fields record the reviewer and decision time.
- Staged RLS policies require active status for lesson bodies/resources, quizzes, standalone lectures, assignments, lesson progress and coursework submission. Students cannot self-activate, update or delete their enrollment records.
- Standalone faculty lectures require a linked course before publication. Student visibility is limited to published lectures for courses with active enrollment; administrators retain access to unassigned and draft records.
- Public course catalogue availability uses course_teaching_summary(), which returns course IDs and aggregate published lesson counts/minutes rather than lesson IDs/titles, module titles or assignment instructions.
- The AI Tutor checks active enrollment before assembling lesson context and preserves administrator access through the has_role check. Course and lesson screens also preserve administrator access.
- The generated MCP Edge Function is updated with the source tools: course listings report enrollment status and assignment listings require active enrollment.
- Quiz grading is server-authoritative, validates quiz identity and answer indexes, serializes attempts, enforces the attempt limit and reveals answer keys only on a passing or final allowed attempt. The answer-bearing base table is protected by administrator-only RLS; students use the answer-free view.
- Coursework submission/finalization and grading use server-authoritative RPCs. The internal recalc_course_progress helper is no longer executable by anon/authenticated clients.
- Generated Supabase types and student/admin UI are updated for the enrollment lifecycle.

## Automated validation evidence

On feature-branch commit 90f9bd4ea0cf6b89efc95ac61325a71cc4aaf276, GitHub Actions Quality checks run 48344334132 completed successfully:

- Shared Scholars AI Deno tests passed.
- Disposable local PostgreSQL harness applied staged migrations in dependency order, re-applied them to check idempotency, and passed the anon/non-enrolled/pending/active/rejected/suspended/withdrawn/completed/admin access matrix.
- Quiz tests covered answer secrecy, invalid indexes, answer-count mismatch, passing/final-attempt reveal behavior and the attempt cap.
- Lint, unit tests, CI production-backend isolation, TypeScript, production build, SEO/sitemap checks, live production sitemap/critical-route checks, faculty identity verification, npm production audit and Bun production audit passed.

The CodeQL analysis for that same commit was still running when this status was written. Any subsequent source commit must be validated on its own head before release.

## Remaining production gates

1. Connect the Supabase project and inspect the actual production migration history, schema, RLS policies, storage access configuration and existing enrollment/lecture rows. The local fixture is not a substitute for production database inspection.
2. Review each existing enrollment before the staged backfill changes it to pending. Do not bulk-activate existing rows. Approve only records the owner confirms are eligible.
3. Identify any already-published faculty_lectures rows without a course association. They remain unavailable to students until an administrator maps them to the correct course.
4. Apply the staged migrations only after the production review, in this dependency order: 001_secure_learning_rls.sql, 005_approval_required_enrollment.sql, 002_server_authoritative_quizzes.sql, 004_lectures_signed_in_only.sql, 006_active_enrollment_coursework_rls.sql, 007_server_authoritative_assignment_submissions.sql.
5. Deploy the application and verify the deployed site, critical student/admin flows, production sitemap/canonical URLs, faculty identity data and actual database access behavior after deployment.

## Explicit non-actions

- No production database query or write has been made in this pass.
- No staged migration has been applied to production.
- PR #42 has not been merged; no deployment or production content change has occurred.
- The production site remains unchanged.
