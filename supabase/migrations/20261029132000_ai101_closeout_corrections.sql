-- AI-101 close-out: l11 train-only imputation example; l10 neutral synthetic station label. Guarded: reruns are no-ops.
UPDATE public.lessons SET content = replace(content, $q$df = df.dropna(subset=["temperature"])              # drop rows lacking the target
df["humidity_was_missing"] = df["humidity"].isna().astype(int)   # keep the signal first
df["humidity"] = df["humidity"].fillna(df["humidity"].median())  # then simple imputation
```$q$, $q$df = df.dropna(subset=["temperature"])              # drop rows lacking the target
df["humidity_was_missing"] = df["humidity"].isna().astype(int)   # keep the signal first
train = df.sample(frac=0.8, random_state=0)          # split before computing any statistic
test = df.drop(train.index)
train_median = train["humidity"].median()            # learned from training rows only
train["humidity"] = train["humidity"].fillna(train_median)
test["humidity"] = test["humidity"].fillna(train_median)  # same training value applied to test
```
Synthetic teaching example (not real observations): training humidity `[10, 13, NaN, 20]` has median 13.0, so training becomes `[10, 13, 13, 20]` and test `[NaN, 40]` becomes `[13, 40]`. A median over all rows would be 16.5 — that difference is the leak.$q$) WHERE slug = 'ai101-l11' AND strpos(content, $q$df = df.dropna(subset=["temperature"])              # drop rows lacking the target
df["humidity_was_missing"] = df["humidity"].isna().astype(int)   # keep the signal first
df["humidity"] = df["humidity"].fillna(df["humidity"].median())  # then simple imputation
```$q$) > 0;
UPDATE public.lessons SET content = replace(content, $q$the statement "Jos-03 is the coolest station (mean 18.4 C over 412 readings)" is defensible. "Jos-03 is coolest" with four readings behind it is not.$q$, $q$the statement "Station A is the coolest station (mean 18.4 C over 412 readings)" is defensible. "Station A is coolest" with four readings behind it is not.$q$) WHERE slug = 'ai101-l10' AND strpos(content, $q$the statement "Jos-03 is the coolest station (mean 18.4 C over 412 readings)" is defensible. "Jos-03 is coolest" with four readings behind it is not.$q$) > 0;
