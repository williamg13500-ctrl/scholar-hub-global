# WP1 implementation audit — follow-up findings

**Scope:** Read-only source review on the enrollment-approval feature branch, plus narrowly scoped draft changes. No database writes or deployment.

## Confirmed source paths

### Enrollment and learning hooks
- `src/hooks/useAcademy.ts` inserts enrollment rows directly from `useEnrollInCourse`. The staged migration's default makes new rows pending; the student-facing flow still needs explicit pending-state messaging and duplicate-request handling.
- `useTouchLesson` previously updated `enrollments.last_lesson_id` as a student. The approval migration removes student UPDATE permission, so this hook was changed to record activity only in `lesson_progress` and no longer update the protected enrollment row.
- `useCourseDetail` and `useLessonDetail` fetch protected lesson/module/quiz/resource records. These rely on database RLS to prevent pending and non-enrolled users from seeing protected data; client-side route guards are not a security boundary.

### Public catalogue metadata exposure
- `src/hooks/usePublishedTeaching.ts` still queries lesson IDs/titles, module titles, and published assignment titles from public-facing catalogue code. This is not safe if those materials are intended to be hidden until approval.
- The public catalogue should consume a narrowly scoped aggregate RPC (course ID, published lesson count, estimated minutes only), not raw lesson/module/assignment rows. Update the consuming components and their tests together before applying RLS changes.
- Assignment visibility must be treated consistently with the owner's lecture-access rule; the safe default is to restrict assignment instructions to active enrollment while keeping course descriptions and course-level summary metadata public.

### AI Tutor
- `supabase/functions/chat/index.ts` authenticates the caller and uses a Supabase client carrying the caller's Authorization header to fetch lesson content. That makes database RLS the enforcement point for lesson-specific tutoring. Verify the function's runtime client role and RLS behavior in staging; never replace this with a service-role content query without an explicit active-enrollment check.
- The function currently builds lesson context from a requested lesson ID. Add an explicit active-enrollment check before context assembly as defense in depth, and return a non-revealing unavailable response for pending/rejected/suspended students.

### MCP learning tools
- `list_my_courses` originally treated every enrollment row as an active course. It now includes lifecycle status and reports pending requests as awaiting administrator approval with lectures locked.
- `list_my_assignments` originally used every enrollment row to determine assignment eligibility. It now queries only active enrollment rows.
- These source changes depend on the staged `status` column and generated database types, so they must ship together with the migration after complete testing.

## Remaining implementation work
1. Build a student enrollment-request state in the course UI: request, pending, active, rejected, suspended, withdrawn; do not imply lecture access until active.
2. Add a dedicated administrator enrollment-review queue with approve/reject/suspend/reactivate actions and reviewer notes.
3. Add active-enrollment checks to the AI Tutor edge function and all server-side learning tools that can access protected content.
4. Replace public lesson/module/assignment catalogue queries with safe course-level aggregate metadata.
5. Rework the staged quiz grader: active enrollment required; serialize per-user/per-quiz attempts to close the concurrent attempt-limit race; require an unambiguous quiz ID when a lesson has multiple quizzes; validate integer answer indices against each question's options.
6. Confirm RLS for lesson progress, submissions, assignments, quiz attempts, quiz question view, and certificates under every lifecycle state.
7. Run real typecheck, lint, unit tests, local RLS integration tests and production build. Earlier local RLS test execution failed because PostgreSQL initdb was run as root; that is not a passing test.
8. Verify the production sitemap, faculty identity data, deployed critical paths, and release blockers under the project's four release gates.

## Draft code changes made on this branch
- MCP course listing now exposes the enrollment lifecycle state rather than presenting pending requests as active.
- MCP assignment listing now requires active enrollment.
- Lesson activity no longer tries to update the enrollment approval record.
- Supabase generated types include the staged enrollment lifecycle fields.

## Explicit non-actions
- No SQL has been executed against production.
- No migration has been applied.
- No PR merge, deployment, publish, or production content changes have occurred.
- No test/build result is claimed by this audit.
