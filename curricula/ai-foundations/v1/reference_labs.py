"""Instructor-only synthetic practice references; no network, persistence or official marking.

Run from a scientific Python environment. Dependencies are local test tools, not app packages.
The guides explain differences from existing real-data assignment requirements.
"""
import numpy as np
import pandas as pd
from sklearn.base import clone
from sklearn.decomposition import PCA
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge, LogisticRegression
from sklearn.metrics import confusion_matrix, mean_squared_error, log_loss
from sklearn.model_selection import KFold, StratifiedKFold, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeRegressor, DecisionTreeClassifier


def clean_table():
    """AI-101 practical 1: six synthetic rows plus one exact duplicate, not observations."""
    raw = pd.DataFrame({
        "id": [1, 2, 3, 4, 5, 6, 1],
        "station": [" Station A ", "Station B", "Station A", "Station B", "Station A", "Station B", " Station A "],
        "temperature": ["10", "13", None, "20", "bad", "40", "10"],
        "quality": [" OK ", "ok", "OK", "ok", "review", "ok", " OK "],
    })
    original = raw.copy(deep=True)
    cleaned = raw.drop_duplicates().copy()
    cleaned["station"] = cleaned["station"].str.strip()
    cleaned["quality"] = cleaned["quality"].str.strip().str.lower()
    numeric = pd.to_numeric(cleaned["temperature"], errors="coerce")
    # Record parsing failures separately from values already missing.
    cleaned["parse_failed"] = cleaned["temperature"].notna() & numeric.isna()
    cleaned["temperature_missing"] = numeric.isna()
    cleaned["temperature"] = numeric
    # The first four rows are training ONLY for the explicitly synthetic ML exercise.
    train, heldout = cleaned.iloc[:4].copy(), cleaned.iloc[4:].copy()
    median = float(train["temperature"].median())
    if not np.isfinite(median):
        raise ValueError("No finite training median; stop and review feature policy")
    for frame in (train, heldout):
        frame["temperature_filled"] = frame["temperature"].fillna(median)
    return {"raw": original, "cleaned": cleaned, "train": train, "heldout": heldout,
            "median": median, "duplicates": int(raw.duplicated().sum())}


def vector_metrics(actual, predicted):
    actual = np.asarray(actual, dtype=float)
    predicted = np.asarray(predicted, dtype=float)
    if actual.ndim != 1 or actual.shape != predicted.shape or not actual.size:
        raise ValueError("Require matching, nonempty one-dimensional arrays")
    if not np.isfinite(actual).all() or not np.isfinite(predicted).all():
        raise ValueError("Metrics require finite values")
    error = actual - predicted
    return {"mae": float(np.abs(error).mean()), "rmse": float(np.sqrt((error ** 2).mean()))}


def grouped_report():
    """AI-101 practical 2: descriptive results use observed values, not filled data."""
    frame = clean_table()["cleaned"]
    good = frame.loc[frame["quality"] == "ok"]
    groups = good.groupby("station")["temperature"].agg(["count", "mean", "std"])
    deviations = good["temperature"] - good.groupby("station")["temperature"].transform("mean")
    return {"groups": groups, "missingFraction": float(frame["temperature"].isna().mean()),
            "deviations": deviations, "metrics": vector_metrics([1, 2, 3], [1, 4, 2])}


def algebra_lab():
    """AI-110 practical 1: exact hand checkpoints and synthetic PCA, no real-data claim."""
    vector = np.array([-2., 3., 6.])
    first, second = np.array([1., 0., 1.]), np.array([1., 1., 0.])
    transforms = {
        "scale": np.array([[2., 0.], [0., 3.]]),
        "quarter_turn": np.array([[0., -1.], [1., 0.]]),
        "projection": np.array([[1., 0.], [0., 0.]]),
    }
    # Four centred synthetic points have sample covariance diag(4,1).
    a, b = np.sqrt(6.), np.sqrt(1.5)
    points = np.array([[a, 0.], [-a, 0.], [0., b], [0., -b]])
    pca = PCA(n_components=2).fit(points)
    batch = np.ones((5, 3))
    hidden = batch @ np.ones((3, 4))
    hidden2 = hidden @ np.ones((4, 2))
    output = hidden2 @ np.ones((2, 1))
    return {"l1": float(np.abs(vector).sum()), "l2": float(np.linalg.norm(vector)),
            "orthogonal": float(np.array([2., 5.]) @ np.array([5., -2.])),
            "cosine": float(first @ second / (np.linalg.norm(first) * np.linalg.norm(second))),
            "transforms": transforms, "eigenvalues": pca.explained_variance_,
            "varianceRatio": pca.explained_variance_ratio_,
            "shapes": [batch.shape, hidden.shape, hidden2.shape, output.shape]}


def loss_gradient(design, target, weights):
    residual = design @ weights - target
    return float(np.mean(residual ** 2)), 2 * design.T @ residual / len(target)


