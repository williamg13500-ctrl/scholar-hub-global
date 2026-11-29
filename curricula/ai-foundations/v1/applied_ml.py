"""AI-201 original, review-required teaching. Not deployed or officially assessed."""
def lesson(i,title,outcome,content,task,solution,q,options,a,feedback):
 return {'id':f'ai201-l{i}','title':title,'outcome':outcome,'content':content,'practice':{'task':task,'solution':solution},'questions':[{'q':q,'options':options,'a':a,'e':feedback}]}
LESSONS = [
lesson(1,'Train, validation and test discipline','Choose a split that respects the unit, time ordering and intended use.',
'''## What is being predicted?
Supervised learning maps features X to a target y using labelled examples. Before fitting, specify what is known at prediction time and what the prediction is meant to support. A feature recorded after the outcome is not a valid predictor at the earlier decision time, even if it makes validation look excellent. For a proposed churn task, a cancellation timestamp would reveal the label; it must not become an input. We use synthetic tasks here, not real customer records.

## Three roles for data
Training fits parameters and preprocessing. Validation chooses model families or hyperparameters. A final test estimates performance after choices are fixed. Repeatedly choosing against a test score changes that test into validation. For independent rows, a seeded shuffled split may be appropriate. For future forecasting, train on earlier periods and test on later ones. For repeated individuals, keep all records of an individual in one partition. Stratification preserves approximate label proportions; it does not fix leakage or group dependence.

## Worked split protocol
Generate 200 independent synthetic rows and assign indices 0–119 to training, 120–159 to validation and 160–199 to final test. This fixed partition is acceptable only because generation is independent and identically distributed; do not reuse it as a recipe for time-dependent data. Fit imputation/scaling on the 120 training rows. Compare two prespecified models using validation only. After selecting and documenting a model, refit according to the declared protocol and evaluate the test once. Save the split indices, seed and feature definitions.

## Audit
Ask: could any feature reveal the outcome? Do rows share an entity? Would deployment occur later than training? Does preprocessing use held-out values? The official common-pitfalls reading shows why a transform fitted globally leaks. Good evaluation starts with design, not a high score. A simple model with a defensible split is stronger evidence than a complex model tested on near-duplicate training records.''',
'Design a split for five readings from each of 30 devices, intended for new devices.','Use a device-level partition so a device is entirely in one split. Document whether new devices match the deployment population; row-level random splitting leaks device-specific information.',
'Which feature leaks a future churn label?',['Account age known now','Cancellation timestamp recorded after outcome','Prior usage known now','Plan type known now'],1,'Future cancellation reveals information unavailable at prediction time.'),
lesson(2,'Linear and logistic regression','Compute a linear prediction and interpret a logistic probability without confusing it with causation.',
'''## Linear prediction
A linear regression predicts y-hat = b + sum(w_j x_j). For squared-error loss, a least-squares solver chooses weights minimising training residual squares. In a synthetic model b=1, w=2 and x=3, the prediction is 7. The coefficient describes the fitted conditional relationship in the selected features; it is not automatically the causal effect of changing x. A rank-deficient design can have non-unique coefficients even when predictions are well-defined; prefer a stable least-squares solver to a manually inverted matrix.

## Binary classification
Logistic regression computes p = 1/(1+exp(-z)) for z=b+w dot x. For z=0, p=0.5; for z=log(3), p=0.75. A probability is not a hard label: classification requires a separately chosen threshold. Logistic regression typically minimises log loss, not squared error on hard labels. A coefficient changes log odds conditional on the other features. It does not mean the probability increases by that coefficient for every input.

## Numerical stability
Large negative z makes exp(-z) overflow in naive code. Libraries implement stable forms; when deriving, recognise why direct evaluation can fail. Probabilities close to zero or one also require care in log loss. Do not silently clip labels or replace an unstable computation with an unexplained number. Use established estimators for the main study and hand calculations to check understanding.

## Practice workflow
Fit a linear model on a synthetic continuous target and a logistic model on a synthetic binary target. Record the generator and split. Compare regression with a training-mean baseline and classification with a declared simple baseline. A good training fit alone does not establish generalisation. Read the scikit-learn linear-model documentation and identify which loss each estimator optimises.''',
'Calculate a linear prediction for b=1,w=[2,-1],x=[3,4] and a logistic probability for z=0.','Linear: 1+6-4=3. Logistic: 0.5. Neither number proves a causal effect; a probability needs a decision rule to become a label.',
'For logistic z=0, what is predicted?',['Certain positive class','Probability 0','Probability 0.5','Regression coefficient 0.5'],2,'The sigmoid of zero is 0.5; the final label depends on the selected threshold.'),
lesson(3,'Decision trees and ensembles','Explain a tree split and contrast bagging with boosting.',
'''## Splitting a feature space
A regression tree partitions feature space into regions and predicts a training-target average within each terminal region. A classification tree uses class information to choose splits, often through impurity reduction. A depth-one tree is a stump. A very deep tree can isolate single observations and memorise training noise. Trees do not require feature standardisation in the same way distance-based methods do, but missing-value and categorical support depend on the estimator and version.

## Worked regression split
Synthetic x values [0,1,2,3] and y values [1,1,5,5] can be split at x=1.5. The left leaf predicts 1, the right predicts 5; training squared error is zero. Add noise or future points and the same split may no longer be reliable. If a leaf has one row, its prediction is extremely sensitive to that row. Minimum leaf size and maximum depth are modelling controls, selected without touching the final test.

## Ensembles
Bagging trains models on resampled training data and aggregates predictions, reducing variance when base models are not perfectly correlated. Random forests add feature randomness. Boosting builds a sequence where later models address errors or loss gradients of the current ensemble; it is not simply independent voting. More estimators do not guarantee better evaluation performance. Depth, learning rate and number of boosting stages interact and need bounded validation.

## Inspect, do not overclaim
An impurity-based feature importance can favour variables with many candidate split points and does not establish causation. Compare permutation-based effects on suitable validation data and discuss correlated features. Never interpret importance as “this variable causes the outcome.” Use a modest tree as an interpretable baseline and record the training/validation gap.''',
'What are stump predictions for x=[0,1,2,3], y=[1,1,5,5] split at 1.5? What changes if the last y is 100?','Initially predictions are 1 and 5. With last y=100 the right mean becomes 52.5; one extreme observation changes the leaf substantially. This is sensitivity, not proof the feature causes y.',
'Which describes boosting?',['Every tree is fitted independently with no shared loss','Only one untrained tree is used','It eliminates all overfitting','Later learners address errors or loss gradients of the ensemble'],3,'Boosting is sequential loss reduction; it still requires validation and regularisation.'),
lesson(4,'Overfitting and regularisation','Diagnose fit gaps and explain the bias–variance trade-off for squared prediction error.',
'''## Fit is not validation
Training error measures fit to the same data that chose parameters. Validation error measures new observations under a stated design. A model with training MSE 0.01 and validation MSE 9 may be overfitting, though shift or preprocessing defects must also be investigated. A model with both errors near 9 may underfit or face irreducible uncertainty. Do not diagnose from two numbers alone: inspect target scale, baseline, sampling, leakage and residuals.

## Regularisation
Ridge adds a penalty proportional to squared L2 coefficient magnitude; lasso uses L1. In the usual formulation the intercept is treated separately. A coefficient penalty depends on feature scaling, so unscaled units can distort comparisons. Increasing penalty can reduce variance but increase bias. There is no penalty value that is best for every dataset. Select it on training/validation data with preprocessing inside the validation procedure.

## Learning curves
Compare errors as training size grows, holding the procedure fixed. Under suitable sampling, validation may improve; the rate is not universally 1/sqrt(n). That formula applies to standard error of a sample mean under independence/equal-variance assumptions, not every model's prediction error. A persistent gap may indicate variance; high converged errors may suggest bias, limited features or noise. A shifted evaluation population changes this interpretation.

## Practice
For a synthetic polynomial task, compare linear and degree-8 models using one declared split. Record training/validation errors and plot or tabulate them against penalty strength. Keep the final test untouched. A surprising result is a reason to investigate rather than adjust the reported metric after seeing outcomes. State every exploratory change.''',
'Interpret training/validation MSE pairs (1,1.2), (0,12), and (10,11) relative to baseline 12.','First shows a small gap and improvement under this split. Second suggests overfit or a design defect. Third offers limited improvement and may underfit or face noise; additional inspection is required.',
'How should a ridge penalty be selected?',['On training/validation data within a declared pipeline','By minimising final test error repeatedly','From university branding','By setting it to zero for all tasks'],0,'Regularisation is a model choice; final test data must not choose it.'),
lesson(5,'Categorical and text representations','Construct representations without imposing unsupported order or leaking vocabulary.',
'''## Representation is a modelling decision
Categorical values such as red, green and blue do not have a natural numerical order. Encoding them as 0,1,2 can impose distances or monotonicity that the model should not assume. One-hot encoding uses separate indicators. It increases dimension and needs an explicit policy for unseen categories. Fit category vocabulary on training data only. An unknown-category handling option avoids a crash but does not prove the model behaves well on new populations.

## Worked one-hot example
Training categories [red,blue,red] define two columns. With order [blue,red], blue maps to [1,0] and red to [0,1]. A future green category needs a declared unknown policy; all-zero encoding may be permitted but must be documented and monitored. Missing is not always an ordinary category; choose handling based on the feature's meaning and the estimator.

## Text features
Bag-of-words counts tokens; TF-IDF reweights common terms. Vocabulary and inverse-document-frequency values are fitted from training text, not the full corpus before splitting. Tokenisation choices change what is represented: case, punctuation and language matter. Sparse features conserve memory; converting a large sparse matrix to dense can exhaust it. Text often contains identifiers or personal details: this curriculum uses synthetic text and does not invite scraping or collecting learner messages.

## Limits
A token count cannot fully capture meaning, negation or social context. A “high importance” term may reveal a shortcut such as a template or source rather than the intended construct. Review subgroup and domain behaviour only where data and governance justify it. Different languages and accessibility needs require careful evaluation, not assumptions about intelligence from writing style.''',
'Why is fitting TF-IDF on train plus test text a leakage risk?','Test vocabulary/frequencies influence the fitted representation. Fit the vectoriser inside training folds; evaluate on transformed held-out text without learning from it.',
'What is unsafe about encoding unordered colours as 0,1,2?',['It never uses memory','It necessarily handles unknown categories','It may impose an artificial order or distance','It proves causal effects'],2,'Numeric codes can imply ordering/distances unsupported by an unordered category.'),
lesson(6,'Scaling and imputation within folds','Explain why each validation fold needs its own fitted preprocessing.',
'''## A transform has learned state
A mean, median, standard deviation and category vocabulary are fitted quantities. Fitting a median on all rows before cross-validation lets validation values affect the training representation. The effect may seem small, but the evaluation no longer estimates the intended training procedure. Fit each transform on that fold's training part and apply the same fitted state to its held-out part.

## Worked fold
Training values [10,13,NaN,20] give median 13. Held-out values [NaN,40] must be filled with 13, not a median recomputed using 40. The missingness indicator must be recorded before filling if it is part of the model. If an entire training column is missing, median fitting has no finite value; decide explicitly whether to drop that feature or use an approved constant/policy. Do not silently import a value from validation.

## Scaling choices
Standard scaling subtracts a training mean and divides by training standard deviation. Robust alternatives may reduce sensitivity to extremes but still require fitted training statistics. A constant feature has zero spread and requires safe handling. Standardisation is not required for every method: tree splits are typically insensitive to linear rescaling, while coefficient penalties and distances depend strongly on scale.

## Missingness and interpretation
MCAR, MAR and MNAR are mechanism assumptions, not classifications that an observed missingness chart proves. Under MNAR, routine imputation does not resolve the identification problem; sensitivity analyses need assumptions and qualified guidance. Use synthetic patterns here. A prediction can exploit a missingness indicator that reflects a collection process; if that process changes, performance may shift. Document this risk rather than claiming the indicator always improves fairness or accuracy.''',
'Fill train [10,13,NaN,20] and test [NaN,40] using the training median.','Training median=13, train becomes [10,13,13,20], test becomes [13,40]. Record indicators before filling; never calculate a joint train/test median.',
'When should a fold median be fitted?',['After reading final test targets','On that fold’s training partition','On all rows before cross-validation','Only from the held-out partition'],1,'Preprocessing is part of the learned procedure and must be fitted inside the fold.'),
lesson(7,'Pipelines as executable methodology','Build a preprocessing/estimator pipeline that can be validated as one procedure.',
'''## Compose the procedure
A pipeline chains transforms and a final estimator. Calling fit learns all required state from its input; predict transforms new rows with that fitted state. This makes validation evaluate preprocessing and prediction together. Pipelines do not prevent every leak: a future-derived feature or an incorrect split remains wrong inside a tidy pipeline.

## Worked numerical pipeline
```python
import numpy as np
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge
model = Pipeline([
    ("impute", SimpleImputer(strategy="median", add_indicator=True)),
    ("scale", StandardScaler()),
    ("regress", Ridge(alpha=1.0)),
])
X = np.array([[1.0], [2.0], [np.nan], [4.0]])
y = np.array([3.0, 5.0, 7.0, 9.0])  # synthetic teaching values
model.fit(X, y)
print(model.predict(np.array([[3.0]])))
```
This tiny example teaches composition, not credible predictive validation. Declare supported package versions and investigate all-missing features. The indicator may change dimension; column schemas and unknown/missing cases need tests. For mixed features, ColumnTransformer can apply separate numeric and categorical transforms while preserving one fitted procedure.

## Traceability
Save feature names, expected input shape, fitted procedure specification and software versions. An estimator object without its preprocessing is not the full model. If a report uses scaled features but an inference function receives raw values, the predictions are inconsistent. Test the same transformation path for validation and inference.

## Practice
Fit the pipeline inside a cross-validation loop, not before it. Compare one fold's learned mean with that fold's training data. Add tests for missing inputs, shape mismatch and a legitimate new row. Never deserialize an untrusted pickled model: loading can execute arbitrary code. Artifact signing, deployment and monitoring are later operational requirements, not capabilities supplied by this source lesson.''',
'Why is saving only Ridge coefficients insufficient when scaling/imputation were used?','Inference also needs the fitted median, indicator rules and scaling mean/spread. Store and apply the whole declared procedure; otherwise raw inputs use a different representation.',
'What does a pipeline fail to fix by itself?',['Consistent transform ordering','Applying fitted preprocessing','A target-revealing feature or wrong split','Composition of estimator and transforms'],2,'A pipeline manages learned transformations, not invalid feature timing or evaluation design.'),
lesson(8,'Cross-validation and bounded search','Select hyperparameters without using the final holdout and interpret variation across folds.',
'''## Validation as a procedure estimate
K-fold validation fits on k-1 partitions and evaluates on the remaining one, repeating so each row is held out once. It estimates performance of the procedure under that partition design. Groups, time ordering and rare classes can invalidate ordinary shuffled folds. A mean fold score is not automatically a confidence interval; folds overlap in training data and their scores are not independent experiments.

## Worked search
Use the pipeline from Lesson 7 with 120 independent synthetic training rows. Prespecify ridge alpha values [0.1,1,10] and 5 seeded shuffled folds. In GridSearchCV, search the parameter name regress__alpha and score with neg_mean_squared_error. scikit-learn negates loss so larger is better; convert back to positive MSE for reporting. Preprocessing stays inside the pipeline in each fold. The final 40-row test from the protocol remains outside the search.

## Selection and optimism
The best validation result among many choices benefits from selection. If you want an unbiased estimate of a tuning procedure using cross-validation, an outer evaluation loop may be needed. For this course, keep a modest, prespecified search and one untouched final holdout. Document the budget and decision rule. Trying hundreds of configurations and reporting only the winner conceals multiplicity and researcher choices.

## Practice
Explain which data fits a fold median, which data chooses alpha and which data estimates final performance. Report all candidate mean fold MSEs and variation, not only a cherry-picked winning fold. If alpha selection is unstable across splits, state that and consider whether the performance difference matters practically. No algorithm or search guarantees a deployable model.''',
'A search scores two candidates as -2 and -5 under neg_mean_squared_error. Which is better and what MSEs are they?','-2 is larger and preferred; MSEs are 2 and 5. Model selection uses validation results, not the untouched final test.',
'Which score is best under neg_mean_squared_error?',['-2 compared with -5','-5 compared with -2','The most negative value always','Scores cannot be converted to MSE'],0,'The negative loss convention makes larger better; -2 corresponds to MSE 2.'),
lesson(9,'Confusion matrices and error costs','Compute precision/recall and choose a metric appropriate to the target decision.',
'''## Count the errors
For a binary decision, true positives are positive cases predicted positive, false positives are negatives predicted positive, false negatives are positives predicted negative and true negatives are negatives predicted negative. With TP=8, FP=2, FN=4, TN=86, accuracy is 94/100, precision is 8/10=0.8 and recall is 8/12≈0.667. Always state which class is positive and the denominator. Accuracy can be high while missing many rare positives.

## Costs matter
A false alert and a missed event may have different consequences. If each false positive costs 1 and each false negative costs 5 in a hypothetical task, total observed error cost is 2*1+4*5=22. These costs are teaching choices, not verified organisational values. Actual costs require stakeholders and governance. Precision is not sensitivity; recall/sensitivity divides by actual positives. Specificity divides true negatives by actual negatives.

## Undefined metrics
If the model predicts no positives, precision has a zero denominator. A library may return zero with a warning or a configured zero_division value; state that policy instead of hiding the case. Rare classes need enough relevant observations to interpret a metric. Aggregate performance can conceal subgroup differences, but evaluating protected characteristics requires lawful data and qualified guidance; do not collect them in this exercise.

## Practice
Compute the four metrics and cost for a supplied synthetic confusion matrix. Compare an always-negative baseline. Explain why maximizing accuracy may be unsuitable for a rare-event task. Label every number as observed on the test sample, include n and avoid claiming the same performance in deployment.''',
'For TP=8,FP=2,FN=4,TN=86 compute precision, recall and cost with FP cost 1/FN cost 5.','Precision=0.8; recall=2/3; cost=22 arbitrary teaching units. Accuracy=0.94; it does not describe recall alone.',
'What is precision for TP=8, FP=2?',['8/12','8/10','86/88','94/100'],1,'Precision divides true positives by predicted positives: 8/(8+2).'),
lesson(10,'Thresholds, ROC and precision–recall','Choose a probability threshold using validation data and distinguish ranking from calibration.',
'''## A score is not a policy
A probability or score needs a threshold to become a decision. Lowering a positive threshold generally increases both true positives and false positives on a fixed set. Choose a threshold using validation data and a declared cost/constraint, not the final test. The value 0.5 is a convention, not a universal optimum.

## Worked threshold calculation
For synthetic probabilities [0.9,0.6,0.4,0.1] and labels [1,0,1,0], threshold 0.5 gives TP=1,FP=1,FN=1,TN=1. Threshold 0.3 gives TP=2,FP=1,FN=0,TN=1. The lower threshold improves recall here while leaving precision at 2/3 rather than 1/2; other samples need not behave identically. State whether equality is positive (here p>=threshold).

## Curves
ROC plots true positive rate against false positive rate across thresholds; PR plots precision against recall. PR often makes rare-positive performance more visible, and its baseline depends on prevalence. AUC summarizes ranking across thresholds, not an operating decision or calibration. A model can rank correctly while assigning poorly calibrated probabilities. Calibration asks whether stated probabilities match outcome frequencies under the evaluation conditions; it cannot be assumed from a good ROC AUC.

## Practice
Enumerate confusion counts for the four scores at thresholds 0.3,0.5,0.8. Choose a threshold on the validation set under a stated false-negative cost, lock it and report final test metrics. Explain how a prevalence shift may change precision even if sensitivity/specificity remain similar. Report constraints and uncertainty, not a universally “optimal” threshold.''',
'At threshold 0.3 for p=[.9,.6,.4,.1], y=[1,0,1,0], compute precision and recall.','TP=2,FP=1,FN=0,TN=1; precision=2/3, recall=1. Equality rule is p>=threshold. Values are synthetic.',
'A high ROC AUC establishes which claim?',['Perfect calibration','A universally optimal threshold','Good ranking under the evaluated sample, not necessarily calibration','No false positives in deployment'],2,'Ranking, calibration, decision thresholds and deployment validity are different questions.'),
lesson(11,'Clustering and PCA without invented labels','Interpret unsupervised structure while distinguishing scale choices from discovered truth.',
'''## No target does not mean no assumptions
Clustering groups observations according to a representation and distance criterion. K-means minimizes within-cluster squared distances for a selected k; it is sensitive to scale, initialization and outliers. A cluster is not automatically a real social group, diagnosis or causal category. Choose preprocessing and k using a declared purpose and inspect stability. An unsupervised method can still leak evaluation information if used as a learned transform before a supervised split.

## Worked scale issue
Features [annual income, number of visits] use very different units. Euclidean distances on raw values may be dominated by income. Standardising may be sensible for equal weighting but is not required if raw variance has meaningful importance. Document the choice. Synthetic groups in an exercise must remain labelled synthetic, not “discovered student types.” Avoid attaching sensitive labels to patterns without evidence and governance.

## PCA
PCA centres data and selects directions of maximal variance. Standardisation is optional and changes the problem. Explained variance measures retained variability, not predictive usefulness, fairness or causal importance. With eigenvalues [4,1], the first component retains 4/5=80% of total variance. A low-variance direction can still contain predictive information. Fit PCA on training rows if it is part of a supervised pipeline.

## Practice
Construct a synthetic 2D cloud, run PCA and report explained variance ratios and the scale choice. Run k-means for two prespecified k values and examine whether results are stable under seeds. Include a text/table alternative to plots. Do not pick k solely to obtain a preferred story. Official estimator documentation explains assumptions and numerical choices; it does not certify that clusters represent actual categories.''',
'With covariance eigenvalues [4,1], what variance fraction does the first component retain, and what does it not prove?','80%. It does not prove 80% prediction accuracy, usefulness or a real-world category. Scaling choice and evaluation purpose must be stated.',
'PCA explained variance of 80% means…',['80% classifier accuracy','80% retained variance under the chosen representation','80% causal effect','All features must be standardised'],1,'Explained variance describes variability retained, not prediction accuracy or causal validity.'),
lesson(12,'Tested inference contract, not a claimed deployment','Specify and test a prediction interface with input validation and reproducibility limits.',
'''## Prediction needs a contract
A trained estimator is only one part of an inference service. Define input fields, units, allowed ranges, missing/unknown policies and output meaning. Validation and prediction must use the same fitted pipeline. Never trust arbitrary executable model files; loading untrusted pickle-like artifacts can execute code. This course authors a local interface and API contract, not a live public service or a claim of secure deployment.

## Worked local interface
```python
import numpy as np
def predict_rows(fitted_pipeline, rows):
    X = np.asarray(rows, dtype=float)
    if X.ndim != 2 or X.shape[1] != 1:
        raise ValueError("Expected rows with one numeric feature")
    if not np.isfinite(X).all():
        raise ValueError("Finite values required by this contract")
    result = fitted_pipeline.predict(X)
    return {"predictions": [float(v) for v in result],
            "data_scope": "synthetic teaching generator"}
```
This strict example disallows missing values even if the fitted imputer can handle them; input policy must be intentional and consistent. To allow missingness, explicitly specify allowed fields and distinguish NaN from infinity. Tests should cover valid rows, wrong shape, text that cannot convert and non-finite inputs. No arbitrary code is executed in the website lesson.

## Proposed API design
Document a POST /predict contract as design only: JSON with rows, a model-version identifier and numeric outputs plus scope/limitations. Do not launch a server in this exercise. A real service would require security review, authorization, rate limits, monitoring, artifact integrity, data retention decisions and operational ownership. Logging complete personal inputs is not an acceptable default. Model drift and broken schemas need detection; validation success alone does not guarantee valid predictions.

## Practice and handover
Use the same fitted pipeline for held-out evaluation and local inference. Reproduce one output by tracing preprocessing and prediction. Submit unit tests and a plain-language contract, then list the missing requirements for genuine deployment. A failing test is evidence of a gap to resolve, not something to suppress. Instructor verification remains unassigned pending approved academic review.''',
'List four tests for predict_rows and explain why this is not deployment.','Valid 2D one-column rows succeed; wrong columns fail; unconvertible text fails; non-finite input fails. The local function lacks hosted security, monitoring, ownership and deployment review.',
'What must be reused at inference?',['Only the displayed course title','A newly fitted transform on each request','Test labels','The fitted preprocessing and estimator together'],3,'Inference must apply the same fitted procedure, not refit from new requests.')
]
