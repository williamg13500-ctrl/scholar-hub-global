# AI Foundations instructor practical guides — v1 review supplement

**Six guided practice labs, with detailed worked reference paths.** Source-only instructor material; not imported or served. Existing assessment briefs and keys remain in `instructor-edition.json`. These synthetic references teach/check techniques and calibrate rubrics; they do not constitute complete answers to arbitrary real-data assignments. Do not reuse released tasks unchanged for secure summative assessment. No faculty assignment, official mark, credits or award is implied.

Run `reference_labs.py` in a local Python environment with NumPy, pandas and scikit-learn. All tables/data are synthetic, generated locally without downloads or personal data. Test reproducibility in the declared environment; exact fitted model metrics can differ across library versions. The tests assert arithmetic, relationships, split isolation and input safety, not an unjustified fixed model score. Record library versions when reviewing or piloting. Reading links and verified-source limits remain in the existing curriculum README.

## AI-101 practical 1: cleaning with an audit trail

**Alignment:** AI-101-a1, outcomes o1/o3. Preparation: functions, parsing, copies, `.loc`/`.iloc`, missingness and safe files. Suggested guided steps: describe raw input → preserve it → identify exact duplicates → normalize labels → parse numeric values with failures recorded → split for the separate ML exercise → fit training-only imputation → verify held-out transformation.

**Worked solution:** `clean_table()` retains seven raw rows and removes one exact duplicate, leaving six unique IDs. The numeric column becomes `[10,13,NaN,20,NaN,40]`. One value was already absent; one nonempty `bad` token fails parsing. Missingness is therefore 2/6, not 1/6. Strip labels and normalize quality without pretending `review` means `ok`. Record the indicator *before* filling. Training `[10,13,NaN,20]` has median 13; held-out `[NaN,40]` becomes `[13,40]`. The combined median would be 16.5 and is not used. Raw values and cleaned observed values remain available; never use imputation to conceal missingness.

**Independent tasks:** add a blank numeric token, a conflicting duplicate ID and an all-missing training feature. Write a policy for each; distinguish exact duplicate rows from conflicting IDs (do not arbitrarily drop conflicts). The reference aborts when no finite training median exists; a proposed constant/drop policy needs explicit reasoning. Show a held-out-value perturbation test proving training state unchanged. Scale up to a documented synthetic generator if benchmarking; report real elapsed time, not a claimed speedup.

**Instructor calibration:** strong method evidence preserves raw data, separates missing/parse-failed counts and demonstrates split isolation; competent work does these correctly on the fixture; developing work parses correctly but loses provenance; insufficient method evidence fills globally or reports invented counts. Reproducibility requires runnable code and assertions. Reasoning explains policy consequences. Communication includes units, denominators, synthetic label and assistance log. Feedback: identify the offending operation, request a training-only fit and a held-out-perturbation test.

**Gap:** the existing a1 requires a public CSV with at least 500 rows and three repair columns. This fixture is *preparation*, not an authorized substitute. A qualified reviewer must select/verify lawful real-data sources, inspect actual repair needs and provide task-specific expected checks before official use. No real-data solution is invented here.

## AI-101 practical 2: defensible summaries and vectorised metrics

**Alignment:** AI-101-a2, outcomes o2/o3/o4. Use `grouped_report()` on cleaned *observed* values, not imputed measurements. Filter quality=`ok` explicitly. Station A has one observed value, mean 10 and undefined sample standard deviation (NaN, not zero). Station B has three, mean 73/3 and sample variance 589/3; its sample standard deviation is about 14.012. Missingness across the whole cleaned frame is 2/6, including a parse failure. Group counts exclude missing numeric values, while group row totals would include them; name the denominator.

For actual `[1,2,3]` and predicted `[1,4,2]`, residuals are `[0,-2,1]`: MAE=3/3=1, MSE=5/3 and RMSE=sqrt(5/3). `vector_metrics()` rejects unequal shapes, empty arrays, nonfinite values and non-vector inputs. Identical nonempty finite arrays give zero. Deviations from each group mean sum to zero over observed rows, within floating tolerance; NaNs remain missing.