def gradient_lab():
    """AI-110 practical 2: no fitting/autograd; intercept is a design column."""
    x = np.array([-2., -1., 0., 1., 2.])
    design = np.column_stack([np.ones(len(x)), x])
    target = 1 + 2 * x  # Noise-free synthetic checkpoint; not evidence for Gaussian noise.
    start = np.array([.2, -.3])
    eps = 1e-6
    _, analytic = loss_gradient(design, target, start)
    numerical = np.array([
        (loss_gradient(design, target, start + eps * np.eye(2)[i])[0]
         - loss_gradient(design, target, start - eps * np.eye(2)[i])[0]) / (2 * eps)
        for i in range(2)
    ])
    histories, fits = {}, {}
    for rate in (.05, .2, .6):
        weights = np.zeros(2)
        losses = []
        for _ in range(100):
            loss, gradient = loss_gradient(design, target, weights)
            losses.append(loss)
            weights -= rate * gradient
        histories[rate], fits[rate] = losses, weights
    solution = np.linalg.lstsq(design, target, rcond=None)[0]
    hessian = 2 * design.T @ design / len(target)
    return {"analytic": analytic, "numerical": numerical, "histories": histories,
            "fits": fits, "solution": solution, "stableRateUpperBound": float(2 / np.linalg.eigvalsh(hessian).max())}


def synthetic_tasks():
    rng = np.random.default_rng(2026)
    x = rng.normal(size=(240, 2))
    regression = 1 + 2 * x[:, 0] - x[:, 1] + rng.normal(0, .2, len(x))
    # Independent binary labels conditionally sampled from this synthetic logistic model.
    probability = 1 / (1 + np.exp(-(x[:, 0] - .5 * x[:, 1])))
    binary = rng.binomial(1, probability)
    missing = x.copy()
    missing[::11, 0] = np.nan
    return missing, regression, binary


def comparison_lab():
    """AI-201 practical 1: CV uses first 180 independent rows; last 60 are untouched."""
    x, regression, binary = synthetic_tasks()
    train_x = x[:180]
    reg_y, cls_y = regression[:180], binary[:180]
    # Bounded candidates are declared before evaluation, not tuned against holdout.
    candidates = {
        "regression": [("ridge1", Ridge(alpha=1)), ("tree3", DecisionTreeRegressor(max_depth=3, min_samples_leaf=5, random_state=7))],
        "classification": [("logistic1", LogisticRegression(C=1, max_iter=1000, random_state=7)), ("tree3", DecisionTreeClassifier(max_depth=3, min_samples_leaf=5, random_state=7))],
    }
    results, fitted = {}, {}
    for task, estimators in candidates.items():
        y = reg_y if task == "regression" else cls_y
        cv = KFold(3, shuffle=True, random_state=7) if task == "regression" else StratifiedKFold(3, shuffle=True, random_state=7)
        scoring = "neg_mean_squared_error" if task == "regression" else "neg_log_loss"
        table, pipelines = [], {}
        for name, estimator in estimators:
            pipeline = Pipeline([("impute", SimpleImputer(strategy="median", add_indicator=True)),
                                 ("scale", StandardScaler()), ("model", estimator)])
            folds = -cross_val_score(pipeline, train_x, y, cv=cv, scoring=scoring)
            table.append({"name": name, "foldLosses": folds.tolist(), "meanLoss": float(folds.mean())})
            pipelines[name] = pipeline
        selected = min(table, key=lambda row: (row["meanLoss"], row["name"]))["name"]
        fitted[task] = clone(pipelines[selected]).fit(train_x, y)
        results[task] = {"validation": table, "selected": selected}
    return {"results": results, "models": fitted, "trainingRows": 180, "holdoutRows": 60,
            "split": {"train": list(range(180)), "holdout": list(range(180, 240))}}


def predict_rows(model, rows):
    try:
        rows = np.asarray(rows, dtype=float)
    except (TypeError, ValueError) as error:
        raise ValueError("Inputs must be numeric rows") from error
    # Training may handle missingness, but this deliberately finite local contract rejects it.
    if rows.ndim != 2 or not len(rows) or rows.shape[1] != 2 or not np.isfinite(rows).all():
        raise ValueError("Require nonempty finite rows with two features")
    return model.predict(rows)


def capstone_lab():
    """AI-201 practical 2: freeze CV choices, then evaluate each holdout task once."""
    study = comparison_lab()
    x, regression, binary = synthetic_tasks()
    prediction = study["models"]["regression"].predict(x[180:])
    baseline = np.full(60, regression[:180].mean())
    probability = study["models"]["classification"].predict_proba(x[180:])[:, 1]
    # Fixed demonstration threshold, not a cost-optimal threshold learned from test data.
    labels = (probability >= .5).astype(int)
    matrix = confusion_matrix(binary[180:], labels, labels=[0, 1])
    tn, fp, fn, tp = matrix.ravel()
    differences = (regression[180:] - baseline) ** 2 - (regression[180:] - prediction) ** 2
    # Paired bootstrap assumes independent held-out rows; no population/causal claim.
    rng = np.random.default_rng(9)
    sampled_means = differences[rng.integers(0, 60, (1000, 60))].mean(axis=1)
    return {"study": study, "regressionMse": float(mean_squared_error(regression[180:], prediction)),
            "baselineMse": float(mean_squared_error(regression[180:], baseline)),
            "pairedDifferenceMean": float(differences.mean()), "pairedInterval": np.quantile(sampled_means, [.025, .975]),
            "classificationLogLoss": float(log_loss(binary[180:], probability)),
            "confusion": matrix, "precision": float(tp / (tp + fp)) if tp + fp else None,
            "recall": float(tp / (tp + fn)) if tp + fn else None,
            "falsePositiveCost1FalseNegativeCost5": int(fp + 5 * fn), "threshold": .5}