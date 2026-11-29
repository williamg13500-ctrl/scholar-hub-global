# Scholars University product refinement

> **Status (Oct 29 2026 reconciliation).** This is the authoritative current plan. The archived "AI Scholar: Studio + Academy Upgrade" plan (`.lovable/plan/ai-scholar-studio-academy-upgrade-2026-08-13.md`) is a completed, current-state reference: its "Phase 3 — Academy front end" (catalog, lesson viewer, quiz runner, Academy landing) is built and must not be executed again. The archived "Assignments & Grading" plan is also built (Admin → Assignments, submissions, grading). "Phase 3" from now on means only the section **Phase 3 — Focused public areas and faculty/lecture administration** below.


## Goal
Current authorized cycle (November 29): **Substantive academic development**, source-only. Preserve Phase 1 availability work, explicitly map legacy department ownership and transitive prerequisites, and author the priority AI-101 → AI-110 → AI-201 review curriculum (42 lessons, six proposed practical rubrics). Reuse existing codes/routes and distinguish the proposed sequence from current delivery. No publication/deployment, database migrations/writes, new imagery, external merges or production settings changes. See `curricula/ai-foundations/v1/README.md` and `curricula/IMPORT_PLAN_NOT_EXECUTED.md`; qualified review and separate import approval remain necessary. Do not advance unrelated Phase 3 work in this cycle.

### Next development priorities — starting with academic quality
- Draft framework: outcome evidence, workload measurement, rubric anchors, moderation, supported revision, integrity/due process and human-reviewed progression. Source-only; no new official pass mark or student entitlement.
- Strengthen AI Foundations with six executable synthetic practice references and instructor calibration guides, preserving current assessment IDs/requirements. Complete lesson-specific solutions and summative reports only after independent academic review.
- Prepare statistics, linear algebra, calculus and computing support in that provisional order; keep second/third programs behind complete prerequisite/content/assessment and pilot gates.
- Prepare, but do not claim to conduct, a real student pilot. Recruitment, educators, consent, privacy/retention approval and an authorized environment are required.
- No UI/auth/grading/database/route/wolf changes in this source-authoring slice. Validate reference calculations, draft gates, edition consistency, tests/lint and automatic preview health.

Turn the existing public university site and authenticated student area into one cohesive, production-style university platform while preserving the wolf welcome, authentication, learning records, course progress, certificates, projects, and security rules.

## Public university experience
- Replace the current landing-page visual language with a restrained institutional system: flatter surfaces, tighter radii, subtle borders and shadows, fewer gradients/glows, and denser typography and spacing.
- Keep the cinematic wolf welcome intact, then replace the oversized second homepage hero with a compact institutional overview and five direct entry points: Programs, Schools, Admissions, Research, and Student Portal.
- Make the main navigation expose focused destinations for Schools, Departments, Programs, Courses, Research, Labs, Community, Admissions, Faculty, and Lectures, with working active states and mobile navigation.
- Reuse the existing directory, detail, search, filtering, tab, breadcrumb, and catalog infrastructure instead of duplicating content.
- Add focused Research, Community, and Lectures routes where no dedicated page currently exists; preserve honest faculty relationship labels and avoid unsupported claims.
- Refine Admissions into a workflow-oriented page with clear stages and account/contact actions. Any application status shown will come from real stored data; otherwise the page will clearly present the next actionable step without inventing a status.

## Student application shell
- Introduce one shared authenticated layout used by Dashboard, Courses, course details, Assignments, Projects, AI Tutor, Profile, Admin, and Credentials.
- Add a persistent collapsible desktop sidebar, sticky top bar with global catalog search, notifications affordance, and profile menu, plus a compact mobile bottom navigation and overflow menu.
- Organize navigation around Dashboard, My Program, Courses, Assignments, Projects, Assessments, Academic Record, Credentials, Research, Career, Community, AI Tutor, and Profile.
- Connect destinations to existing enrollment, lesson progress, assignment, submission, certificate, project, and profile data. Views without backed records will use honest empty states and point to the relevant real action.
- Remove repeated standalone headers from portal pages so users retain context while moving between records.

