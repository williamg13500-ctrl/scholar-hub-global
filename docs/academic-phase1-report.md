# Academic Content and Visual Excellence — Phase 1 development report

Date: November 29, 2026. **Partial implementation, not a completed production release. No publish/deploy, migrations, production record changes, settings changes or image replacement.**

Preview: https://id-preview--65f3d0c2-21e8-4cd9-b86f-da6da20c7e6f.lovable.app

## Verified implementation

- Re-inspected public route declarations, catalog sources, schema columns and published courses/modules/lessons/assignments through SELECT-only queries. Inspected AI-101/AI-110 lessons and question records, including answer-position bias.
- All 185 public catalog records remain. At inspection, 13 catalog entries matched available published teaching, 26 were syllabus-only and 146 were planned. Nine additional published teaching records had no verified catalog equivalent and remain discoverable under their actual titles/IDs. Availability is queried at runtime, not hardcoded to this snapshot.
- Public study links require a unique published course with modules and published lessons. Loading/error states withhold study links. Exact code matches are authoritative; uncoded records require an exact slug. Broad title guessing is deliberately avoided.
- AIML-101 is no longer aliased to Python for AI. DATA-101's different-code syllabus alias is also rejected by the same consistency rule. Both retain their catalog entries and dedicated public keys; existing Python/data-analysis URLs remain intact.
- Course/program/school/department/pathway listings identify availability. Public course details name the actual delivered course and show published modules/lessons/assignment titles, lesson minutes and the difference from intended scope. Unsupported percentage assessments and visible credit claims were removed from affected course listings/details. Static source syllabi/assessment percentages remain as planning data, not rendered official grades.
- Completion wording follows the inspected published-lesson/required-quiz rule, without changing that rule. Assignment grading remains separate. Syllabus hours and pathway durations are labelled planning estimates, not measured total workload.
- Existing assignment instructions and requirement checklists are now visible. No rubric points were invented.
- Local KaTeX, remark-math and rehype-katex render formulas with MathML, no external service. Existing dependencies did not provide a full formula renderer; this focused renderer was preferred to inventing a partial LaTeX parser. It loads with the lazy lesson page, not the homepage. Raw HTML remains disabled, trust is false, expansion/size limits are set and code/currency are preserved. Both lockfiles were updated for these dependencies; unrelated dependency versions were not changed.
- Fixed invalid paragraph/figure nesting in lesson images. Existing alt/caption and lazy/asynchronous image loading remain. Missingness illustrations now explicitly state hypothetical assumptions and label every scenario synthetic. No new image, portrait, wolf or stock media was created/replaced. Arbitrary Markdown images still lack pre-known intrinsic dimensions; adding truthful dimensions requires verified image metadata, so no invented size was assigned.

## Academic source proposal, not deployed content

See `scripts/academy-seed/PHASE1_CONTENT_PROPOSAL.md`. Corrected Python/NumPy/pandas/statistics source includes CPython bytecode execution, CSV type inference, self-contained sentinel counting, uncertainty versus group count, MCAR/MAR/MNAR assumptions, squared ridge penalties, singular least squares, optional PCA scaling, scoped standard-error/bias-variance claims and sensitivity versus accuracy. Quiz options/keys rotate together in the proposal; existing production quiz questions/attempts are untouched. Existing generated SQL was intentionally not regenerated or executed.

Live answer positions before any proposed update: AI-101 2/27/7/0 and AI-110 1/30/5/0 across 36 questions each. Source proposal: 10/9/9/8 and 10/6/10/10. Tests check retention of the intended answer and the corrected PCA answer. Every reviewed source course retains 12 lessons and 36 questions.

## Actual checks

