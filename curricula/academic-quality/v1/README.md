# Academic quality framework v1 — approval draft

This is a proposed standard for serious teaching, **not an enacted institutional policy**. It changes no student rights, grades, completion rules, admission, enrolment, certificates or database records. A qualified academic lead must approve it after subject review, accessibility review and moderation calibration. No accreditation, degree equivalence, credit value or employment is implied.

## Outcomes and alignment

Each course outcome uses an observable verb, conditions and evidence of success: for example, “On a held-out synthetic table, apply training-only median imputation, preserve missingness indicators and demonstrate that held-out values cannot change fitted state.” Avoid “understand AI” as an assessable outcome. Map each outcome to taught lessons, guided practice, independent evidence and a rubric criterion. Existing review matrices remain in `curricula/ai-foundations/v1/instructor-edition.json`; subject reviewers must inspect the meaning of mappings, not just ID coverage. Four generic outcomes in AI-101/AI-110 still need finer criterion-level mapping before official use.

Rate an essential outcome as **not demonstrated**, **developing**, or **demonstrated**, citing actual learner evidence. Demonstrated requires correct method, defensible explanation and limitations/attribution. A quiz can identify misconceptions but cannot substitute for practical evidence. No grade average compensates for a missing essential prerequisite outcome. There is no proposed numeric pass mark in this edition: the institutional lead must decide official grade aggregation separately.

## Workload and sequencing

Retain guided/practice/assessment minutes separately. Current AI Foundations budgets are estimates, not credit hours. Timed pilot evidence must include unfinished tasks, support and accessibility needs, breaks excluded consistently, and distributions rather than a single fastest-student time. If practice or remediation exceeds the budget, add instructional support and revise pacing; do not lower outcomes simply to meet an advertised duration. Publish changes only after review and separate approval.

## Assessment design and rubric calibration

Every summative brief needs: task/data provenance, prerequisite competencies, deliverables, permitted assistance, success criteria, accessible alternatives, submission format and feedback process. The six current proposed practicals retain their IDs and 100-point rubrics. Use the new **practice** reference pack to calibrate marking; do not silently substitute a synthetic task for an existing assignment that requests public data. Real-data work additionally requires provenance, lawful reuse and verification of cleaning decisions. No released solution may be reused unchanged as a secure assessment.

For draft calibration, criterion scores use insufficient=0, developing=half, competent=three-quarters, strong=full weight. Insufficient means no inspectable valid evidence; developing means partially correct evidence with a material gap; competent means the method, checks and explanation meet the brief; strong adds justified alternatives, failure-case testing and bounded interpretation. These anchors are not an automatic grade and are not official policy. Instructor guides supply task-specific examples. Markers must identify which defect changed a rating and never reward decorative output over validity.

## Moderation and feedback

Before use, two qualified reviewers independently mark common calibration submissions (correct, borderline, flawed and accessible alternative formats). Retain both ratings, evidence and agreed anchors; resolve discrepancies with an academic lead. During a pilot, second-review all progression denials, disputed work and integrity referrals, and record a risk-based sample of other work. An unresolved material disagreement blocks a progression recommendation. Do not invent reviewer identities or claim moderation occurred.

Feedback records criterion, observed evidence, next action and the evidence required on reassessment. Example: “Preprocessing: the median was fitted on all rows. Move fit inside each training fold; demonstrate that changing held-out values leaves training statistics unchanged.” Feedback should separate an incorrect computation from an unsupported claim. Provide equivalent text/table explanations and permit accessible report formats without changing the construct being assessed.

## Supported resubmission and due process

Propose one guided revision with a default 14-calendar-day window **after feedback is supplied**, subject to documented accommodations/extensions and further academically justified support. Preserve original work, feedback and revised work with a change log. Reassess the same outcomes. No automatic grade cap is proposed. Dates and rights require owner/academic approval before students rely on them; no current deadline is changed.

An integrity concern is not a finding. Invite a private learner response, inspect source/version evidence, allow explanation and independent review, and provide a documented appeal route before any sanction. No AI detector result alone establishes misconduct. Cite external code/resources, collaboration and permitted AI assistance (task, contribution and verification). AI feedback is advisory; only existing authorized human grading is official. New assessments require protected keys and a retention/version plan before import.

## Progression and release gates

`review_rules.py` is an offline check of proposed evidence gates, **not authorization or an LMS engine**. Missing outcome evidence triggers preparation/reassessment; unreviewed practicals require review; unresolved disagreement requires moderation. Even complete evidence yields only “ready for human progression review.” Prior attempts and student records remain authoritative and untouched.

Release requires subject correctness, accessible equivalents, rubric calibration, a workload pilot, institutional policy approval and separate import approval. The framework is authored; none of those approvals or a real student pilot has yet occurred. See `curricula/academic-quality/v1/pilot-protocol.md` and the supporting-course development gates.