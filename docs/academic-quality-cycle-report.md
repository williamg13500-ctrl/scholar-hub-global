# Academic quality and AI Foundations practicals — November 29, 2026

## Implemented, source-only

- Draft framework for measurable outcome evidence, categorized workload, criterion-based assessment, moderation, supported revision, integrity/due process and human-reviewed progression. **Not in force.** Draft rubric anchors and a one-revision/14-day default require approval; no official pass mark, grade cap or new certificate rule is introduced.
- Six executable synthetic practice references for AI-101, AI-110 and AI-201: audited cleaning, vectorised/grouped reporting, geometry/PCA/shapes, derived and checked gradient descent, fold-contained comparison, and frozen holdout evaluation/local inference.
- Detailed instructor guides with hand solutions, task-specific rubric calibration, misconception feedback and independent extensions. No fabricated observations or learner results.
- Supporting-course priorities: statistics, linear algebra, calculus and computer science foundations; complete prerequisites/teaching/assessment/pilot gates before a second or third program is advanced.
- Prepared real student pilot protocol, including consent, minimized private evidence, workload measurement, independent judgments, feedback/reassessment and defect closure. **No pilot conducted or recruitment initiated.**

## Exact changed files

| File | Purpose |
|---|---|
| `curricula/academic-quality/v1/framework.json` | Versioned draft standards |
| `curricula/academic-quality/v1/README.md` | Academic rationale and policy/process detail |
| `curricula/academic-quality/v1/review_rules.py` | Offline proposed-evidence checks, no official decision |
| `curricula/academic-quality/v1/test_quality.py` | 14 concrete policy and numerical tests |
| `curricula/academic-quality/v1/pilot-protocol.md` | Unconducted real student pilot protocol |
| `curricula/academic-quality/v1/supporting-courses.md` | Preparation and expansion gates |
| `curricula/ai-foundations/v1/reference_labs.py` | Six executable synthetic practice references |
| `curricula/ai-foundations/v1/practical-guides.md` | Worked solutions, extensions and criterion guidance |
| `curricula/ai-foundations/v1/README.md` | Supplement index and completion limits |
| `src/test/academic-quality.test.ts` | Runs offline tests in the existing suite; course/draft-status alignment |
| `.lovable/plan.md` | Current priorities and source-only boundaries |
| `roadmap.md` | Completed work and exact remaining gates |
| `AGENTS.md` | Offline policy/reference separation rule |
| `docs/academic-quality-cycle-report.md` | Evidence and limits |

No public page, route, live lesson, course ID, original assessment brief, generated curriculum edition, authentication, Tutor, official grading, database policy, migration, settings or wolf media changed. No app dependency was added. Reference code uses scientific Python tools already available in this sandbox. Production data was not read or written in this cycle. No publishing/deployment occurred.

## Validation performed

- `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s curricula/academic-quality/v1 -p test_quality.py -v`: **14 passed**. Checks exact cleaning counts, train-only median=13, grouped sample variance=589/3, MAE=1/RMSE=sqrt(5/3), matrix shapes/eigenvalues/80% retained variance, gradient [-1.6,-9.2], finite differences, convergence bound, holdout perturbation isolation, paired-error identity, confusion denominators and malformed input rejection. Draft-policy gates cannot issue an official progression decision.
- `PYTHONDONTWRITEBYTECODE=1 python3 scripts/curriculum/compile_ai_foundations.py --check`: passed, existing instructor/public editions unchanged and consistent.
- `bunx vitest run`: **14 files / 106 tests passed**, including a wrapper executing the 14 Python checks above (not 120 independent Vitest cases).
- `bunx eslint . --max-warnings 0`: passed, zero warnings, no suppression.
- `git diff --check`: passed.
- Automatic preview telemetry: **build OK** at `2026-11-29T10:35:01Z` after the changes. No separate manual production build or TypeScript command was run; those independent checks are not claimed.
- Source search found no imports/references to new `reference_labs`, `review_rules` or `academic-quality` in application code excluding tests. No new instructor keys/policy evaluations enter the application bundle through these changes.
- Browser/assessment/student pilot flows were **not** tested in this cycle; no student-facing interface changed. Prior browser evidence is not reused as verification of new academic standards.

## Not yet academically complete

The reference pack improves method teaching but does not complete every practice solution across 42 lessons or every summative reference report. AI-101's public CSV requirement and AI-110's real-data PCA requirement need lawful, source-specific reference evidence; synthetic practice is explicitly not an automatic substitute. Full capstone reports, lesson-level independent solution coverage, finer criterion/outcome mappings, calibration submissions and independent subject/accessibility review remain required. Runnable checks do not establish educational effectiveness or validate every academic statement.

Real student pilot execution needs willing approved participants, qualified educators, consent/privacy/retention decisions and an authorized teaching environment. These cannot be fabricated or replaced with synthetic browser accounts. Policies need institutional approval before becoming entitlements or progression rules. Supporting courses and second/third programs are prioritized, **not authored/delivered as complete programs**. Later import remains separately authorized and unexecuted under `curricula/IMPORT_PLAN_NOT_EXECUTED.md`.