## University product refinement
## Academic standards and AI Foundations completion (November 29, source-only)
- [x] Draft outcome/workload/assessment/moderation/resubmission/integrity/progression framework; no official policy changes
- [x] Add six executable synthetic practice references and criterion-specific instructor guides for AI-101/AI-110/AI-201
- [x] Prepare supporting-course priorities and second/third-program readiness gates without expanding delivery claims
- [x] Prepare real student pilot protocol; no recruitment, data collection or invented results
- [ ] Independently review all 42 lesson practice solutions and six summative reference reports; qualified educators required
- [ ] Run real student pilot — requires approved participants, educators, consent and teaching environment
- [ ] Approve policy and later import separately; production changes remain prohibited

## Substantive academic development (November 29, source-only)
- [x] Inspect hierarchy and current teaching; document legacy gaps and explicit ownership
- [x] Author reviewable AI Foundations → Applied ML curriculum, progression, resources and assessment keys/rubrics
- [x] Expose proposed curriculum safely on existing program/course routes, distinct from live teaching
- [x] Validate relationships, coverage, cycles, routes, tests/lint and read-only browser views
- [ ] Qualified academic review, learner workload pilot and assessment-policy approval required before official delivery
- [ ] Later import requires separate owner approval; unapplied plan in curricula/IMPORT_PLAN_NOT_EXECUTED.md

## Academic and visual Phase 1 (development only, November 29)
- [x] Verify catalog teaching availability and remove unsupported study mappings
- [x] Review AI-101/AI-110, prepare unapplied content corrections and align public assessment claims
- [x] Fix concrete lesson math/image accessibility issues without replacing media
- [x] Run tests/lint and preview checks; record remaining approved-data tasks
- [ ] Apply academic corrections to live lessons/quizzes — blocked on separate database-change approval; source proposal is unapplied
- [ ] Approve assignment rubrics and validate total workload — academic-owner decision needed

- [x] Audit public and student navigation, routes, and shared layouts
- [x] Build the persistent student shell (sidebar, top bar, mobile tab bar)
- [x] Add Assignments, Academic record and Credentials portal views on real records
- [x] Reduce decorative gradient/glow effects on public page headers and final CTA
- [x] Real admissions workflow: applications + events tables, review RPC, applicant screen, My program, admin admissions queue
- [x] Assignments authoring + admin grading queue on stored submissions (exists in Admin → Assignments; Oct 29 audit fixed student-name lookup, blank due dates, list refresh and server-side grade bounds)

- [x] Refine public homepage (merge wolf welcome and hero into one intro)
- [x] Phase 3 slice 1: public /research, /community and /lectures pages with honest empty states (Oct 29)
- [x] Phase 3: database-backed faculty and lecture admin (Choice B) with admin-only access, tests and browser CRUD check (Oct 29)
- [x] Visual refresh: text-free subject illustrations on school/program/course cards, page headers and student dashboard (Oct 29)
- [ ] Phase 3: assignment enhancements — return-for-revision, rubrics, bulk grading, end-to-end browser check (authoring/grading already exist)

## AI Foundations curriculum (done)
- [x] Replaced the pack howl with a single-wolf howl asset (public/media/wolf-howl.mp3) and prevented overlapping playback
- [x] Seeded AI-101 Python for Artificial Intelligence and AI-110 Mathematics for Machine Learning: 6 modules, 24 substantive lessons, 24 quizzes, 4 assignments (scripts/academy-seed/ai_foundations_*.py)
- [x] Courses carry catalog codes, so accepting an AI Foundations application enrols the student in both
- [x] Portal lecture library at /portal/lectures built from real lessons and progress
- [ ] Real logos and institutional contact details still needed from the founder before replacing placeholders

## Honest claims + email domain (Sep 2026)
- [x] Remove "— nothing more." from Honest Claims on About page
- [x] Fix lessons RLS: anon can only read published lessons (PUBLIC_UNPUBLISHED_CONTENT)
- [ ] Set up email infrastructure for notify.aischolarhub.online

## Cinematic public experience (October 2026)
- [x] Unify homepage around the existing wolf film and institutional brand
- [x] Add interactive learning sequence and image-led catalog pathways
- [x] Refine shared public navigation, footer, tokens and metadata
- [x] Verify homepage desktop/mobile/reduced-motion layouts

## Uploaded site improvement brief (October 2026)
- [x] Refine homepage copy and focused discovery, mission, FAQ and contact sections
- [x] Fix navigation sizing, keyboard access and mobile layout
- [x] Add privacy route, metadata and manifest corrections
- [x] Verify real contact submission, routes and 360/768/1280 layouts (test enquiry removed; 4 validation tests passed; preview build OK)
- [ ] Validate welcome video playback independently: browser used the existing poster fallback during this check; video source and howl timing were preserved unchanged

## Repository audit (Oct 29 2026)
- [x] Server: block self-graded submission inserts; enforce 0..max_points grades in the database; admin-only quiz generator
- [x] Portal: show load errors instead of empty records; fix assignment due dates
- [x] Lesson visuals: synthetic labels, fuller text alternatives, pandas dtype note, broadcasting/isclose edge cases
- [x] Remove eight unused legacy homepage/quiz components and a placeholder test
- [x] Plans reconciled: archived Academy plan Phase 3 is complete; Phase 3 is now defined in the current plan
- [x] AI-101 accuracy fixes: l2 list membership, l8 rmse shape check, l10/l12 synthetic labels and neutral "Station A", l11 indicator-before-fill and train-only median

## In-platform learning + Annotated Atlas (owner direction, 2026-11-29)
- [x] Audit student-facing external learning links (YouTube, universities, docs, tools)
- [x] Three original SVG diagrams (neural network, processor, statistics) wired into lessons/pages
- [x] Replace outbound learning links with internal content or honest unavailable states
- [x] Tests: no YouTube/university learning destinations; internal links resolve
- [ ] Production lesson rows: clear `video_url` and review `lesson_resources`/standalone lecture `video_url` in a later approved import (not run; the app already hides them)
- [ ] Signed-in lesson browser check (blocked this turn: sandbox browser requests to the backend hung)
- [x] Annotated Atlas typography/layout pass across public pages (Newsreader + IBM Plex Sans/Mono, crisp 4px corners, solid header, academic icons)
