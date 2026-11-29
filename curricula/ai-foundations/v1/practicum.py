"""AI-201 responsible-research component, review proposal. Original teaching text; never imported into the live LMS.
Official sources are linked, not reproduced. No faculty or credential is assigned.
"""
LESSONS = [
{
 'id':'ai201-l13','title':'From a question to a defensible study','outcome':'Specify a research question, unit of analysis, target population and limits of inference.',
 'content':'''## Question before model
A study starts with a question that the available observations can answer, not with a preferred algorithm. “Can we predict anything?” has no defined target. “Among the synthetic sessions recorded here, how does a mean baseline compare with a linear predictor of session duration?” specifies a target, comparison and bounded population. It still says nothing about actual learners. A session is the unit of analysis; if one learner contributes several sessions, the rows are not independent people. An apparent sample of 1,000 sessions could contain only 100 learners.

Separate prediction, description and causation. A predictor can exploit association without establishing an intervention effect. Finding that longer sessions have higher scores would not establish that extending a session causes a better score: prior knowledge, task difficulty or selection could explain both. We will not test causal effects in this practicum.

## Worked study specification
Use synthetic records only: no real student, health or employment data. Define a toy regression task with feature x = practice minutes and target y = a simulated score. The data generator will be y = 2x + 1 + noise. These coefficients are chosen for teaching, not discovered truths about learning. A useful descriptive question is whether a fitted slope recovers that generator within sampling variation. A separate predictive question is whether held-out squared error improves on a training-mean baseline. Record the generator, random seed, number of rows, split, metric and comparison before examining results. Selecting a question after inspecting the test scores makes the evidence exploratory.

## Protocol
Write the population as “draws from this stated synthetic generator,” the unit as “one independently generated row,” the outcome as y, and the intended use as an educational numerical exercise. Explicitly exclude admissions decisions, learner ranking and claims of causal benefit. List threats: generator simplicity, no external validation, noise assumptions and possible leakage. A null or worse-than-baseline result is still an assessable finding if the workflow and interpretation are sound.

## Practice
Rewrite “AI improves learning” into a bounded predictive question for this generator. Identify one confounder that would matter if these were actual students. State which claims the toy study cannot support.

## Feedback
A strong answer names the comparison and metric before fitting, distinguishes sessions from people and avoids causal language. If your question could be answered by inventing a headline without defining a denominator, revise it. Read NIST AI RMF to see why intended use and limitations are part of responsible system design, not decorative disclaimers.''',
 'practice':{'task':'Write a five-field protocol: question, population, unit, metric and non-claims.', 'solution':'Compare held-out MSE of a fitted line with a training-mean predictor on independent draws from y=2x+1+noise. Unit: synthetic row. Population: this generator only. Do not infer a causal learning effect or performance on actual students.'},
 'questions':[{'q':'One person supplies ten sessions. Which claim is safest?','options':['Ten independent people were observed','Rows are sessions; independence requires investigation','Sample size automatically eliminates dependence','Every session represents the target population'],'a':1,'e':'The unit is a session. Repeated sessions from one person can be dependent.'},{'q':'Which is a causal claim that this toy predictive study cannot establish?','options':['The baseline MSE is 3','The test set contains 20 synthetic rows','Increasing study time causes higher student achievement','The fitted model has a positive coefficient'],'a':2,'e':'Prediction from a synthetic generator does not identify an intervention effect in real students.'}],
},
{
 'id':'ai201-l14','title':'Data provenance, citation and responsible access','outcome':'Create a reproducible data manifest and distinguish permission to access from permission to reuse.',
 'content':'''## A dataset is not just a file
Provenance records where data came from, how it was produced, what each field means and what changed. A URL alone does not document a dataset version. A useful manifest includes title, creator if known, source URL, retrieval date, version, reuse terms, checksum, unit definitions and known limitations. Do not invent an author or license when it is absent. An accessible web page is not automatically licensed for redistribution. For a public dataset, review its own terms and sensitive-field risks before downloading, sharing or analysing it.

This practicum uses an explicitly synthetic generator to avoid collecting personal information. Store its source, seed, library versions and output checksum. Mark every report and chart “synthetic teaching data.” Synthetic does not mean automatically anonymous: data generated from actual personal records can still leak information. Our generator does not ingest real records.

## Worked manifest
For the example script in Lesson 3, record: creator = learner's declared authorship; source = repository path generate.py; generation parameters = seed 12, 60 independent normal x values, normal noise with standard deviation 0.5; fields = x (arbitrary units) and y (arbitrary simulated units). The manifest should not describe them as validated measurements of learners. Add a SHA-256 checksum of the saved CSV to detect accidental modification. A checksum establishes file identity, not scientific validity or a license.

## Citation and transformation log
Cite software and documents that influenced decisions, even when you write the code yourself. A citation entry can include document title, publisher, URL, accessed date and the section consulted. Quote sparingly and distinguish quotations from paraphrases. Never create a citation you did not inspect. Keep a transformation log with input rows, output rows, missing-value handling and reasons for each exclusion. If you exclude inconvenient outcomes without a declared reason, the manifest cannot rescue the analysis.

## Practice
Draft a manifest for the synthetic generator. Then assess a hypothetical downloaded CSV with no license notice: may you redistribute it? State what must be checked and who would decide before any use involving actual people. Do not collect data from classmates for this assignment.

## Feedback
A complete manifest makes units, generation and permissions inspectable. “Found on the internet” is not permission. “SHA-256 matches” means the bytes match, not that the study is ethical. Use the W3C guidance to provide readable tables and NIST guidance to document foreseeable misuse; these readings do not confer institutional approval.''',
 'practice':{'task':'Explain what a checksum proves and give two missing manifest fields that block reuse.', 'solution':'A checksum detects changed bytes; it does not validate meaning or permissions. Missing reuse terms and unclear collection/consent conditions require investigation before redistribution or personal-data use.'},
 'questions':[{'q':'A publicly reachable CSV has no stated reuse terms. What follows?','options':['Access proves unrestricted redistribution','It can always be used for admissions','Synthetic labels solve all licensing issues','Reuse terms and sensitive-data risks must be checked'],'a':3,'e':'Public access and reuse permission are different. Unknown terms must not be replaced by an invented license.'},{'q':'What does matching SHA-256 establish?','options':['The compared file bytes match','The observations are representative','The file has a permissive license','The model is unbiased'],'a':0,'e':'A checksum supports integrity and reproducibility, not validity, rights or fairness.'}],
},
{
 'id':'ai201-l15','title':'A reproducible baseline without test leakage','outcome':'Fit training-only preprocessing and compare held-out errors against a training-mean baseline.',
 'content':'''## Hold the question fixed
Use independent synthetic rows for this exercise. A real repeated-person or time-series dataset would require a group or temporal split; a random row split could leak identity or future information. We use a fixed split so reviewers can reproduce the numerical check. Test data must not choose the model, preprocessing parameters or learning rate. A training mean is a valid baseline because it can be computed without knowing test outcomes.

## Worked example
```python
import numpy as np
rng = np.random.default_rng(12)
x = rng.normal(size=60)
y = 2 * x + 1 + rng.normal(scale=0.5, size=60)
train, test = np.arange(40), np.arange(40, 60)
mu, sd = x[train].mean(), x[train].std(ddof=0)
if not np.isfinite(sd) or sd == 0:
    raise ValueError("Training feature has no usable spread")
z_train = (x[train] - mu) / sd
z_test = (x[test] - mu) / sd
X_train = np.column_stack([np.ones(train.size), z_train])
X_test = np.column_stack([np.ones(test.size), z_test])
beta = np.linalg.lstsq(X_train, y[train], rcond=None)[0]
pred = X_test @ beta
baseline = np.full(test.size, y[train].mean())
mse = np.mean((y[test] - pred) ** 2)
base_mse = np.mean((y[test] - baseline) ** 2)
print(float(mse), float(base_mse))
```
All values are synthetic. The solver uses a stable least-squares routine, not an assumed inverse. Scaling is fitted on training x only. The test target appears only in the final evaluation. Save the seed and environment; numeric output may vary slightly with library/platform versions. Improvement in this generator does not prove improvement for a different population.

## A leakage audit
Mark every statistic with the rows used to compute it. If mu or sd uses the test rows, it conveys test distribution information. If you inspect test error for ten model variants and report the best, the test set has become a validation set; the chosen score is no longer an untouched evaluation. Hyperparameters should be selected on training/validation partitions. This toy task fixes the model in advance, so it does not need tuning. For real deployment, reserve a genuinely untouched final evaluation and consider changes over time.

## Practice
Reproduce the baseline and fitted-line comparison. Deliberately move the scaling fit to all rows in a separate diagnostic copy, identify the leak and restore the training-only workflow. Explain why a tiny error difference is not a justification to leak. Verify that both prediction arrays have shape (20,) before computing error.

## Feedback
Credit comes from traceable computation, not a low score. A negative result is valid. Include the baseline, test size, units squared, model specification and exactly which rows fitted each quantity. Read the scikit-learn common-pitfalls chapter for general guidance even though this exercise uses NumPy.''',
 'practice':{'task':'Identify the fitting rows for mu, sd, beta and the baseline, and the evaluation rows for MSE.', 'solution':'mu/sd/beta/baseline use rows 0–39 only. MSE compares predictions with targets for rows 40–59. Neither test features nor targets select the model or fit preprocessing.'},
 'questions':[{'q':'Where must the feature mean used for preprocessing be fitted?','options':['Training rows only','Test targets','Every row before splitting','Whichever rows reduce reported error'],'a':0,'e':'Fitted preprocessing must not use held-out evaluation information.'},{'q':'Why compare with a training-mean predictor?','options':['It proves causation','It supplies a simple out-of-sample benchmark','It guarantees the fitted model wins','It uses the best test target'],'a':1,'e':'The baseline is computable from training data and helps interpret whether modelling adds value.'}],
},
{
 'id':'ai201-l16','title':'Uncertainty, dependence and claims','outcome':'Quantify a bounded error summary and explain why row counts alone do not establish reliability.',
 'content':'''## Error is an estimate, not a property of the universe
The MSE calculated on 20 test rows is the average of 20 squared residuals from this synthetic sample. Different draws produce different values. A larger count can reduce sampling variability under suitable assumptions, but not systematic selection bias, distribution shift or dependence. Reporting a decimal with six places does not make the estimate precise to six places.

For independent, identically distributed observations with finite variance, the standard error of a sample mean is the observation standard deviation divided by sqrt(n). That statement is about the mean under those assumptions, not a universal learning curve. Squared residuals can be highly skewed and unstable in small samples. A sample standard error of their mean may be a diagnostic approximation, not a validated interval for every model or dataset.

## Worked error summary
After Lesson 3, calculate squared residuals e = (y[test] - pred)**2. Report n = 20, their mean and sample standard deviation using ddof=1. An approximate standard error is std(e, ddof=1)/sqrt(20). Do not describe mean ± 2 SE as a guaranteed 95% interval. That normal approximation requires conditions that may be weak here. State that the model was fixed before looking at test errors and that training-sample uncertainty is not fully represented by a summary holding one fitted model fixed.

## Paired comparison
Because the baseline and model predict the same test rows, their errors are paired. Compute d_i = baseline_error_i - model_error_i. Positive average d favours the fitted line on this sample. An independent-samples comparison throws away that pairing. If these were repeated sessions from learners, even paired row differences could be dependent within learner; a qualified reviewer would choose a group-level analysis and split.

## Practice
Report the mean paired difference, n and a limitation. Change one synthetic test target to an extreme value in a labelled sensitivity copy, recalculate and explain which summaries change. Do not quietly delete the extreme value. Restore the original generator for the main report. Explain why no confidence interval fixes a biased sampling design.

## Feedback
A strong report separates sample performance from population claims and identifies the assumptions behind each uncertainty statement. A statement such as “the method is always better” is unsupported, even if all observed differences are positive. Use introductory statistics readings for foundations; bootstrap or formal inference beyond this exercise requires additional instruction and review.''',
 'practice':{'task':'Calculate paired improvements for baseline squared errors [4,9,1] and model squared errors [1,4,2].', 'solution':'Differences are [3,5,-1]; mean improvement is 7/3 squared units. The model is worse on one row. Three synthetic paired rows cannot establish universal improvement or a precise population effect.'},
 'questions':[{'q':'The same test rows evaluate two predictors. How should row errors be compared?','options':['Ignore row correspondence','Assume twice as many independent observations','Use paired differences and examine dependence','Delete rows where the model loses'],'a':2,'e':'Pairing retains the shared observations. Dependence and sampling still require attention.'},{'q':'What does increasing n necessarily fix?','options':['All selection bias','Every deployment shift','Unmeasured confounding','None of these problems automatically'],'a':3,'e':'Sample size can improve precision under assumptions but does not automatically cure systematic design flaws.'}],
},
{
 'id':'ai201-l17','title':'Accessible reporting, citation and integrity','outcome':'Produce an accessible results table and disclose provenance, assistance and limits without overstating findings.',
 'content':'''## A report must be inspectable by more than one kind of reader
Do not put the only result inside an image. Provide a text summary and a table with headers, metric units, sample size and the exact comparison. For a regression comparison, use rows for baseline and fitted line, columns for test n and MSE (squared simulated units). State that smaller MSE is better. If a chart is included, use labels with units, adequate contrast and patterns or markers as well as colour. A decorative caption is not an alternative text description of the important finding.

## Worked accessible summary
A suitable template is: “On 20 held-out synthetic rows generated by the stated script, the fitted line had MSE [measured value] and the training-mean baseline had MSE [measured value]. These values describe this toy generator and split, not actual learner outcomes.” Replace brackets only after executing the reproducible analysis. The accompanying table must contain the same measured values. Do not copy a sample number into a report as if observed.

For a chart comparing errors, use a zero baseline when bar length encodes magnitude. For a scatter plot, explain each axis and any fitted line in text. If point density hides values, supply an underlying table or accessible summary. Keyboard navigation, semantic headings and captioned tables help readers using assistive technology; W3C tutorials explain why header relationships matter.

## Academic integrity
Keep an assistance log: tool/person, date, what was suggested and what you verified. If an AI tool proposes code or prose, test the code, verify references and write your own interpretation. An assistant is not an official marker and cannot certify correctness. Never submit fabricated measurements, sources, authorship or claims of approval. Quoting requires identification; paraphrasing still requires attribution. A reviewer may ask for an oral explanation or a small code modification to establish understanding. Those checks require an approved, accessible policy and a real assigned reviewer, not an invented faculty member.

## Practice
Create the results table, a two-sentence alternative description and an assistance log. Audit a hypothetical report that claims “AI benefits students” while using only synthetic data. List the corrections required. Offer a text-based report instead of a notebook presentation if it carries the same code, outputs and reasoning; the proposed assessment judges evidence, not visual polish.

## Feedback
A correct numeric table with unsupported causal language is still academically deficient. Check that every number can be regenerated and every source was actually consulted. Do not grade a peer or expose personal information while practising this audit.''',
 'practice':{'task':'Write a safe alternative description for a comparison chart without inventing its values.', 'solution':'Describe the two predictors, metric in squared simulated units, n=20 and the measured comparison after running the script; identify synthetic data and the limited generator/split. Supply equivalent table values and avoid claims about real students.'},
 'questions':[{'q':'An AI assistant writes a plausible source citation. What should you do?','options':['Verify the source exists and supports the claim before citing','Cite it automatically because it sounds academic','Treat it as official lecturer approval','Remove all citation requirements'],'a':0,'e':'Plausibility is not source verification. Assistance must be disclosed and claims independently checked.'},{'q':'Which makes a chart result more accessible?','options':['Colour alone','Equivalent text/table, units and sample size','A university crest covering the axes','Only an image of the data table'],'a':1,'e':'Text and semantic table content allow interpretation without relying solely on vision or colour.'}],
},
{
 'id':'ai201-l18','title':'Capstone review and reproducibility handover','outcome':'Defend and reproduce a complete analysis, respond to critique and identify an appropriate next learning step.',
 'content':'''## Handover is part of the analysis
A capstone is not complete when one notebook happens to run on its author's laptop. A reviewer needs a declared environment, a deterministic data generator, a clean run order, the analysis protocol and a results report. Include a README explaining commands, files, expected shapes and outputs. No personal data or credentials belong in the submission. Do not install packages automatically from an untrusted notebook; use a declared environment and inspect dependencies.

## Worked reproducibility check
Start a fresh environment, install the declared NumPy version through your normal approved setup, run generate.py and analysis.py in order, and compare the saved manifest checksum. Exact byte identity requires stable serialization and versions; slight floating-point differences can occur across platforms. Distinguish a changed file checksum from numerically equivalent results. Use tolerances for numerical comparisons where appropriate and record them; do not demand exact floating-point equality for computed model coefficients.

The reviewer should trace one reported number back to the row-level calculation. For example, reconstruct a test prediction from the intercept and scaled feature, then compute its squared residual. Check that the baseline was fitted on training targets, that preprocessing saw no test rows and that the test set did not select the model. A reproducer can challenge any unsupported scope claim even if the arithmetic is correct.

## Responding to critique
Suppose the reviewer finds that your README describes real student measurements but the generator is synthetic. Correct the label in every output, explain the error and rerun if interpretation depended on it. Suppose they find that you tuned a learning rate against test error. Admit that the test set was reused; relabel the result exploratory and design a fresh, approved evaluation rather than pretending the evidence stayed independent. Revision is part of learning, but any official resubmission rule must be approved separately; this source proposal does not change the portal's locking or grading rules.

## Practice and next step
Submit the protocol, manifest, scripts, numerical checks, accessible table/report and assistance log. Prepare a short defence answering: What is the unit? Which quantities were fitted? What baseline was used? What does the evidence not show? What would change for time-dependent data? Compare your work with the proposed rubric before submission. Strong students can next study a complete applied machine learning course covering validation, feature construction and model families. The existing AI-201 syllabus is a future destination, not a claim that its full teaching is currently delivered.

## Feedback
The goal is demonstrable independent reasoning, not a guaranteed successful model. If the pipeline is reproducible but the comparison is inconclusive, explain why and propose a bounded next study. A polished report with no provenance or unverifiable values does not meet the standard. Official review requires a verified assigned educator; until then this practicum remains an academic-review proposal.''',
 'practice':{'task':'Give a three-step response when a test set was used to choose the best of ten models.', 'solution':'Disclose and relabel the comparison as exploratory; explain that selection used evaluation information; propose an approved training/validation design and a genuinely untouched final evaluation. Do not erase the history or claim the old test result was independent.'},
 'questions':[{'q':'A model performs poorly but is evaluated honestly and reproducibly. What follows?','options':['Invent better numbers','Remove the baseline','Interpret the result and limitations rather than guaranteeing success','It cannot demonstrate learning'],'a':2,'e':'Assessment should reward sound methods and reasoning, not fabricated or guaranteed positive results.'},{'q':'Who may issue the official grade for this proposal?','options':['Any AI assistant','A random public visitor','The generator script','A verified assigned educator under an approved policy'],'a':3,'e':'These materials do not appoint faculty, change grading rules or confer official grading authority.'}],
}]
