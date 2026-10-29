-- Phase 2: insert one visual block into each of eight AI-101 lessons. Idempotent; touches only these slugs.
UPDATE public.lessons
SET content = replace(content, $a$

## Practice$a$, $b$

```visual
type-cards
```
**What to notice:** Python decides what an operation does from the type, and floats should be compared with a tolerance.

## Practice$b$)
WHERE slug = 'ai101-l1'
  AND position('```visual' in content) = 0
  AND (length(content) - length(replace(content, $a$

## Practice$a$, ''))) = length($a$

## Practice$a$);

UPDATE public.lessons
SET content = replace(content, $a$

## Worked example$a$, $b$

```visual
container-chooser
```
**What to notice:** A membership check in a list looks at items one by one, while a dict or set jumps straight to the key.

## Worked example$b$)
WHERE slug = 'ai101-l2'
  AND position('```visual' in content) = 0
  AND (length(content) - length(replace(content, $a$

## Worked example$a$, ''))) = length($a$

## Worked example$a$);

UPDATE public.lessons
SET content = replace(content, $a$

## Scope$a$, $b$

```visual
function-box
```
**What to notice:** A default list is created once and shared, so use None and build a fresh list inside.

## Scope$b$)
WHERE slug = 'ai101-l3'
  AND position('```visual' in content) = 0
  AND (length(content) - length(replace(content, $a$

## Scope$a$, ''))) = length($a$

## Scope$a$);

UPDATE public.lessons
SET content = replace(content, $a$

## Handle what you can predict$a$, $b$

```visual
traceback-reader
```
**What to notice:** The last line names the problem; the lines above show how you reached it.

## Handle what you can predict$b$)
WHERE slug = 'ai101-l4'
  AND position('```visual' in content) = 0
  AND (length(content) - length(replace(content, $a$

## Handle what you can predict$a$, ''))) = length($a$

## Handle what you can predict$a$);

UPDATE public.lessons
SET content = replace(content, $a$

## Worked example$a$, $b$

```visual
dataframe-anatomy
```
**What to notice:** .loc follows labels and .iloc follows positions, so they can pick different rows.

## Worked example$b$)
WHERE slug = 'ai101-l9'
  AND position('```visual' in content) = 0
  AND (length(content) - length(replace(content, $a$

## Worked example$a$, ''))) = length($a$

## Worked example$a$);

UPDATE public.lessons
SET content = replace(content, $a$

## Multiple aggregations$a$, $b$

```visual
split-apply-combine
```
**What to notice:** A group with very few rows can still produce a mean, which is why the count must travel with it.

## Multiple aggregations$b$)
WHERE slug = 'ai101-l10'
  AND position('```visual' in content) = 0
  AND (length(content) - length(replace(content, $a$

## Multiple aggregations$a$, ''))) = length($a$

## Multiple aggregations$a$);

UPDATE public.lessons
SET content = replace(content, $a$

## Worked example$a$, $b$

```visual
missingness-patterns
```
**What to notice:** The reason a value is missing decides the defensible fix, and fill values must come from training data only.

## Worked example$b$)
WHERE slug = 'ai101-l11'
  AND position('```visual' in content) = 0
  AND (length(content) - length(replace(content, $a$

## Worked example$a$, ''))) = length($a$

## Worked example$a$);

UPDATE public.lessons
SET content = replace(content, $a$

## Worked example$a$, $b$

```visual
chart-chooser
```
**What to notice:** The question picks the chart, and a truncated bar axis makes small differences look large.

## Worked example$b$)
WHERE slug = 'ai101-l12'
  AND position('```visual' in content) = 0
  AND (length(content) - length(replace(content, $a$

## Worked example$a$, ''))) = length($a$

## Worked example$a$);
