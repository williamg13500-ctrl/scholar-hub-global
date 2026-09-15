# Scholars University product refinement

## Goal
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