- `bunx vitest run`: **12 test files passed; 97 tests passed**, final duration 8.49 seconds. Includes catalog mappings/empty/ambiguous teaching, formula MathML/matrices/code/currency/unsafe content, executed NumPy sentinel example, source quiz rotation and existing SEO/security-oriented tests.
- `bunx eslint . --max-warnings 0`: **exit 0, zero errors/warnings**. No lint rules/suppressions were added.
- `git diff --check`: passed.
- Platform automatic build telemetry: latest observed **build OK**, timestamp 2026-11-29T09:43:48Z. This is an observed platform result, **not a separately executed production build or standalone TypeScript check**. Those commands were not run manually because this environment reserves builds/typechecks to the platform. No standalone TypeScript success or production artifact validation is claimed.
- Both dependency installation steps succeeded. npm lock reconciliation reported four low-severity vulnerabilities; no forced audit repair was attempted.
- Read-only authenticated browser session restored successfully and `/dashboard` showed the signed-in portal. Account was not enrolled in either reviewed course; no enrollment was created.
- Browser at 375 and 1280 pixels: `/courses`, `/programs`, `/programs/ai-foundations`, `/schools/artificial-intelligence` Courses tab, `/departments/ai-machine-learning` Courses tab and `/courses/data-101`: one H1 each, no horizontal overflow or runtime errors. Available filter returned 13 catalog entries; syllabus-only filter returned 26.
- At 375 pixels: `/courses/applied-machine-learning` and `/courses/aiml-101` offered no study link. `/courses/python-for-ai` and `/courses/mathematics-for-machine-learning` linked the actual verified course IDs and reported 445/500 lesson minutes respectively.
- Authenticated AI-101 l5, AI-110 l1/l2 and the existing cleaning-pipeline assignment were inspected at mobile/desktop. AI-110 rendered 3/2 MathML expressions with zero formula errors; matrix rows rendered. AI-101 copy control accepted keyboard focus. Assignment instructions/requirements were visible. Screenshots were inspected.
- Every browser non-GET/HEAD/OPTIONS request was blocked during the learning checks. Six existing automatic progress/enrollment-update attempts were intercepted; **no progress was saved**. No quiz attempt, Tutor request, submission, grading or certificate operation was exercised. Non-enrolled lesson view does not establish an enrolled student's quiz flow; these remain unverified.
- Re-read live lesson metadata: all AI-101/AI-110 `updated_at` values remained in September/October, not this development cycle. Database calls in this cycle were SELECT-only. Protected route/auth/LMS/Tutor/quiz/wolf and `supabase/` files had no diff.

## Remaining, requiring separate work/approval

1. Approved guarded live-content update for reviewed lessons/questions; preserve current IDs, visual insertions and historical grading records. Do not run the insertion-based seed generators.
2. Academic owner approval of criterion-weighted rubrics, performance descriptors and verified practice/workload expectations.
3. Review unsupported institutional-faculty labels and broad legacy code/scope mappings without inventing appointments or silently recoding courses.
4. Enrolled-user quiz/submission/Tutor/completion verification under separately authorized synthetic data; this read-only session cannot prove those workflows.
5. Standalone production artifact and TypeScript validation through the permitted release-check environment. Current automatic build OK is not a full release gate.
6. Exact image dimensions/provenance for any future Markdown media; no image replacement in this pass.

## Exact changed paths

```
.lovable/plan.md
AGENTS.md
bun.lock
package-lock.json
package.json
public/sitemap.xml
roadmap.md
scripts/academy-seed/PHASE1_CONTENT_PROPOSAL.md
scripts/academy-seed/ai_foundations_content.py
scripts/academy-seed/ai_foundations_math.py
scripts/academy-seed/content.py
src/components/CourseAvailabilityLabel.tsx
src/components/ProgramTeachingSummary.tsx
src/components/lesson/LessonMarkdown.tsx
src/components/lesson/LessonMarkdown.test.tsx
src/components/lesson/visuals/MissingnessPatterns.tsx
src/data/catalog.ts
src/data/university.ts
src/hooks/usePublishedTeaching.ts
src/index.css
src/lib/courseAvailability.ts
src/lib/courseAvailability.test.ts
src/lib/lessonMath.ts
src/pages/AssignmentPage.tsx
src/pages/CourseCatalogDetailPage.tsx
src/pages/CoursesCatalogPage.tsx
src/pages/DepartmentDetailPage.tsx
src/pages/InterdisciplinaryDetailPage.tsx
src/pages/ProgramDetailPage.tsx
src/pages/ProgramsPage.tsx
src/pages/SchoolDetailPage.tsx
src/test/ai101-accuracy.test.ts
src/test/phase1-academic.test.ts
docs/academic-phase1-report.md
```

Sitemap changes reflect unique public catalog keys from the mapping fix; no route declarations changed. No private learning URLs were added to the sitemap.