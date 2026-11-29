# Scholars University — Editorial Art Direction Plan

Plan-only. No files, images, credits, database, publishing or deployment are touched until approved. Wolf video, howl, crest, auth, routes and portal logic stay as they are.

## 1. Audit — what makes the site look AI-built

Confirmed by reading the code this turn:

| Fingerprint | Evidence | Where |
|---|---|---|
| Default "AI startup" font pair | Space Grotesk headings + Inter body | `tailwind.config.ts` (fontFamily), `index.html` font links |
| Rounded card everywhere | 74 uses of `rounded-2xl` | `HomeSections.tsx`, `UniversityEssentials.tsx`, directory pages, portal |
| Glow / glass effects | 43 "glow" classes, 14 `backdrop-blur` | `index.css` tokens, `Navbar.tsx`, `ServicesSection.tsx`, `AISystemsSection.tsx` |
| Startup icon vocabulary | `Sparkles`/`Zap`/`Rocket` icons | `ProjectsPage.tsx`, `PortalLayout.tsx`, `LessonTutor.tsx`, `HomeSections.tsx` |
| One generic abstract SVG set reused across all subjects | `TopicArt.tsx` drives most discipline imagery | Schools, Departments, Programs, Courses, Research, Community |
| A few large generated "people/lab" photos | `university-build.jpg`, `university-research.jpg`, `university-community.jpg`, `hero-bg.jpg` | `HomeSections.tsx` — illustrative people/rooms can read as implied facilities |
| Agency-style sections on a university site | Services / AI Systems / Process sections | `ServicesSection.tsx`, `AISystemsSection.tsx`, `ProcessSection.tsx`, `StudioPage.tsx` |
| Same layout rhythm on every page | centered eyebrow → big heading → 3-column icon card grid | most public pages |
| Copy tics | arrow chains, "world-class", triads, slogan stacks | homepage sections, About, Admissions |

Step one of implementation: capture fresh 375px and 1280px screenshots of Home, Schools, a School, Program, Course, Faculty, Lectures, Research, Admissions and Dashboard as the "before" record (not yet taken this turn).

## 2. Visual direction — "The Annotated Atlas"

A serious international research university: printed-journal calm, scientific-plate illustration, clear grids. The wolf stays the single emotional image.

- **Typography:** serif display (Newsreader or Source Serif 4) for headings, IBM Plex Sans for body/UI, IBM Plex Mono for codes, figures and captions. All open-licensed, self-hostable.
- **Color:** keep navy/near-black and white; turn blue into an ink accent for links and diagrams; gold only for the crest, rules and one call to action per screen. Add a warm paper tone for light reading surfaces (lessons, syllabi, catalog). No glow, no gradient text.
- **Shape:** 2–4px corners, hairline rules, numbered sections, figure captions ("Fig. 3 — …"). Cards only where items are truly cards (courses), otherwise lists and tables.
- **Grid:** 12-column editorial grid with asymmetric layouts (wide text + narrow margin notes, full-bleed plate, index tables). Each page type gets its own composition rather than the same card grid.
- **Icons:** one thin line set (existing lucide at 1.25 stroke), no sparkle/rocket/zap; replace with subject-meaningful glyphs.
- **Motion:** slow fades and diagram reveals only; reduced-motion respected as today.
- **Copy:** plain institutional voice, fewer slogans; keep "Learn Today. Lead Tomorrow." once, in the footer/hero only.

## 3. What comes from where

**Higgsfield (illustration, diagrams, abstract editorial art — never realistic people or places):**
discipline plates, school covers, conceptual diagrams, pattern/texture, section dividers, empty-state art, OG backgrounds. Style lock: engraved/scientific-plate linework, navy ink on paper, single gold accent, no text in image, no faces, no buildings that could be mistaken for a campus.

**Real licensed photography only (Unsplash/Wikimedia Commons with recorded license):**
hardware close-ups (motherboard, laptop internals), hands on keyboards, generic lab equipment — objects and hands, never presented as Scholars University spaces.

**Authentic institutional photographs from the owner (needed, cannot be generated):**
founder portrait (Engineer Adediwura Adewale), real team/staff, real events, any real workspace. Until supplied, those slots show typographic layouts, not stand-ins.

**Retire:** the three generated people/lab photos and `hero-bg.jpg` from public pages (kept in repo until replaced), and `placeholder.svg`.

## 4. Higgsfield asset brief list

Every asset: no text, no faces, no logos, exported WebP + fallback, stored in `src/assets/editorial/`, with a provenance entry (tool, prompt, date, "illustrative").

