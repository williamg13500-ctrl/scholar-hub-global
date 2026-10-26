## University product refinement
- [x] Audit public and student navigation, routes, and shared layouts
- [x] Build the persistent student shell (sidebar, top bar, mobile tab bar)
- [x] Add Assignments, Academic record and Credentials portal views on real records
- [x] Reduce decorative gradient/glow effects on public page headers and final CTA
- [x] Real admissions workflow: applications + events tables, review RPC, applicant screen, My program, admin admissions queue
- [ ] Assignments authoring + admin grading queue on stored submissions

- [x] Refine public homepage (merge wolf welcome and hero into one intro)
- [ ] Add focused Research, Community and Lectures pages
- [ ] Admin screens for faculty and lectures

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
