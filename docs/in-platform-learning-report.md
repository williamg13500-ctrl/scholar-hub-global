# In-platform learning and original diagrams — 2026-11-29

## Link audit (student-facing)
| Where | Kind | Action |
|---|---|---|
| `src/pages/LessonPage.tsx` lesson video iframe (YouTube/Vimeo via `video_url`) | video | Removed; transcript now shown as in-platform "Lecture notes" |
| `src/pages/LessonPage.tsx` "Further reading" links (`lesson_resources`) | university/docs | Now non-clickable "Sources and attribution" credits |
| Lesson Markdown links (`LessonMarkdown.tsx`) | any external | Rendered as plain text; internal routes become in-app links |
| `CurriculumReview.tsx` readings (MIT OCW, OpenStax, Python/NumPy/pandas/scikit-learn docs, W3C, NIST) | university/docs | Removed from the public edition; kept with URLs in `curricula/ai-foundations/v1/instructor-edition.json` (staff) |
| AI-110 readiness text "MIT prerequisite readings" | university | Rewritten to internal diagnostic + preparatory lessons / coming soon |
| `PublicLecturesPage.tsx` "Watch"/"Source" links on standalone lectures | video/other | Removed |
| Faculty profile links (`src/data/faculty.ts`) | university (people) | Kept: identity verification for reference scholars, not instruction |
| WhatsApp, schema.org, canonical URLs | operational | Kept |

## Diagrams (original SVG, `src/components/lesson/visuals/`)
- `NeuralNetwork.tsx` — 2–3–1 network, 13 parameters, forward pass, BCE, chain-rule gradients. Lesson ai110-l7; `/schools/artificial-intelligence`.
- `ProcessorCycle.tsx` — fetch/decode/execute/write-back, cache, bus, SIMD with honest NumPy caveat. Lesson ai101-l8; engineering, software, robotics schools.
- `NormalDistribution.tsx` — density computed from φ(z), 68.27/95.45/99.73%, standard error σ/√n. Lesson ai110-l9; sciences, data & cybersecurity schools.

## Checks
- Vitest: 15 files, 118 tests passed (new `src/lib/learningLinks.test.ts`, 12 tests).
- ESLint `--max-warnings 0`: clean. Preview build: OK.
- Browser 375×812 and 1280×1800: three school pages render each diagram, step controls work, no overflow, no page errors.
- Not verified: signed-in lesson page in the browser (sandbox requests to the backend hung this turn).

## Later approved import (not run)
Production `lessons.video_url`, `lesson_resources` URLs and `lectures.video_url` are unchanged; the app no longer shows them as destinations. A later approved migration should null video URLs and convert resources to staff citations.
