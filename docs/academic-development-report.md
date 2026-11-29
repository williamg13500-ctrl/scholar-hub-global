# Substantive academic development — verification and gap report

November 29, 2026. Development source only; **not a completed or approved university curriculum**. No publication, deployment, external merge, migration, production record/settings changes, or imagery creation/replacement.

## Deliverables and hierarchy

Recommended first priority: **existing AI Foundations → existing AI-201 Applied Machine Learning syllabus**, not expansion of every discipline. AI-101 and AI-110 already have published teaching; AI-201 was syllabus-only. The review package now contains three source-authored courses with prerequisites, outcomes, module/lesson sequencing, formative questions/keys, practical requirements, proposed rubrics/feedback, official reading links and provisional workload budgets.

`curricula/ai-foundations/v1/README.md` contains the rationale, priority course map and review assumptions. `curricula/ai-foundations/v1/instructor-edition.json` contains the complete review package, including instructor keys. `src/data/curricula/ai-foundations-review.json` is a separate public review edition without question/answer-key fields. The two editions are compiled deterministically from Python source; no seed generator is run.

Proposed hierarchy: Scholars University → School of Artificial Intelligence → existing Department of Artificial Intelligence & Machine Learning → proposed extended AI Foundations → provisional Foundation/Intermediate instructional blocks → AI-101, AI-110, AI-201 → 10 modules → 42 lessons → outcome/assessment ID matrices. Computer Science, Mathematics and Data Science & Statistics are supporting disciplines. No new department, course code or program slug is invented. No degree designation, recognised years, credits, transferability or faculty appointment is claimed. Live database ownership remains Computer Science for AI-101 and Mathematics for AI-110; proposal coordination does not mutate it.

AI-101: 12 existing-source lessons, 36 questions, two proposed practical rubrics. AI-110: same counts. AI-201: **18 newly authored lessons**, 24 formative questions with explanations, two practical assessments including integrated capstone. New authored text is in `applied_ml.py` and `practicum.py`; research practice is integrated into AI-201, not a fourth decorative course. Total package: 96 formative questions and six proposed practical rubrics. Workload budgets are explicit, provisional and require learner pilots.

## Whole-catalog relationships

`curricula/catalog-relationship-audit.json` contains the complete University → school → department → program/course map and exact gaps. Inventory: 11 schools, 30 departments, 61 programs/pathways, 185 courses. No duplicate unified course codes/keys, duplicate department slugs, missing required-course codes or prerequisite cycles were found. All courses belong to at least one core/specialisation program.

34 academy courses previously had no department ownership. `src/data/academicOwnership.ts` adds explicit mappings to existing disciplines, and explicit academy program ownership, without title-equivalence guesses or course ID changes. This is source curricular ownership; not evidence all departments have staff or teaching. The broader institution remains a planned curriculum catalog rather than 61 fully delivered programs.

**25 legacy programs/pathways require prior learning outside their shown sequence.** Program/interdisciplinary pages now show transitive external prerequisites rather than silently skipping them. Example: Applied AI for Professionals requires AIML-210 and AIML-220 before AIML-310. These are labelled prior-learning gaps, not falsely included courses or approved equivalences. The intended core sequences were not silently expanded or recoded.

Five shared academy/department code definitions remain scope-review items: SE-101, SE-201, SE-210, SE-301, SE-310. AI-* and AIML-* remain distinct. Broad legacy live-code matches still need content review; no automatic equivalence was created.

## Actual validation

- `bunx vitest run`: **13 files passed; 104 tests passed**, duration 12.64s. Includes entire-catalog ownership/membership/key checks, missing/cyclic prerequisites, exact transitive prior learning, proposed sequence ordering, outcome teaching/assessment coverage, rubric totals, duplicate/orphan checks, workload sums and safe public/instructor separation.
- Negative tests demonstrate detection of deliberately invalid codes, orphan courses, untaught/unassessed outcomes, missing readings and invalid rubric/workload totals. These are structural guards, **not proof of academic correctness**.
- Executed actual authored NumPy baseline, scikit-learn pipeline and local inference examples. Validated 20-row prediction shape, lower synthetic MSE than the specified baseline, valid inference, and rejection of wrong-shape/non-finite/text input. scikit-learn was installed only as a sandbox numerical test tool, not an application dependency. First run failed because it was absent; second exceeded the UI test default. After installation and a scoped scientific-test timeout, the full suite passed; no assertion or lint rule was disabled.
- `bunx eslint . --max-warnings 0`: exit 0, zero errors/warnings. `git diff --check`: passed.
- `PYTHONDONTWRITEBYTECODE=1 python3 scripts/curriculum/compile_ai_foundations.py --check`: passed; generated editions match source. Compilation/check code has no database/network client.
- Observed automatic preview build telemetry: **build OK**, latest code-edit entry 2026-11-29T10:02:24Z. Standalone TypeScript and production artifact builds were **not executed manually** because this environment reserves those checks to the automatic harness. No separate production-build/typecheck claim is made; these release checks remain unverified outside the observed preview build.
- Seventeen official reading URLs successfully fetched (HTTP 200): Python, NumPy, pandas, scikit-learn, MIT OCW, OpenStax, W3C and NIST. Link availability/publisher was checked; this is not endorsement or complete standards compliance. ACM ethics URL returned 403 and was excluded. External text was not reproduced; course-specific licensing review remains necessary before adaptation.

