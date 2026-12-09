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


## Additional implementation pass — 2026-12-09

### Completed on the feature branch (not deployed)
- Standalone `faculty_lectures` now has a nullable course association in the staged migration. Student SELECT is limited to published lectures whose linked course has an active enrollment; administrators retain access. Existing unassigned lectures remain unavailable to students until an administrator maps them.
- The lecture admin form now requires a course association before a lecture can be published, and generated Supabase types / lecture queries include the course link.
- The public teaching-availability hook now calls `course_teaching_summary()` and returns aggregate lesson counts and minutes only. It no longer queries public lesson titles/IDs, module titles, or assignment titles.
- Public course catalogue pages now display aggregate teaching availability only; lesson/module/assignment metadata is not rendered there.
- Course-availability tests now exercise the aggregate-only model.

### Still blocking release
1. Student enrollment request UI must display the full lifecycle and submit pending requests safely, including duplicate-request handling.
2. Administrator enrollment-review queue must support approve, reject, suspend, reactivate and reviewer notes; the existing Admissions queue is for admissions applications, not enrollment requests.
3. Audit every route, RPC, Edge Function and MCP tool for active-enrollment enforcement; preserve administrator access and avoid leaking course content through alternate paths.
4. Quiz grader migration and quiz question access need role/lifecycle integration tests against the actual staged migration sequence.
5. Add role-matrix RLS tests covering anon, signed-in non-enrolled, pending, active, rejected, suspended, withdrawn, completed and admin for lessons, standalone lectures, assignments, submissions, progress, quiz questions/attempts and certificates.
6. Resolve the production dependency audit failure reported by CI: vulnerable `cross-spawn` and nested `katex` versions are in the npm production lockfile. Do not use `npm audit fix --force` without reviewing the resulting dependency graph and compatibility.
7. Run CI on the final branch head and verify all required jobs pass. The prior successful build/SEO/sitemap/faculty checks belong to an earlier commit and do not validate subsequent changes.
8. Re-run the local RLS integration harness in a non-root PostgreSQL environment; a root-based initdb failure is not a pass.
9. After all source/test gates pass, review the existing enrollment row before approving it, apply staged migrations in a dependency-safe order, and verify the deployed site and database access behavior.

No production database change, migration, merge or deployment has been made.


### Student and administrator workflows now present on the branch
- Course detail and course-list screens now treat enrollment as active only when `status = 'active'`; new students submit a request and see a pending-approval message rather than a false enrolled state.
- The admin panel now has a separate Enrollment review queue, with status filters, reviewer notes, approval, rejection and suspension/reactivation actions. This is distinct from the admissions-application queue.
- Both the public course catalogue and the signed-in course browser use the aggregate teaching summary RPC rather than querying lesson rows to calculate public availability.

### Expanded local RLS integration harness
- The disposable PostgreSQL fixture now includes standalone lectures, assignments, submissions, lesson progress and the auth.users table needed by the review audit FK.
- The harness applies 001, 005, 002, 004 and 006 in dependency order, repeats the staged migrations to check re-runnability, then exercises the access matrix.
- Added assertions for student self-activation denial, active-only lesson/lecture/assignment/quiz/progress access, quiz grading, coursework submission, admin approval audit attribution, and the database constraint preventing publication of unassigned standalone lectures.
- CI now installs PostgreSQL and runs the local harness. The first run exposed that the GitHub runner lacked the `initdb` binary; the workflow now installs the PostgreSQL server package before running the harness. The corrected run is still pending validation.