**Independent tasks:** create a labelled table with counts/means/spreads and an accessible caption; compare a minimum-count filter with no filter; explain why a count cutoff does not establish independence, coverage or a population ranking. Compare vectorised and loop metrics for correctness before timing. Never imply a tiny synthetic sample supports a substantive real-world finding.

**Calibration:** method correctness requires valid denominators and missing-value treatment; competent summaries are traceable to code; strong work additionally checks selection/dependence and undefined spread; developing work omits one limitation; an unsupported population claim is insufficient communication evidence. Give criterion-specific feedback rather than “add more detail.” The real-data three-finding assignment still needs a source-specific review and chart/interpretation evidence; this practice guide is not a fabricated completed submission.

## AI-110 practical 1: geometry, shapes and PCA

**Alignment:** AI-110-a1, outcomes o1/o4. `algebra_lab()` checks hand calculations: L1 of `[-2,3,6]` is 11; L2 is sqrt(4+9+36)=7. `[5,-2]` is orthogonal to `[2,5]` because 10−10=0. Cosine between `[1,0,1]` and `[1,1,0]` is 1/(sqrt(2)*sqrt(2))=0.5; zero vectors make cosine undefined and need a stated policy.

Scaling diag(2,3) stretches axes; the quarter-turn matrix maps `[1,0]` to `[0,1]`; projection diag(1,0) loses the second coordinate and is singular. Trace batch `(5,3)` → `(5,4)` → `(5,2)` → `(5,1)`. A `(4,3)` weight after a `(5,3)` batch is incompatible: inner dimensions 3 and 4 differ. Explain the mismatch rather than coercing shapes until code runs.

The four centred synthetic points have sample covariance diag(4,1), using denominator n−1=3. Eigenvalues are 4 and 1, so first-component retained variance is 4/5=80%, **not accuracy**. Component signs may reverse without changing the projection geometry. Scaling can change PCA's answer; choosing raw units versus standardized features requires a substantive reason. No causal classes are recovered.

**Independent tasks:** calculate each matrix image by hand, test reconstruction with both components and one component, compare raw versus scaled PCA and explain rank deficiency. Review accessibility using a numeric table and written geometric description, not a diagram alone.

**Calibration:** competent method evidence matches hand/code calculations and dimensions; strong adds singular/zero-vector checks and scale rationale; developing work computes PCA but calls variance “accuracy”; insufficient evidence invents data or ignores incompatible dimensions. The real-data PCA requirement remains unmet by synthetic practice: source/rights, units, missingness and limitations need reviewer-approved real-data evidence.

## AI-110 practical 2: a checked optimiser

**Alignment:** AI-110-a2, outcomes o2/o3/o4. For design matrix D including an intercept, MSE L(w)=sum((Dw−y)^2)/n and gradient=2 Dᵀ(Dw−y)/n. `gradient_lab()` uses synthetic x=`[-2,-1,0,1,2]`, y=1+2x. At w=`[.2,-.3]`, the gradient is `[-1.6,-9.2]`. Central differences `(L(w+epsilon e_j)−L(w−epsilon e_j))/(2epsilon)` check each component; epsilon=1e−6 is a numerical check, not a proof for all functions.

The Hessian is diag(2,4); fixed-step convergence for this positive-definite quadratic requires 0<eta<2/4=0.5. Rate .05 converges slowly; .2 converges quickly; .6 diverges along the slope direction. Retain/tabulate all three loss histories, including divergence; never discard an unfavourable curve. Least squares via `np.linalg.lstsq` gives intercept 1 and slope 2; compare parameter difference and loss, not just a visually pleasing curve. No autograd or estimator fitting is used.

**Independent tasks:** introduce centred synthetic noise, change feature scale and explain the stability bound; try a rank-deficient design and distinguish unique predictions from nonunique weights. Derive why independent, constant-variance Gaussian errors yield a squared-error likelihood objective; the noise-free checkpoint does **not** prove those assumptions for any real data.