| # | Asset | Ratio | Placement |
|---|---|---|---|
| 1–11 | School cover plates, one per school (AI, Computing, Data, Engineering, Business, Sciences, Mathematics, Health, Design, Humanities, Education — matched to the 11 schools in data) | 3:2 | `SchoolsPage`, `SchoolDetailPage` header, homepage schools index |
| 12–17 | Discipline spot illustrations (neural network, circuit board/PC parts, code structure, data distribution, cyber lock/network, robotics arm) | 1:1 | Department cards, program pages, `TopicArt` replacement |
| 18 | Learning journey plate: Learn → Build → Prove → Research → Innovate as a single engraved landscape | 21:9 | Homepage below the wolf, About |
| 19 | Admissions plate: abstract path/map with five waypoints | 16:9 | `AdmissionsPage`, `ApplicationPage` |
| 20 | Research plate: specimen-style instruments and charts | 16:9 | `ResearchPage` |
| 21 | Community plate: abstract interlinked world map lines | 16:9 | `CommunityPage` |
| 22 | Lectures plate: abstract lectern/sound-wave composition | 16:9 | `PublicLecturesPage`, `LecturesPage` |
| 23 | Faculty page plate: library shelves abstraction (no people) | 21:9 | `FacultyPage` header |
| 24 | Studio/projects plate: drafting-table blueprint | 16:9 | `StudioPage`, `ProjectsPage` |
| 25 | Portal welcome illustration (desk, notebook, laptop, no person) | 4:3 | `Dashboard` empty/welcome state |
| 26–29 | Empty-state spots: no courses, no assignments, no results, no credentials | 1:1 | portal empty states, `SearchPage` |
| 30 | Paper/engraving texture, seamless | 1:1 tile | light reading surfaces |
| 31 | Gold rule ornament derived from the crest | 8:1 | section dividers |
| 32 | OG/share background | 1.91:1 (1200×630) | `public/og-image.jpg` replacement, typeset title added in code |
| 33 | 404 plate: a lone wolf track in snow, abstract | 4:3 | `NotFound` |

Learning diagrams inside lessons stay as accurate hand-coded SVGs (existing visual registry), not generated images.

**Licensed photography slots (6):** motherboard macro (3:2), laptop internals (3:2), hands typing (3:2), oscilloscope/lab bench (3:2), whiteboard equations (3:2), server rack (3:2) — used as secondary figures on Computing, Engineering, Data and Studio pages with credit captions.

## 5. Page-by-page changes

- **Home (`Index.tsx`, `HomeSections.tsx`, `UniversityEssentials.tsx`):** wolf stays as hero untouched; below it a typeset mission paragraph, journey plate, a schools index table with plates, real available-courses list, admissions steps as a numbered list, plain contact block. Remove Services/AI Systems/Process agency sections from the homepage (kept on Studio).
- **Directory pages (Schools, Departments, Programs, Courses, Faculty, Lectures):** index-table layout with filters on the left, plate on the right; course cards slimmed to rule-separated rows.
- **Detail pages:** journal layout — title block, margin column for codes, prerequisites, workload, availability label; figure captions under plates.
- **Navbar/Footer:** solid navy bar (no blur), serif wordmark beside crest; footer as a three-column colophon.
- **Portal and lessons:** paper reading surface, Plex Mono for codes, serif lesson headings; remove sparkle icons from tutor; functionality unchanged.
- **Copy pass:** remove "world-class", arrow chains and repeated slogans across public pages without changing factual meaning.

## 6. Phases

1. **Foundations (code only):** before-screenshots; new font tokens, colors, radii, rule/caption utilities in `index.css` and `tailwind.config.ts`; strip glow/blur/gradient tokens; update shared `Button`, `Card`, `Navbar`, `Footer`, `PageLayout`.
2. **Asset production (credits, needs your go-ahead on spend):** generate a 3-image style test in Higgsfield, you approve the style, then batches of school plates, spots, page plates, empty states; add provenance file.
3. **Homepage and directories:** recompose Home and the six directory pages with the new assets.
4. **Detail, admissions, research, community, studio, 404.**
5. **Portal and lesson surfaces** (visual only).
6. **Photography:** source and credit licensed object photos; insert owner-supplied founder/team photos when provided.
7. **Verification:** 375/390/768/1280 screenshots against "before", one H1 per page, no overflow, contrast AA, alt text (informative vs decorative), lazy loading below the fold, image weight budget (≤150 KB per plate), wolf media unchanged, tests/lint/build.

## Technical details

- Fonts self-hosted via `@fontsource` packages or local woff2 with `font-display: swap`; remove Space Grotesk/Inter links from `index.html`.
- Higgsfield access: check `standard_connectors--list_connections` for a Higgsfield connection; if none, you connect it in Connectors or upload generated files; images saved through the asset pipeline into `src/assets/editorial/` with `width`/`height` set.
- `TopicArt.tsx` becomes a mapper from topic → generated plate, keeping the SVG set as fallback.
- Add `src/assets/editorial/PROVENANCE.md` listing tool, prompt, date and "illustrative — not institutional facilities or people" for each asset.
- AGENTS.md rule to add: editorial imagery is illustrative-only; real people/places only from owner-supplied or licensed sources.

## Open decisions for you

- Approve the "Annotated Atlas" direction and serif + Plex typography.
- Confirm Higgsfield credit spend and how it is connected.
- Supply founder portrait and any real institutional photos, or confirm typographic placeholders until then.
