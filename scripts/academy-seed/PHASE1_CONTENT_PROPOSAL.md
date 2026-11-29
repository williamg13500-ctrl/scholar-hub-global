# Academic Phase 1: unapplied source proposal (November 29, 2026)

**Not approved for database application. No migration, seed execution or production writes were performed.**

The edited Python source files are review proposals, not deployed lesson corrections. Existing generated SQL is intentionally unchanged: do not execute it or rerun the insertion-based seed generators. A later separately approved, guarded update must preserve existing lesson IDs, visual blocks, quiz IDs, attempts, submissions and grades, and abort on unexpected original content.

## Read-only findings and proposed corrections

- `content.py`, first Python lesson/quiz: describe CPython source-to-bytecode execution, not literal line-by-line execution or absence of compilation.
- `ai_foundations_content.py`, AI-101 l1: basic CSV reader versus pandas type inference.
- AI-101 l6: self-contained sentinel input; marking missing is not dropping rows. Test confirms one missing reading among four.
- AI-101 l10: count informs uncertainty but does not validate a comparison. Station A remains synthetic; limit the claim to the observed filtered sample. Thirty observations is an illustrative threshold, not a statistical guarantee.
- AI-101 l11: explicit MCAR/MAR/MNAR assumptions, identification limits and sensitivity analysis; preserve training-only imputation and pre-fill indicators.
- `ai_foundations_math.py`, AI-110 l1/l2/l4/l10/l11: squared ridge penalty, absolute determinant, rank-deficient least squares, optional PCA scaling, scope of square-root standard error and squared-error decomposition, sensitivity versus accuracy.
- AI-101/AI-110 `Q`: deterministic option rotation with matching keys. This is **not** a runtime quiz change. Existing production questions remain untouched. Current live correct-answer positions: AI-101 0:2 / 1:27 / 2:7 / 3:0; AI-110 0:1 / 1:30 / 2:5 / 3:0. Proposed source positions: AI-101 10/9/9/8 and AI-110 10/6/10/10.

## Separate approvals needed

1. Review targeted live lesson/quiz amendments; prepare guarded updates rather than inserting courses again. Reconcile corrected Python source with existing visual insertion migrations, rather than overwriting whole lessons with stale seed prose.
2. Academic owner to approve criterion-weighted rubrics and performance descriptors for the four existing assignments. Current requirements are checklists, not point allocations; the page now exposes existing instructions/requirements.
3. Verify total workload including independent practice; current authored lesson estimates total AI-101 445 minutes and AI-110 500 minutes, not proof of 45/40 delivered hours.
4. Review instructor labels claiming institutional faculty in live data; appointments were not evidenced. No instructor records were modified.
5. Review the breadth and scope of coded legacy teaching matches. Public details now name actual delivered courses and distinguish them from intended syllabi; no speculative recoding occurred.

Production grading/completion rules were not changed. Public percentages have been removed from rendered catalog details; completion wording reflects published lessons and required quiz passes, with assignment grades separate.