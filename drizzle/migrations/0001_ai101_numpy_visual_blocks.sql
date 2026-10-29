UPDATE public.lessons
SET content = replace(content, $a$Getting the axis right is most of NumPy.$a$, $b$Getting the axis right is most of NumPy.

```visual
array-shapes
```
**What to notice:** the axis you pass to a reduction is the axis that disappears from the result shape.$b$)
WHERE slug = 'ai101-l5' AND position('```visual' in content) = 0
  AND position($a$Getting the axis right is most of NumPy.$a$ in content) > 0;

UPDATE public.lessons
SET content = replace(content, $a$make it be the training set, not production.$a$, $b$make it be the training set, not production.

```visual
slicing-masks
```
**What to notice:** writing through a slice changes the original grid, while a boolean mask hands you a separate copy.$b$)
WHERE slug = 'ai101-l6' AND position('```visual' in content) = 0
  AND position($a$make it be the training set, not production.$a$ in content) > 0;

UPDATE public.lessons
SET content = replace(content, $a$4 and 3 disagree
```$a$, $b$4 and 3 disagree
```

```visual
broadcasting
```
**What to notice:** shapes are compared from the right, and a dimension can only stretch when its size is 1.$b$)
WHERE slug = 'ai101-l7' AND position('```visual' in content) = 0
  AND position($a$4 and 3 disagree
```$a$ in content) > 0;