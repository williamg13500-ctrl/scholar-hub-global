-- Accuracy corrections to two Phase 2 "What to notice" lines only (ai101-l2, ai101-l11). Re-running is a no-op.
UPDATE public.lessons
SET content = replace(content, $a$**What to notice:** A membership check in a list looks at items one by one, while a dict or set jumps straight to the key.$a$, $b$**What to notice:** A membership check in a list compares items one by one, while a dict or set uses hashing to locate the key, typically without scanning the other items.$b$)
WHERE slug = 'ai101-l2'
  AND position($a$**What to notice:** A membership check in a list looks at items one by one, while a dict or set jumps straight to the key.$a$ in content) > 0;

UPDATE public.lessons
SET content = replace(content, $a$**What to notice:** The reason a value is missing decides the defensible fix, and fill values must come from training data only.$a$, $b$**What to notice:** Why a value is missing affects which handling is defensible, and any imputation must be fitted on the training split only, then applied to the test split.$b$)
WHERE slug = 'ai101-l11'
  AND position($a$**What to notice:** The reason a value is missing decides the defensible fix, and fill values must come from training data only.$a$ in content) > 0;