## Academic records and interactions
- Add focused portal views for assignments, assessments, academic record, credentials, and program overview using existing records.
- Present transcript-style rows for enrolled courses, credits when available, completion/progress, submitted grades when available, and status. Do not calculate or display a GPA unless sufficient graded credit data exists.
- Standardize progress bars, status chips, loading/error/empty states, and confirmation feedback across courses, lectures, projects, and credentials.
- Keep all course, lesson, quiz, assignment, certificate, and enrollment operations wired to the current backend; do not replace them with mock data.
- Ensure public cards, portal rows, search results, filters, tabs, and accordions navigate or update state correctly.

## Technical implementation
- Build small shared components for the portal shell, page headings, record tables, status chips, progress displays, and empty states.
- Update route registration and legacy redirects without changing protected-route behavior.
- Consolidate visual tokens in the global theme and remove remote CSS font loading; load approved fonts safely from the document head or use a system fallback.
- Preserve the existing public `/courses` catalog and private `/portal/courses/*` learning routes.
- Update SEO metadata and sitemap entries for new public routes.
- Verify representative public and authenticated flows at desktop and mobile sizes, keyboard navigation, reduced motion, no horizontal overflow, TypeScript checks, tests, and production build.

## Scope guardrails
- Preserve the wolf video and howl experience.
- Preserve current auth, LMS, data, certificates, security policies, and honest faculty labels.
- Do not invent accreditation, partnerships, employment, application decisions, grades, GPA, research output, or student statistics.
- Existing real data remains authoritative; unavailable areas appear as explicit empty or unavailable states.

## Completed so far (not to be rebuilt)
- Academy: catalog, course/lesson/quiz/progress, certificates, AI tutor, AI-101/AI-110 content with lesson visuals (Phases 1-2 of the lesson visuals work, audited Oct 29).
- Student shell and records: Dashboard, My Program, Courses, Lectures (`/portal/lectures`), Assignments, Academic record, Credentials.
- Admissions application/review with real enrolment; Admin tabs for Admissions, Courses, Lessons, Assignments, Departments, Users.
- Public directories: Schools, Departments, Programs, Courses, Interdisciplinary, Faculty (reference scholars from static data), Labs, Studio, Admissions, About, Contact, Privacy, Search.

## Phase 3 — Focused public areas and faculty/lecture administration
In progress. Items 1, 2, 3 and 5 done (Oct 29); item 4 remains.

1. **Audit and reuse first.** Inventory existing routes, sections and data (Faculty, Labs, Experience, homepage research/community sections, `src/data/faculty.ts`, portal Lectures) and reuse them. Build a page only where a destination is genuinely missing. Current gaps: no public `/research`, `/community` or public `/lectures` route; lectures exist only inside the portal.
2. **Focused public pages** for Research, Community and Lectures, using existing catalog/faculty data and honest empty states. No invented research output, partnerships, events, members, statistics or contact details.
3. **Admin screens for faculty and lectures.** Faculty and lecture listings currently live in static source files, not the database. **Decided: Choice B (database-backed).** Done Oct 29: `faculty_members` and `faculty_lectures` tables (published-only public reads, admin-only writes via `has_role`, CHECK-constrained fields), Admin → Faculty and Admin → Lectures CRUD behind `AdminGuard` plus the existing admin-only route, public /faculty merges published records with the verified static reference list, /lectures lists published standalone lectures. No faculty or lectures seeded. Remaining: optional per-lecture public detail pages and lecture-to-course links if wanted.
4. **Assignment gaps (explicit, not absent).** Authoring and grading already exist. Remaining enhancements to scope: return-for-revision status, rubric/feedback templates, bulk grading view, and a browser-tested end-to-end submit-and-grade check.
5. Add new public routes to SEO metadata and the sitemap; verify desktop/mobile, keyboard, reduced motion, typecheck, tests and build.

Guardrails: keep existing routes, auth, data, RLS/security and the wolf welcome unchanged; keep honest faculty relationship labels.

## Dependencies on the founder (do not invent)
- Real logo/crest files and a postal address before replacing placeholders.
- DNS records for the `notify.aischolarhub.online` email domain.
- Any real faculty hires, research projects, community events or partnerships to be shown as fact.
