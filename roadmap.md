# AI SCHOLAR — Institutional Upgrade Roadmap

Positioning copy (use verbatim where appropriate): "AI SCHOLAR is a global technology education institution and software studio dedicated to developing practical skills in artificial intelligence, software engineering, web and app development, robotics, data, and digital innovation."

Rules: no fake accreditation/degrees/rankings/campuses/faculty/stats/testimonials. Certificates = certificates of completion. Keep brand/logo + blue/dark identity. WhatsApp +1 332 777 3936 in footer/contact. No fabricated address.

## Audit findings (done)
- Current site: single-page landing (Hero, Services, AISystems, Studio, Curriculum, Process, WhyEnroll, FinalCTA, Contact) + working LMS (/courses, lessons, quizzes, certs, dashboard, admin).
- Navbar uses #anchor links only — breaks on non-home routes; needs route-aware institutional nav.
- Seo component + sitemap generator exist; sitemap only has / and /auth.
- Design system solid (navy/electric blue, Space Grotesk/Inter); reuse tokens/utilities.

## Tasks
1. [x] Shared data: src/data/schools.ts — 7 schools (AI; Software Engineering; Web & Product; Mobile & App Dev; Robotics & Intelligent Systems; Data & Cybersecurity; Digital Business & Innovation), each with programs {name, level, duration range, delivery, description, skills}.
2. [x] Navbar rebuild: route-aware links (Home, About, Schools & Programs, Courses, Admissions, Learning Experience, Projects & Labs, Studio, Contact), works from any route, mobile menu, keep glass style + Sign In/Dashboard CTA.
3. [x] New pages + routes in App.tsx (all public, each with Seo):
   - /about — mission, vision, values, education↔studio relationship, positioning copy.
   - /schools — all 7 schools with program cards (level/duration/delivery/skills/CTA → /admissions or /auth?type=student).
   - /admissions — who can apply, pathways, how to enquire/apply, requirements, certificate-of-completion note, FAQ (levels, online learning, prerequisites, certificates, custom training, business solutions).
   - /experience — project-based learning, labs, mentorship, portfolio, career readiness, global community (no invented stats).
   - /labs — Projects & Labs: example project areas (AI agents, SaaS, websites, mobile apps, automation, dashboards, robotics prototypes), clearly labeled as example areas.
   - /studio — Software Studio page consolidating services/AI systems/process + contact CTA.
4. [x] Homepage rework: institutional hero ("Explore Programs" + "Apply / Enquire" CTAs, positioning statement), schools preview grid linking /schools, keep improved Services/AISystems/Studio/Process/Why sections, add admissions CTA band, keep Contact.
5. [x] Footer upgrade: brand, nav columns (Institution / Programs / Company), WhatsApp +1 332 777 3936 (wa.me link), email, socials only where known (X exists), certificate wording.
6. [x] Contact section: add WhatsApp entry, remove/adjust "Headquarters" line (no fabricated address).
7. [x] SEO: Seo on every new page; update index.html title/description to institutional wording; sitemap generator + public/sitemap.xml add /about /schools /admissions /experience /labs /studio; EducationalOrganization JSON-LD on home/about.
8. [x] Verify: tsgo typecheck, build, Playwright pass over all nav links/CTAs/routes at desktop + 390px; no lorem ipsum; no broken routes.


Status: complete. Founder credited: Engineer Adediwura Adewale. No accreditation claims, stats or testimonials published (nothing verified to publish).

## Academic platform (in progress)
1. [x] src/data/academy.ts — 7 schools, 20 programs with pathways/prerequisites, 39 courses with modules/lessons/projects/assessment.
2. [x] Public /programs + /programs/:slug (pathway, stages, outcomes, courses).
3. [x] Public /catalog + /catalog/:slug (search/filters; outcomes, modules, prerequisites, assessment, Course JSON-LD).
4. [x] /schools rebuilt on academy data; navbar + sitemap (70 entries) updated.
5. [ ] Student campus: transcript, academic calendar, assessments dashboard.
6. [ ] Admissions application flow saved to the backend.
7. [ ] Publish more catalog courses into the live LMS database.

## University expansion (done this turn)
- [x] src/data/university.ts — School → Department → Program → Specialization → Course model; 4 extra schools, 30 departments, 151 courses, 10 interdisciplinary programs.
- [x] /departments, /departments/:slug, /interdisciplinary pages with search + school filters, SEO, JSON-LD.
- [x] LearningLayers component (Simple → Visual → Real-world → Technical → Worked example → Practice → Challenge) on /experience and department pages.
- [x] Schools page rebuilt around departments; navbar + sitemap updated (102 URLs).
- [x] Security: quiz answer keys no longer readable by clients; grading moved server-side (grade_quiz RPC).

## Open
- [ ] Faculty + lectures layer (/faculty, /lectures) — data file exists, pages pending.
- [ ] Connect expanded department courses to enrollment/LMS records (currently catalog-level only).

## Information architecture refactor (done)
- Public site split into directory + detail pages: /schools(/:slug), /departments(/:slug),
  /programs(/:slug), /courses(/:codeOrSlug), /interdisciplinary(/:slug), /faculty(/:slug), /search.
- `src/data/catalog.ts` merges academy.ts + university.ts into one unified model.
- Shared shell: compact PageHeader, Breadcrumbs, SectionTabs, DirectoryControls, compact Footer,
  grouped sticky Navbar with search.
- Student LMS moved to /portal/courses/*; legacy /catalog and UUID /courses links redirect.
- Homepage reduced to wolf welcome + hero + explore grid + studio + CTA.

## Open
- /lectures and /lectures/:slug library with 12 substantive lectures + lecture progress.
- Faculty/lecture administration screens in /admin.
- Connect expanded department-level catalog courses to enrollment/LMS records.
