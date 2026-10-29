# Assignments & Grading

> **ARCHIVED — completed (Assignments & Grading).** Current-state reference only; do not re-execute its phases. The authoritative plan and the current definition of Phase 3 are in `.lovable/plan.md`.

Add an assignment and submission system so instructors can create assignments and grade student work, and students can submit assignments and view their grades.

## What we will build

### Database schema

Two new tables:

- `assignments` — linked to a course. Fields: title, description, max_points, due_date, published, order_index.
- `submissions` — linked to an assignment and a student. Fields: content, file_url, status, submitted_at, grade, feedback, graded_at.

Both tables get row-level security so students can only see/submit their own work, while admins can manage everything.

### Admin panel

Add a new "Assignments" tab in `/admin` where an admin can:

- Select a course.
- Create, edit, and delete assignments for that course.
- See a list of submissions per assignment.
- Enter a grade and feedback for each submission.
- Publish/unpublish assignments.

### Student experience

On the course detail page (`/courses/:courseId`), enrolled students will see a new "Assignments" section listing the published assignments. Each assignment links to an assignment page where students can:

- Read the assignment description and due date.
- Submit text (and optionally a file URL) before the deadline.
- See their grade and feedback after grading.

### New routes

- `/courses/:courseId/assignments/:assignmentId` — assignment detail and submission page.

## Out of scope

- File uploads (we will use a URL field for now).
- Payments for graded courses.
- Notifications when grades are released.

## Technical details

- Use the existing migration tool for the two new tables.
- Follow the existing RLS pattern using `auth.uid()` and `has_role()` for admin checks.
- Add a trigger to update `updated_at` on both tables.
- Extend `src/integrations/supabase/types.ts` after the migration is applied.
- Reuse the existing gradient-card styling and `AppHeader` layout.
- Use the existing `useAuth` hook and `ProtectedRoute` for admin-only pages.
