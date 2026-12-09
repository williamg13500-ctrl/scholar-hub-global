# WP1 — Administrator-approved enrollment and lecture access

**Status:** Draft committed to a feature branch. Not merged, not deployed, and not applied to Supabase.

## Owner decision
Enrollment requests require administrator approval before lectures or other protected learning content become visible. Self-enrollment is a request only; it never activates access.

## Verified current state
- `public.enrollments` has no status column.
- It has a unique constraint on `(user_id, course_id)`.
- Current policies allow users to insert, update, and delete their own enrollment rows.
- The live database currently contains one enrollment row. Its eligibility has not been verified.
- Existing lesson/resource/quiz policies use published content and/or enrollment existence, rather than an approved active state.
- The staged `is_enrolled_in_course(uuid)` helper currently checks only that an enrollment row exists.
- The current student enrollment hook inserts directly into `enrollments`.

## Proposed lifecycle
- `pending`: request submitted; no protected learning access.
- `active`: administrator approved; protected learning access granted.
- `rejected`: declined; no access.
- `suspended`: temporarily disabled; no access.
- `withdrawn`: student or administrator ended participation; no access.
- `completed`: course completed; no active lecture access by default.

Only administrators can change an enrollment's status. Students can read their own request and submit a pending request. They cannot update approval fields, self-activate, or delete the audit trail.

## Draft migration
`supabase/migrations_staged/005_approval_required_enrollment.sql` adds lifecycle/audit columns, replaces self-service update/delete policies, constrains student inserts to pending, adds an admin management policy, and changes `is_enrolled_in_course` to require `status = 'active'`.

Existing rows are deliberately backfilled to `pending`. The one existing live enrollment must be reviewed and explicitly approved if eligible. Do not auto-activate it.

## Required follow-up before applying
1. Update the student UI from direct enrollment insert to a request/pending state; add a clear admin approval queue and actions.
2. Update every content gate and server function to require active enrollment. In particular, staged migration 002 currently checks enrollment existence directly inside `grade_quiz`; change it to use the active-enrollment helper.
3. Replace public catalogue lesson/module/assignment-level queries with safe course-level metadata. Current `usePublishedTeaching.ts` queries lessons and modules.
4. Review AI Tutor edge-function access, lesson route guards, assignment access, quiz attempts, MCP learning tools, and progress updates.
5. Add tests for anonymous, authenticated non-enrolled, pending, active, rejected, suspended, withdrawn, completed, and administrator roles.
6. Run local database tests in a non-root PostgreSQL environment; the earlier root-based `initdb` attempt did not verify the staged RLS suite.
7. Reconcile existing enrollments with the owner before production migration.

## Safety notes
- This is a staged draft only. It must not be applied to production without explicit owner approval.
- No production data has been changed.
- The migration alone is not a complete feature: frontend request/review workflows and all other access paths must be completed and tested first.
- The status trigger assumes approvals are performed through an authenticated administrator session so `auth.uid()` identifies the reviewer.