## Browser evidence

Used fresh browser contexts at **375×812 and 1280×1800**, reduced motion, with every non-GET/HEAD/OPTIONS request blocked. Checked `/courses`, `/courses/applied-machine-learning`, `/courses/python-for-ai`, `/courses/mathematics-for-machine-learning`, `/programs/ai-foundations`, `/programs/applied-ai-professional`, `/interdisciplinary/ai-for-healthcare`.

All checked pages had one H1 and no horizontal overflow or runtime errors. AI-201 showed source review content but **no study/enrolment link**; AI-101/AI-110 retained actual live course links. Opened the Supervised Learning module, focused the linear/logistic lesson button and selected it using Enter; substantive content appeared in the review region with no math errors. Screenshots were inspected. Proposals have no saved progress or official grades.

The owner's authorised session restored successfully; `/dashboard` and `/portal/courses` loaded with one H1, no overflow/errors. No database writes were attempted in this browser run. No enrolled-user quiz, Tutor, submission, grading, certificate or progression operation was exercised. Those remain unverified, not silently bypassed. Route declarations/auth/LMS/Tutor/quiz/wolf and all `supabase/` files have no request diff.

Preview: https://id-preview--65f3d0c2-21e8-4cd9-b86f-da6da20c7e6f.lovable.app/programs/ai-foundations

## Remaining academic gates and limitations

1. Qualified computing and mathematics/statistics reviewers must assess depth, definitions, worked solutions, prerequisites and outcome alignment. Source generation and unit tests cannot replace expert academic judgment. AI-201 currently has one formative question per first twelve lessons; diversified questions and reviewer-led practical feedback are needed before official delivery.
2. Complete reference implementations for the more open-ended tree/search/classification/PCA practicals, expand distractors and hand calculation marking guides. Some new lessons provide numerical worked calculations and exercises rather than full runnable labs. This report does not call them fully verified courses.
3. Foundation source practice keys partly refer to worked examples and question feedback; open-ended practice needs more detailed reviewer solutions. Existing foundation inaccuracies corrected in source still remain in production until a separately approved guarded update. Existing later visual insertions must be preserved, not overwritten by stale source.
4. Reviewer-moderated rubric reliability, explicit mark bands/thresholds, appeals/resubmission, accessible accommodations and official progression policy remain unapproved. All faculty/reviewer assignment fields are null. Current certificate/grade rules are unchanged.
5. Readiness diagnostics and preparatory algebra/calculus provision need real learner testing. Proposed term/week counts are scheduling assumptions, not an approved degree calendar. AI-101 proposal workload differs from its legacy 45-hour estimate; both must be reconciled after piloting.
6. Broader 25 prerequisite-closure gaps and five shared-code scope conflicts need discipline review. Other departments remain planned; their existence in source must not imply functioning faculties/facilities.
7. Owner/legal decisions about degree-awarding jurisdiction and any award title are essential **before degree claims**, but do not block non-award curricular source development. None was invented here.
8. Later import requires separate approval and review. `curricula/IMPORT_PLAN_NOT_EXECUTED.md` specifies draft-only staging, exact-ID/content guards, history preservation, quiz-key isolation and read-back checks. **It was not executed; no executable migration was added.**

## Exact changed paths

```
.lovable/plan.md
AGENTS.md
roadmap.md
curricula/IMPORT_PLAN_NOT_EXECUTED.md
curricula/catalog-relationship-audit.json
curricula/ai-foundations/v1/README.md
curricula/ai-foundations/v1/applied_ml.py
curricula/ai-foundations/v1/practicum.py
curricula/ai-foundations/v1/instructor-edition.json
scripts/curriculum/audit_catalog.ts
scripts/curriculum/compile_ai_foundations.py
src/components/academic/CurriculumReview.tsx
src/data/academicOwnership.ts
src/data/catalog.ts
src/data/curricula/ai-foundations-review.json
src/lib/curriculum.ts
src/lib/curriculum.test.ts
src/pages/CourseCatalogDetailPage.tsx
src/pages/ProgramDetailPage.tsx
src/pages/InterdisciplinaryDetailPage.tsx
docs/academic-development-report.md
```

No package/dependency, image, auth, production schema/record or route-map changes. Academic seriousness preference was recorded in project memory separately from code architecture.