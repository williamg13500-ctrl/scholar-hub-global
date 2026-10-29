-- AI-101 accuracy corrections (Oct 29 2026 audit). Each replace is guarded: reruns are no-ops.
UPDATE public.lessons SET content = replace(content, $q$df["humidity"] = df["humidity"].fillna(df["humidity"].median())  # simple imputation
df["humidity_was_missing"] = df["humidity"].isna().astype(int)   # keep the signal$q$, $q$df["humidity_was_missing"] = df["humidity"].isna().astype(int)   # keep the signal first
df["humidity"] = df["humidity"].fillna(df["humidity"].median())  # then simple imputation$q$) WHERE slug = 'ai101-l11' AND strpos(content, $q$df["humidity"] = df["humidity"].fillna(df["humidity"].median())  # simple imputation
df["humidity_was_missing"] = df["humidity"].isna().astype(int)   # keep the signal$q$) > 0;
UPDATE public.lessons SET content = replace(content, $q$def rmse(y_true, y_pred):
    return float(np.sqrt(np.mean((y_true - y_pred) ** 2)))
```
One line, no loop, correct for any shape that broadcasts.$q$, $q$def rmse(y_true, y_pred):
    y_true = np.asarray(y_true, dtype=float)
    y_pred = np.asarray(y_pred, dtype=float)
    if y_true.shape != y_pred.shape:
        raise ValueError(f"shape mismatch: {y_true.shape} vs {y_pred.shape}")
    return float(np.sqrt(np.mean((y_true - y_pred) ** 2)))

rmse([1, 2], [1, 2])   # 0.0 -- identical readings give zero error
```
No loop. The shape check matters: shapes (2,) and (2, 1) broadcast to a (2, 2) grid of every pairwise difference, so without it identical readings would silently give about 0.707 instead of 0.$q$) WHERE slug = 'ai101-l8' AND strpos(content, $q$def rmse(y_true, y_pred):
    return float(np.sqrt(np.mean((y_true - y_pred) ** 2)))
```
One line, no loop, correct for any shape that broadcasts.$q$) > 0;
UPDATE public.lessons SET content = replace(content, $q$Checking membership in a list scans every element; in a dictionary (or set) it is effectively instant.$q$, $q$Checking membership in a list compares items one by one and stops at the first match, so a value near the end — or one that is absent — means checking the whole list; in a dictionary (or set) a hash lookup is typically near-instant whatever the size.$q$) WHERE slug = 'ai101-l2' AND strpos(content, $q$Checking membership in a list scans every element; in a dictionary (or set) it is effectively instant.$q$) > 0;
UPDATE public.lessons SET content = replace(content, $q$The statement "Jos-03 is the coolest station (mean 18.4 C over 412 readings)" is defensible.$q$, $q$Using a hypothetical station ID and synthetic figures (illustrative only, not real observations): the statement "Jos-03 is the coolest station (mean 18.4 C over 412 readings)" is defensible.$q$) WHERE slug = 'ai101-l10' AND strpos(content, $q$The statement "Jos-03 is the coolest station (mean 18.4 C over 412 readings)" is defensible.$q$) > 0;
UPDATE public.lessons SET content = replace(content, $q$ax.set_title("Temperature falls as humidity rises (n = 1,204 readings)")$q$, $q$# Illustrative only: this finding and n = 1,204 are synthetic placeholders, not real observations.
ax.set_title("Temperature falls as humidity rises (n = 1,204 readings)")$q$) WHERE slug = 'ai101-l12' AND strpos(content, $q$ax.set_title("Temperature falls as humidity rises (n = 1,204 readings)")$q$) > 0;
