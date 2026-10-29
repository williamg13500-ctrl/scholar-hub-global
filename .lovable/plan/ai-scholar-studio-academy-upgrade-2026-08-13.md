# AI Scholar: Studio + Academy Upgrade

> **ARCHIVED — completed (Academy upgrade).** Current-state reference only; do not re-execute its phases. The authoritative plan and the current definition of Phase 3 are in `.lovable/plan.md`.

The site's design and studio side stay as they are. The gap is the Academy: the database currently has **zero** courses, lessons, quizzes or paths, so every learning screen renders empty. This plan adds the missing structure, real content, and the learning experience on top of it.

## What exists already (reused, not rebuilt)
- Auth with student/staff/client sign-up, OTP email verification, roles table, protected routes
- Tables: departments, courses, lessons, quizzes, quiz_questions, quiz_attempts, lesson_progress, enrollments, assignments, submissions, certificates, project_requests
- Pages: courses catalog, course detail, lesson viewer, assignment, certificate, admin panel, AI chat (backed by a working AI function)
- Homepage sections + dark/blue design system

## Phase 1 — Data model for paths and richer courses
Add to the backend:
- `learning_paths` (title, slug, summary, order) and `path_courses` linking courses to paths in order
- New course columns: `slug`, `category` (AI / Software Development / Web Development / Automation / Data / Cybersecurity), `skills` (text array), `icon`, `published`
- New lesson columns: `objective`, `resources` (links), `estimated_minutes`
- `quizzes`: add `passing_score`; `quiz_questions`: add `question_type` (single / multi / true-false / short answer)
- Course progress recalculated from real lesson completions + quiz passes (database function), so percentages are never faked
- Access rules: students read published content and only their own progress/attempts/submissions; admins manage everything

## Phase 2 — Real content (5 learning paths)
Seed authored content, not placeholders: Technology Foundations, Web Development, AI & Machine Learning, Automation & Business Systems, Software Engineering. Each path gets courses; each course gets lessons following **Learn → Practice → Test → Build → Complete**, with objective, explanation, code examples where relevant, a practice activity, and a knowledge-check quiz with explanations. Each path ends with a real project assignment (objective, requirements, skills, instructions, submission area).
Instructor is listed as "AI Scholar Academy" — no invented people, stats, or testimonials.

## Phase 3 — Academy front end
- `/academy` landing: hero ("LEARN THE TECHNOLOGY. BUILD THE FUTURE."), Explore Courses / Start Learning CTAs, why-Academy points, the five paths with live course counts and your progress
- `/academy/paths/:slug` path page: ordered courses, progress, project
- Rebuilt `/courses` catalog: search + level and category filters, real lesson counts, skills, duration, enrollment state, Start/Continue
- Course detail and lesson viewer: desktop sidebar of lessons, mobile collapsible nav, sticky progress, prev/next, code blocks, resources, quiz and project inline
- Quiz runner supporting the four question types with scoring, per-question feedback, explanations and a pass threshold, saved to the account

## Phase 4 — Dashboard, certificates, assistant
- `/dashboard`: continue learning, my courses, path completion, recent activity, achievements, recommended next courses — all from the signed-in user's data
- Certificate issued only when every required lesson, quiz and project of a course is genuinely complete; public `/verify/:certificateId` check page
- AI Learning Assistant reusing the existing AI function, scoped to the current lesson, tuned to explain and hint rather than hand over assignment answers

## Phase 5 — Studio, contact, admin, audit
- Studio service detail content (what we build / who it's for / example use cases / CTA) and a validated "Start a Project" form saving to the backend
- `/contact` page with three intents (project, academy, general), validation, loading/success/error states — success only on a real save
- Admin: manage paths, courses, lessons (reorder), quizzes and questions, passing scores, projects, publish state, enrolled students and their progress — admin-only
- Full click-through audit at 375 / 390 / 430 px: every nav item, CTA, form and button either works or is clearly marked unavailable

## Notes
- Navigation becomes: Home, Studio, Academy, Courses, About, Contact, plus Student Dashboard when signed in
- No accreditation claims on certificates
- No API keys in frontend code; all AI calls stay server-side