**Calibration:** competent work derives the gradient, verifies it, retains three histories and compares a stable least-squares solution; strong additionally examines step-size bounds/rank/scale; developing work runs descent but cannot explain updates; a wrong gradient masked by a copied plot is insufficient. Feedback should request a component-wise finite-difference check and a derivation locating the missing factor.

## AI-201 practical 1: leak-free comparison

**Alignment:** AI-201-a1, outcomes o1/o2/o3. `synthetic_tasks()` generates 240 independent synthetic rows, two features, a noisy linear regression target and a separately sampled binary target. Seed=2026; feature timing is defined by the generator, not a real population. The first 180 rows train/validate; the last 60 are held out. This index split is defensible only under the stated independent-generation assumption, not a recipe for devices/time series.

`comparison_lab()` declares two candidates per task before evaluation (ridge/tree and logistic/tree). Three-fold shuffled validation is confined to the first 180 rows; classification uses stratification. Each fold fits imputation, indicators and scaling inside its own pipeline. Keep every fold loss and mean: MSE for regression, log loss for classification. Select the smallest mean, with the recorded name tie-break, then refit only on the 180 rows. This lab does **not** evaluate the holdout. It is a bounded candidate comparison, not a claim of exhaustive optimisation.

**Independent tasks:** audit training indices and fitted medians, perturb held-out values and prove selection unchanged, propose a grouped/device or chronological split for a different intended use, and document why a future-derived feature leaks even inside a pipeline. More folds/candidates do not automatically make the study trustworthy.

**Calibration:** competent work retains a declared split, all validation results and fold-contained preprocessing; strong also tests isolation and feature timing; developing work lacks a complete candidate table; global preprocessing or final-test selection is insufficient evidence of independence. Original proposed a1 still requires a broader written protocol and provenance/limits; reference code alone does not satisfy the report.

## AI-201 practical 2: final evaluation and responsible inference

**Alignment:** AI-201-a2, outcomes o1–o6. `capstone_lab()` freezes the preceding comparison, then predicts each task's 60-row holdout once. The regression baseline is the **training** target mean. Pair baseline and model squared errors per row; mean difference equals baseline MSE minus model MSE. A positive difference favours the model on this sample, not a guaranteed population result. A seeded paired bootstrap illustrates a conditional interval assuming independent held-out rows; it does not account for all model-selection uncertainty and cannot be reused unchanged for dependent/grouped observations.

Classification uses a prespecified demonstration threshold .5, not a cost-optimal threshold found on test data. The matrix uses explicit label order `[0,1]`: TN/FP/FN/TP. Precision=TP/(TP+FP), recall=TP/(TP+FN); zero denominators are undefined, not automatically zero. Illustrative cost FP+5FN is not a real institutional/business cost. Hand checkpoint TP8/FP2/FN4/TN86 yields precision .8, recall 2/3 and cost22. A cost-driven threshold would require a *separate validation-stage* choice; no holdout retuning is permitted.

`predict_rows()` reuses the fitted regression pipeline and accepts only nonempty finite numeric rows with two features. Reject wrong width, NaN, infinity and nonnumeric input. This is a local function, not a deployed service; training missingness support does not imply the input contract allows missing values. No unsafe model deserialization or external service is added.

**Independent tasks:** submit environment/version manifest, scripts, split/candidate record, accessible metric table, PCA scale explanation (refer to algebra lab), citation/assistance log and a written defence of failure cases. Explain why a model losing to baseline can still demonstrate competent methodology. Do not publish a real-world claim from synthetic data.

**Calibration:** competent protocol freezes choices and reports traceable metrics/limits; strong tests contract/isolation and discusses bootstrap assumptions; developing work computes metrics but lacks provenance/defence; a fabricated conclusion or retuned final test is insufficient evidence. A full capstone reference report, reviewer calibration submissions and subject approval remain needed. This supplement improves runnable references; it does not certify that all 42 lesson practice tasks or six high-stakes solutions are complete.