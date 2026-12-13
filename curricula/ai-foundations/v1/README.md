# AI Foundations → Applied Machine Learning, review curriculum v1

**Provisional academic structure, not approved delivery or an award.** Intended for real education; qualified review and learner pilots remain necessary. No degree-recognition jurisdiction or accreditation is assumed. No credit value, faculty appointment, official grade or credential is assigned.

## Why this priority

AI-101 and AI-110 each have 12 published lessons and two existing assignments. AI-201 already exists as a syllabus, with the correct foundation prerequisites, but no matching live course. Authoring it is more defensible than adding new advanced titles. The reviewed sequence prepares students to reason about data, mathematics and applied model evaluation. It is not a complete degree.

University → School of Artificial Intelligence → Department of Artificial Intelligence & Machine Learning → proposed extended AI Foundations pathway → instructional blocks → courses → modules → lessons → measurable outcomes → formative questions and practical assessments.

Computer Science supports programming, Mathematics supports quantitative readiness, and Data Science & Statistics supports inference/research evaluation. These are existing disciplines, not new decorative departments. The proposed home department coordinates this particular integrated pathway. **Live database ownership remains Computer Science for AI-101 and Mathematics for AI-110**; no department record has changed. Other catalog departments are retained as planned disciplines; menu presence is not evidence of delivered teaching.

## Program map and prioritised authored courses

| Priority | Instructional block | Course | Proposed prerequisites | Content | Evidence / proposed workload |
|---|---|---|---|---|---|
| 1 | Foundation, Year 1 / block 1 | AI-101 Python for Artificial Intelligence | Diagnostic; basic Python/file/loop readiness | 3 modules, 12 existing-source lessons, 36 formative questions, 2 practicals | 445 guided + 1,080 practice + 630 assessment minutes = 35h55m provisional |
| 2 | Foundation, Year 1 / block 2 | AI-110 Mathematics for Machine Learning | AI-101 competence; algebra/calculus diagnostic | 3 modules, 12 existing-source lessons, 36 formative questions, 2 practicals | 500 + 1,080 + 820 minutes = 40h provisional |
| 3 | Intermediate, Year 2 / block 1 | AI-201 Applied Machine Learning | AI-101 and AI-110 competence | 4 modules, 18 newly authored lessons, 24 formative questions, 2 practicals including capstone | 810 + 2,160 + 1,230 minutes = 70h provisional |

The “year/semester” fields describe provisional part-time instructional sequencing, **not degree years or a university calendar commitment**. The 12/12/18 week blocks reserve time for study and feedback; their pace and workload must be piloted. AI-101's legacy 45-hour catalog estimate differs from the explicit proposal budget and is not silently replaced. Independent work is an estimate, not proven effort or credits.

AI-110 comes after programming readiness because its practicals use NumPy, PCA and optimisation. Entry diagnostics expose missing algebra/calculus knowledge rather than assuming it. Existing Python Programming and College Algebra teaching can support preparation; it is not automatic equivalence or a guarantee of complete prerequisite coverage. MIT calculus/linear-algebra references support preparatory reading. Qualified review must determine accessible support for learners who need it.

## What is authored

- Reused, corrected **source proposal** for AI-101/AI-110 from `scripts/academy-seed/ai_foundations_content.py` and `ai_foundations_math.py`. Those corrections remain unapplied to the database.
- `applied_ml.py`: 12 lessons corresponding to AI-201's existing supervised-learning, features/pipelines and evaluation/delivery syllabus. Lessons teach design, linear/logistic regression, trees/ensembles, regularisation, encoding, fold-safe preprocessing, pipelines, bounded search, metrics, thresholds, PCA/clustering and a tested local inference contract.
- `practicum.py`: 6 integrated AI-201 lessons on question design, provenance/rights, reproducible baselines, uncertainty/dependence, accessibility/citation/integrity and capstone defence. Not a separate course or department.
- `instructor-edition.json`: complete source package with questions/answer keys, worked/practice guidance, alignment IDs, requirements and proposed criterion-weighted rubrics.
- `supabase/functions/curriculum-review/ai-foundations-review.json`: generated server-only review edition, returned only after verified sign-in. **No live quiz question/option/key fields, assessment answer keys or diagnostic solutions are included.** Instructor data remains offline. Deploying the authenticated function requires separate owner approval.
- `scripts/curriculum/compile_ai_foundations.py`: deterministic local compiler; no database/network code. `--check` compares outputs without writing. Never invokes existing seed generators.

Public review readings are from official Python, NumPy, pandas, scikit-learn, MIT OCW, OpenStax, W3C and NIST sources. Seventeen official URLs were fetched successfully on November 29. Text is original platform-authoring material; external materials are linked, not reproduced. Exact reuse terms must be checked before adaptation. The ACM ethics URL returned 403 and is **not** claimed verified or included. No source implies endorsement or partnership.

## Assessment and academic integrity

The proposed six practical rubrics each total 100 points and describe method-specific evidence, developing work and insufficient work. These are **unapproved proposals**, not an alteration of existing 100-point assignments or official grading. No passing threshold, weighted course grade, progression award or resubmission entitlement is enacted. Faculty/reviewer assignments are null.

Formative questions include correct keys and explanations in the instructor edition; all lessons include practice and worked examples. Authentic mastery requires review of runnable code, reasoning, provenance, limitations and accessible presentation, not only MC answers. AI-generated assistance must be logged and verified, not treated as official grading. Numeric simulation labels are synthetic; no real student/customer/health data is collected. A negative model result can demonstrate sound learning; positive outcomes are not guaranteed.

AI-201's delivery unit specifies a **local inference function and proposed API contract**, not an actually deployed service. A real service requires separate security/operations work. This differs from the legacy syllabus's “ship a churn service” wording; no live deployment claim is made. Deep learning AI-210 remains a future syllabus and is not taught by this package.

## Qualified-review gates

### Completion supplement (November 29)

`reference_labs.py` and `practical-guides.md` add six executable **synthetic practice references**, detailed hand checkpoints, independent extensions and task-specific rubric calibration guidance. They do not replace real-data assessment requirements or constitute complete summative reports. `curricula/academic-quality/v1/` contains the proposed academic standards, offline evidence-gate checks, supporting-course priorities and a prepared (not conducted) real student pilot protocol. None is in force or imported. Lesson-by-lesson independent solutions for all 42 lessons, reviewer calibration submissions, real-data reference reports and qualified sign-off remain completion gates.

Mathematics/statistics reviewer: definitions, inference limits, rank/PCA/likelihood statements, readiness and numerical answers. Computing reviewer: feature timing, splits, preprocessing, model choice, current library behaviour and code tests. Academic lead: workload, rubric specificity/reliability, moderation, diagnostic support, integrity/appeals and progression. Accessibility review: equivalent text/code/table pathways and assessment accommodations. Institutional owner: any eventual award designation and legal jurisdiction before degree claims. No decision is needed to continue this non-award source work; nothing here represents those decisions as facts.
