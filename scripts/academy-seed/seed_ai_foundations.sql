BEGIN;
INSERT INTO public.departments (name, description) SELECT 'Computer Science', 'Programming, computing systems and data.' WHERE NOT EXISTS (SELECT 1 FROM public.departments WHERE name = 'Computer Science');
INSERT INTO public.departments (name, description) SELECT 'Mathematics', 'Algebra, statistics and quantitative reasoning.' WHERE NOT EXISTS (SELECT 1 FROM public.departments WHERE name = 'Mathematics');

INSERT INTO public.courses (department_id, title, slug, catalog_code, description, subject, category, level, skills, icon,
  published, status, instructor, instructor_name, content_source, license, source_url, duration, estimated_minutes,
  objectives, order_index, is_live)
SELECT d.id, 'Python for Artificial Intelligence', 'python-for-ai', 'AI-101', 'The Python skills AI work actually depends on: data structures, functions, testing, NumPy arrays and tabular analysis with pandas. Every lesson has a worked example, a practice task and a knowledge check.', 'Artificial Intelligence', 'Artificial Intelligence',
  'Foundation', ARRAY['Python','NumPy','pandas','Data cleaning','Testing']::text[], 'Code', true, 'published', 'Scholars University Faculty',
  'Scholars University Faculty', 'Scholars University Original',
  'Scholars University original courseware - all rights reserved', NULL,
  '6 weeks', 2700, ARRAY['Write clear, tested Python functions and modules','Manipulate numerical data with NumPy arrays and broadcasting','Load, clean and summarise tabular datasets with pandas','Produce readable charts to communicate a finding']::text[], 10, true
FROM public.departments d WHERE d.name = 'Computer Science';

INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, 'Module 1 — Python essentials', 'Syntax, control flow and the data structures used constantly in AI code.', 1 FROM public.courses WHERE slug = 'python-for-ai';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 1 — Values, types and expressions', 'ai101-l1', 'How Python represents data and evaluates expressions.', 'Predict the type and value of any simple Python expression.', '## The simple idea
Every piece of data in Python is an **object** with a **type**. The type decides what the value can do. `3` is an `int` and can be multiplied; `"3"` is a `str` and can be repeated; `3.0` is a `float` and carries rounding error. Most beginner bugs in data work are type bugs.

## See it
```python
temperature = 21.5        # float
readings    = 4           # int
station     = "Station A" # str
active      = True        # bool

average = temperature / readings      # 5.375  -> float
label   = station + " mean"           # str concatenation
print(type(average), type(label))
```

## Why it matters in AI
Datasets arrive as text. A column of numbers read from a CSV is a column of strings until you convert it. Training a model on `"21.5"` instead of `21.5` either crashes or silently produces nonsense.

## Worked example
A sensor file gives you `value = "21.5"` and `count = "4"`. You need the mean:

```python
value = "21.5"
count = "4"
mean = float(value) / int(count)   # 5.375
```
Converting first is the whole job. `"21.5" / "4"` raises `TypeError: unsupported operand type(s)`.

## Precision you must know about
```python
0.1 + 0.2 == 0.3      # False
round(0.1 + 0.2, 10) == 0.3   # True
```
Floats are binary approximations. Never compare them with `==`; compare with a tolerance.

## Practice
1. Predict, then check, the type of `7 // 2`, `7 / 2`, `7 % 2` and `2 ** 10`.
2. Convert `"0042"` to an integer and back to a string padded to six digits.
3. Write an expression that tests whether `0.1 + 0.2` and `0.3` agree to within `1e-9`.

## Mastery check
You can name the type of a value, convert between types deliberately, and explain why float equality is unsafe.',
  35, 101, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'python-for-ai';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — values and types', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai101-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What is the type of the expression 7 / 2 in Python 3?', 'single', jsonb_build_array('int','float','str','bool'), 1, '{}'::integer[], '{}'::text[], 'A single slash is true division and always produces a float, even when the result is whole.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why should you avoid comparing floats with ==?', 'single', jsonb_build_array('Floats cannot be compared at all','Binary floats are approximations, so tiny representation errors make exact equality unreliable','== is slower on floats','Python forbids it'), 1, '{}'::integer[], '{}'::text[], 'Use a tolerance, for example abs(a - b) < 1e-9.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'A CSV gives you the string ''12''. What does ''12'' * 3 produce?', 'single', jsonb_build_array('36','''121212''','TypeError','''36'''), 1, '{}'::integer[], '{}'::text[], 'Multiplying a string by an integer repeats it. Convert with int() first if you meant arithmetic.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l1';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 2 — Lists, dictionaries and comprehensions', 'ai101-l2', 'The two containers that hold almost all data in Python, and the compact way to transform them.', 'Choose the right container for a task and rewrite a loop as a comprehension.', '## The simple idea
A **list** is an ordered sequence you reach by position. A **dictionary** maps a key to a value and you reach it by name. Picking the wrong one makes code slow and hard to read.

```python
scores = [88, 74, 91]                 # list: order matters
student = {"name": "Ada", "score": 91} # dict: labels matter
```

## Cost matters
Checking membership in a list compares items one by one and stops at the first match, so a value near the end — or one that is absent — means checking the whole list; in a dictionary (or set) a hash lookup is typically near-instant whatever the size.

```python
ids = list(range(1_000_000))
999_999 in ids          # scans a million items
ids_set = set(ids)
999_999 in ids_set      # one hash lookup
```
In data cleaning you check membership constantly — always build a set first.

## Comprehensions
A comprehension expresses "make a new collection from an old one" in one line.

```python
celsius = [12.0, 18.5, 25.0]
fahrenheit = [c * 9 / 5 + 32 for c in celsius]
warm = [c for c in celsius if c > 15]
by_label = {f"reading_{i}": c for i, c in enumerate(celsius)}
```

## Worked example
Given raw rows, keep valid readings and index them by station:

```python
# Synthetic teaching example: made-up readings, not real observations.
rows = [("Station A", "21.5"), ("Station B", ""), ("Station C", "19.0")]
clean = {station: float(value) for station, value in rows if value}
# {''Station A'': 21.5, ''Station C'': 19.0}
```
One line does filtering, conversion and indexing — this pattern appears in nearly every dataset you will touch.

## Practice
1. Build a list of the squares of 1–20 that are divisible by 3.
2. Given `names = ["ada", "alan", "grace"]`, build a dict mapping each name to its length.
3. Rewrite this loop as a comprehension:
```python
out = []
for r in rows:
    if r[1]:
        out.append(r[0].upper())
```

## Mastery check
You can justify list vs dict vs set for a given access pattern, and write a comprehension that filters and transforms in one pass.',
  40, 102, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'python-for-ai';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — containers', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai101-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which structure gives the fastest membership test for a million IDs?', 'single', jsonb_build_array('list','tuple','set','string'), 2, '{}'::integer[], '{}'::text[], 'Sets and dict keys are hashed, so membership is roughly constant time.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What does [c for c in data if c > 0] produce?', 'single', jsonb_build_array('The original list modified in place','A new list containing only positive values','A dictionary','A generator that cannot be reused'), 1, '{}'::integer[], '{}'::text[], 'A list comprehension builds and returns a new list; the original is untouched.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'When is a dictionary the better choice over a list?', 'single', jsonb_build_array('When order of insertion is irrelevant and you look values up by a label','When you need to sort numbers','When memory is scarce','When values repeat'), 0, '{}'::integer[], '{}'::text[], 'Dictionaries are for keyed lookup; lists are for positional sequences.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l2';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 3 — Functions, arguments and scope', 'ai101-l3', 'Packaging logic so it can be tested, reused and reasoned about.', 'Write a function with clear inputs, a single responsibility and no hidden state.', '## The simple idea
A function turns a block of code into a named tool with declared inputs and one clear output. In AI work, the difference between a notebook you can trust and one you cannot is almost always whether the transformations live in functions.

```python
def mean(values: list[float]) -> float:
    """Return the arithmetic mean of a non-empty list."""
    if not values:
        raise ValueError("mean() needs at least one value")
    return sum(values) / len(values)
```

## Arguments
```python
def normalise(values, low=0.0, high=1.0):
    smallest, largest = min(values), max(values)
    span = largest - smallest or 1.0
    return [low + (v - smallest) / span * (high - low) for v in values]

normalise([2, 4, 6])              # positional
normalise([2, 4, 6], high=100)    # keyword — readable at the call site
```

## The mutable default trap
```python
def add_reading(value, store=[]):   # WRONG: the list is created once
    store.append(value)
    return store
```
Every call shares the same list. Use `store=None` and create it inside.

## Scope
Names assigned inside a function are local. Reading a global is allowed; rewriting one from inside a function is a design smell — pass it in and return the result instead.

## Worked example — a pure cleaning step
```python
def clean_temperatures(raw: list[str]) -> list[float]:
    values = [float(v) for v in raw if v.strip()]
    return [v for v in values if -90 <= v <= 60]   # physically plausible only

clean_temperatures(["21.5", "", "999", "-3"])   # [21.5, -3.0]
```
It takes input, returns output, touches nothing else — so it is trivially testable.

## Practice
1. Write `standardise(values)` returning values with mean 0 and standard deviation 1; raise a clear error on an empty input.
2. Fix a function that uses a mutable default argument.
3. Add a docstring and type hints to a function you wrote in Lesson 2.

## Mastery check
Your function has one job, declares its inputs, raises informative errors, and can be tested without setting anything up.',
  40, 103, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'python-for-ai';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — functions', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai101-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why is def f(x, store=[]) dangerous?', 'single', jsonb_build_array('Lists cannot be default arguments','The default list is created once and shared across all calls','It is slower','Python raises a SyntaxError'), 1, '{}'::integer[], '{}'::text[], 'Use None as the default and create the list inside the function body.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What makes a function easy to test?', 'single', jsonb_build_array('It prints its results','It reads global configuration','It takes inputs, returns a value and has no hidden side effects','It is short'), 2, '{}'::integer[], '{}'::text[], 'Pure functions can be checked with a single assertion.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What should a function do when given invalid input it cannot process?', 'single', jsonb_build_array('Return None silently','Print a warning and continue','Raise an informative exception','Return an empty string'), 2, '{}'::integer[], '{}'::text[], 'Silent failure corrupts downstream data; raise early with a clear message.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l3';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 4 — Errors, debugging and testing basics', 'ai101-l4', 'Reading tracebacks and proving your code does what you claim.', 'Diagnose an exception from its traceback and write a test that would have caught it.', '## The simple idea
An error message is not a scolding, it is a map. Python''s traceback names the file, the line and the exception type, with the failing call at the bottom.

```
Traceback (most recent call last):
  File "clean.py", line 12, in <module>
    mean(values)
  File "clean.py", line 6, in mean
    return sum(values) / len(values)
ZeroDivisionError: division by zero
```
Read bottom-up: the exception type, then the line that raised it, then how you got there.

## The exceptions you will meet in data work
- `TypeError` — you mixed types, usually strings and numbers from a CSV.
- `ValueError` — the type was right but the value was not, e.g. `float("n/a")`.
- `KeyError` / `IndexError` — a column or position that does not exist.
- `ZeroDivisionError` — an empty group you assumed was non-empty.

## Handle what you can predict
```python
def to_float(text, default=None):
    try:
        return float(text)
    except ValueError:
        return default
```
Never write a bare `except:` — it hides bugs, including your typos.

## Testing
```python
def test_clean_temperatures():
    assert clean_temperatures(["21.5", "", "999"]) == [21.5]
    assert clean_temperatures([]) == []
```
Run with `pytest`. Two assertions here would have caught both the blank-field bug and the implausible-value bug before they reached a model.

## Worked example
A model pipeline failed with `ValueError: could not convert string to float: ''N/A''`. The fix is not a wider `try`; it is a documented decision: `N/A` means missing, so map it to `None` and record how many rows were affected.

## Practice
1. Deliberately trigger each of the four exception types above and read the tracebacks.
2. Write `to_float` and three tests: a good value, a blank, and `"N/A"`.
3. Add a test that fails, then fix the code until it passes.

## Mastery check
You can read a traceback aloud, choose between handling and raising, and express a bug as a failing test first.',
  35, 104, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'python-for-ai';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — errors and tests', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai101-l4';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Where in a traceback is the line that actually raised the exception?', 'single', jsonb_build_array('The first line','The last frame, just above the exception message','In the middle','It is not shown'), 1, '{}'::integer[], '{}'::text[], 'Tracebacks read top-down as call history; the deepest frame is last.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l4';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'float(''N/A'') raises which exception?', 'single', jsonb_build_array('TypeError','ValueError','KeyError','AttributeError'), 1, '{}'::integer[], '{}'::text[], 'The type (str) is acceptable to float(); the value is not.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l4';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why is a bare except: discouraged?', 'single', jsonb_build_array('It is slow','It catches every error including typos and interrupts, hiding real bugs','It only works in functions','It is deprecated syntax'), 1, '{}'::integer[], '{}'::text[], 'Catch the specific exception you can actually handle.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l4';

INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, 'Module 2 — Numerical Python', 'Vectorised computation, the foundation under every ML library.', 2 FROM public.courses WHERE slug = 'python-for-ai';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 5 — Arrays, shapes and dtypes', 'ai101-l5', 'Why NumPy arrays replace lists for numerical work.', 'Create arrays deliberately and describe any array by shape and dtype.', '## The simple idea
A Python list can hold anything, so every operation checks types element by element. A **NumPy array** holds one type in one contiguous block of memory, so the same operation runs as a single compiled loop — commonly 10–100× faster.

```python
import numpy as np

a = np.array([1, 2, 3])                 # shape (3,)   dtype int64
b = np.zeros((2, 3))                    # shape (2, 3) dtype float64
c = np.arange(0, 1, 0.25)               # [0. 0.25 0.5 0.75]
d = np.linspace(0, 1, 5)                # 5 points inclusive of both ends
print(a.shape, a.dtype, b.ndim, b.size)
```

## Shape is the contract
Every ML error you will meet mentions shapes. Read `(rows, columns)` for 2-D, `(samples, height, width, channels)` for images. A "batch of 32 grayscale 28×28 images" is `(32, 28, 28)`.

## dtype is a decision
```python
np.array([1, 2, 3]).dtype          # int64
np.array([1, 2, 3], dtype=np.float32).dtype  # float32 — half the memory
np.int8(127) + np.int8(1)          # overflow: -128
```
Deep learning uses `float32` by default: enough precision, half the memory of `float64`.

## Worked example
Turn a nested list of readings into an array and check it before use:

```python
raw = [[21.5, 19.0, 23.2], [20.1, 18.4, 22.9]]
temps = np.array(raw, dtype=np.float32)
assert temps.shape == (2, 3), temps.shape
print(temps.mean(), temps.mean(axis=0), temps.mean(axis=1))
```
`axis=0` collapses rows (a mean per column); `axis=1` collapses columns (a mean per row). Getting the axis right is most of NumPy.

## Practice
1. Build a 4×5 array of zeros, then set the third column to 1.
2. Predict the shape of `np.arange(24).reshape(2, 3, 4)` and of its `.sum(axis=2)`.
3. Convert a `float64` array to `float32` and compare `nbytes`.

## Mastery check
Given any array you can state its shape, dtype and memory footprint, and predict the shape after a reduction.',
  35, 201, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 2
WHERE c.slug = 'python-for-ai';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — arrays', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai101-l5';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What is the shape of np.arange(24).reshape(2, 3, 4)?', 'single', jsonb_build_array('(24,)','(2, 3, 4)','(4, 3, 2)','(6, 4)'), 1, '{}'::integer[], '{}'::text[], 'reshape rearranges the same 24 elements into the requested shape.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l5';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'temps has shape (2, 3). What is temps.mean(axis=0).shape?', 'single', jsonb_build_array('(2,)','(3,)','(2, 3)','scalar'), 1, '{}'::integer[], '{}'::text[], 'axis=0 collapses the rows, leaving one mean per column.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l5';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why do deep learning frameworks default to float32?', 'single', jsonb_build_array('It is more accurate than float64','It halves memory and is precise enough for gradient updates','It is the only type GPUs support','It avoids overflow'), 1, '{}'::integer[], '{}'::text[], 'float32 is the standard trade-off between precision and memory bandwidth.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l5';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 6 — Indexing, slicing and boolean masks', 'ai101-l6', 'Selecting exactly the data you want without loops.', 'Extract and modify subsets of an array using slices and boolean masks.', '## The simple idea
Indexing answers "which elements?" Slicing takes ranges; boolean masks take everything that satisfies a condition.

```python
import numpy as np
x = np.arange(10)          # [0 1 2 3 4 5 6 7 8 9]
x[2]        # 2
x[2:6]      # [2 3 4 5]      stop is exclusive
x[::2]      # [0 2 4 6 8]    every second element
x[-1]       # 9
```

## Two dimensions
```python
m = np.arange(12).reshape(3, 4)
m[1, 2]      # single element, row 1 column 2
m[:, 1]      # whole column 1  -> shape (3,)
m[0:2, 1:3]  # a sub-block     -> shape (2, 2)
```

## Boolean masks — the workhorse
```python
temps = np.array([21.5, -999.0, 19.0, 45.0])
valid = (temps > -90) & (temps < 60)     # array([ True, False,  True,  True])
temps[valid]                             # [21.5 19.  45. ]
temps[~valid] = np.nan                   # mark sentinels as missing
```
Use `&`, `|`, `~` — not `and`, `or`, `not` — and bracket each condition.

## Views versus copies
A slice is a **view**: writing to it changes the original. A mask returns a **copy**.
```python
row = m[0]      # view
row[0] = 99     # m is now modified too
safe = m[0].copy()
```
This surprises everyone once; make it be the training set, not production.

## Worked example
Replace sentinel values and report how much data you lost:
```python
sentinel = -999.0
missing = temps == sentinel
print(f"dropping {missing.sum()} of {temps.size} readings ({missing.mean():.1%})")
temps = np.where(missing, np.nan, temps)
```
Reporting the proportion is not decoration — a model trained after silently dropping 40% of rows is not measuring what you think.

## Practice
1. From `np.arange(100)`, select values divisible by 7 and greater than 50.
2. Set every negative value of a random array to 0 without a loop.
3. Show, with an example, that a slice is a view and a mask is a copy.

## Mastery check
You can express any selection rule as a mask, and you know when you are editing a view of the original data.',
  35, 202, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 2
WHERE c.slug = 'python-for-ai';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — selection', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai101-l6';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which operator combines two NumPy boolean masks elementwise?', 'single', jsonb_build_array('and','&','+','&&'), 1, '{}'::integer[], '{}'::text[], 'Python''s ''and'' evaluates truthiness of whole arrays and raises; use & with parentheses.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l6';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'm[0:2, 1:3] on a (3, 4) array returns what shape?', 'single', jsonb_build_array('(2, 2)','(2, 3)','(3, 2)','(2, 4)'), 0, '{}'::integer[], '{}'::text[], 'Two rows and two columns; stop indices are exclusive.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l6';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Modifying a slice of an array…', 'single', jsonb_build_array('never affects the original','affects the original, because a basic slice is a view','raises an error','creates a copy automatically'), 1, '{}'::integer[], '{}'::text[], 'Use .copy() when you need independence.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l6';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 7 — Broadcasting and vectorised maths', 'ai101-l7', 'How NumPy stretches shapes so whole datasets are transformed at once.', 'Predict whether two shapes broadcast, and use broadcasting to standardise a dataset.', '## The simple idea
Broadcasting lets arrays of different shapes work together by virtually stretching size-1 dimensions. Compare shapes from the right; each pair must be equal or one of them must be 1.

```
(3, 4)  and  (4,)     ->  (3, 4)      one row applied to every row
(3, 4)  and  (3, 1)   ->  (3, 4)      one column applied to every column
(3, 4)  and  (3,)     ->  ERROR       4 and 3 disagree
```

## See it
```python
import numpy as np
data = np.array([[10., 20., 30.],
                 [40., 50., 60.]])
column_means = data.mean(axis=0)       # shape (3,)
centred = data - column_means          # (2,3) - (3,) -> (2,3)
```
No loop, no temporary lists — one C-level pass over memory.

## Standardising a dataset (the real use)
```python
mu = data.mean(axis=0)
sigma = data.std(axis=0)
sigma[sigma == 0] = 1.0                # never divide by zero
z = (data - mu) / sigma
```
This is exactly what `StandardScaler` does. Models that use distances or gradients need features on comparable scales, or one large-valued column dominates the fit.

## Fixing a shape mismatch
```python
row_means = data.mean(axis=1)          # (2,)  — will NOT broadcast against (2, 3)
centred_rows = data - row_means[:, None]   # (2,1) broadcasts correctly
```
`[:, None]` adds an axis. Remembering this one trick removes most shape errors.

## Worked example
Convert a batch of images from 0–255 integers to standardised floats:
```python
images = np.random.randint(0, 256, size=(32, 28, 28)).astype(np.float32)
images /= 255.0
mean, std = images.mean(), images.std()
images = (images - mean) / std         # scalars broadcast to everything
```

## Practice
1. State whether these broadcast: `(5, 1)` with `(1, 6)`; `(5, 3)` with `(3, 5)`; `(2, 3, 4)` with `(4,)`.
2. Standardise the columns of a random `(100, 5)` array and confirm each column has mean ≈ 0 and std ≈ 1.
3. Subtract each row''s mean from a `(4, 6)` array using `[:, None]`.

## Mastery check
Given two shapes you can say immediately whether they broadcast and what the result shape is.',
  40, 203, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 2
WHERE c.slug = 'python-for-ai';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — broadcasting', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai101-l7';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Do shapes (5, 1) and (1, 6) broadcast, and to what?', 'single', jsonb_build_array('No','Yes, to (5, 6)','Yes, to (1, 1)','Yes, to (6, 5)'), 1, '{}'::integer[], '{}'::text[], 'Each size-1 dimension is stretched to match the other operand.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l7';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'data has shape (2, 3). Which expression subtracts each ROW''s mean?', 'single', jsonb_build_array('data - data.mean(axis=1)','data - data.mean(axis=0)','data - data.mean(axis=1)[:, None]','data - data.mean()'), 2, '{}'::integer[], '{}'::text[], 'Reshape the (2,) row means to (2, 1) so they broadcast across columns.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l7';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why standardise features before fitting many models?', 'single', jsonb_build_array('It makes data smaller','So features on large scales do not dominate distance and gradient calculations','It removes outliers','It is required by NumPy'), 1, '{}'::integer[], '{}'::text[], 'Scale-sensitive algorithms otherwise weight big-valued columns arbitrarily.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l7';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 8 — From loops to vectorised code', 'ai101-l8', 'Rewriting slow Python loops as array expressions, and measuring the gain.', 'Convert a loop-based computation into vectorised NumPy and verify both agree.', '## The simple idea
Any loop that applies the same arithmetic to every element can usually be written as one array expression. The result is shorter, faster, and easier to check.

## Before and after
```python
# loop version
out = []
for x in values:
    out.append(x * 2 + 1)

# vectorised
out = values * 2 + 1
```

## Measure, do not guess
```python
import numpy as np, time
values = np.random.rand(1_000_000)

t = time.perf_counter()
loop = np.array([v * 2 + 1 for v in values])
loop_time = time.perf_counter() - t

t = time.perf_counter()
vec = values * 2 + 1
vec_time = time.perf_counter() - t

assert np.allclose(loop, vec)
print(f"loop {loop_time:.3f}s  vectorised {vec_time:.3f}s  speedup {loop_time/vec_time:.0f}x")
```
Note `np.allclose`, not `==`: floating point again.

## The vectorised toolkit
- `np.where(cond, a, b)` — elementwise if/else.
- `np.clip(x, lo, hi)` — bound values.
- `np.sum / mean / std / argmax` with `axis=` — reductions.
- `np.dot` or `@` — matrix multiplication, the core of a neural network layer.

```python
predictions = np.where(scores > 0.5, 1, 0)
safe = np.clip(raw, 0, 100)
accuracy = (predictions == labels).mean()
```

## Worked example — a metric without loops
```python
def rmse(y_true, y_pred):
    y_true = np.asarray(y_true, dtype=float)
    y_pred = np.asarray(y_pred, dtype=float)
    if y_true.shape != y_pred.shape:
        raise ValueError(f"shape mismatch: {y_true.shape} vs {y_pred.shape}")
    return float(np.sqrt(np.mean((y_true - y_pred) ** 2)))

rmse([1, 2], [1, 2])   # 0.0 -- identical readings give zero error
```
No loop. The shape check matters: shapes (2,) and (2, 1) broadcast to a (2, 2) grid of every pairwise difference, so without it identical readings would silently give about 0.707 instead of 0.

## Practice
1. Vectorise a loop that counts values above a threshold.
2. Implement mean absolute error in one expression and test it against a hand-computed example.
3. Time a loop and its vectorised twin on a million elements; report the speedup.

## Mastery check
You reach for an array expression first, and you verify equivalence with `np.allclose` before trusting the faster version.',
  35, 204, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 2
WHERE c.slug = 'python-for-ai';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — vectorisation', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai101-l8';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which function gives an elementwise if/else over an array?', 'single', jsonb_build_array('np.select_if','np.where','np.ifelse','np.mask'), 1, '{}'::integer[], '{}'::text[], 'np.where(condition, value_if_true, value_if_false).', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l8';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'How should you compare two float arrays for agreement?', 'single', jsonb_build_array('a == b','np.array_equal(a, b)','np.allclose(a, b)','a is b'), 2, '{}'::integer[], '{}'::text[], 'allclose applies a tolerance, which exact equality does not.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l8';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, '(predictions == labels).mean() computes what?', 'single', jsonb_build_array('Total errors','Accuracy as a proportion','The mean prediction','Nothing useful'), 1, '{}'::integer[], '{}'::text[], 'The mean of a boolean array is the fraction of True values.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l8';

INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, 'Module 3 — Data analysis with pandas', 'Reading, reshaping and summarising real datasets responsibly.', 3 FROM public.courses WHERE slug = 'python-for-ai';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 9 — Series and DataFrames', 'ai101-l9', 'The labelled table that every data workflow revolves around.', 'Load a dataset and describe its structure, types and size confidently.', '## The simple idea
A **Series** is a labelled 1-D array (a column). A **DataFrame** is a dictionary of Series sharing one index (a table). pandas adds labels and missing-value handling to NumPy''s speed.

```python
import pandas as pd
df = pd.read_csv("readings.csv")
df.head()          # first five rows
df.shape           # (rows, columns)
df.dtypes          # per-column types — check this every single time
df.info()          # types plus non-null counts
df.describe()      # numeric summary
```

## First contact checklist
Run these four before any analysis:
1. `df.shape` — is the row count what the source claimed?
2. `df.dtypes` — did a numeric column arrive as `object` (i.e. text)?
3. `df.isna().mean()` — what proportion of each column is missing?
4. `df.duplicated().sum()` — are rows repeated?

Skipping this is how published analyses get retracted.

## Selecting
```python
df["temperature"]            # a Series
df[["station", "temperature"]]  # a DataFrame
df.loc[3, "temperature"]     # by label
df.iloc[3, 1]                # by position
df.loc[df["temperature"] > 30, ["station", "temperature"]]
```
`loc` is label-based, `iloc` is position-based. Mixing them up is the most common pandas bug.

## Worked example
```python
df = pd.read_csv("readings.csv")
print(df.shape, df.isna().mean().round(3).to_dict(), sep="\n")
df["temperature"] = pd.to_numeric(df["temperature"], errors="coerce")
hot = df.loc[df["temperature"] > 30]
print(f"{len(hot)} of {len(df)} readings above 30C")
```
`errors="coerce"` turns unparseable text into `NaN` instead of crashing — a deliberate, documented decision.

## Practice
1. Load any CSV and run the four-point checklist; write one sentence per finding.
2. Select two columns for the rows where a numeric column exceeds its median.
3. Show the difference between `df.loc[0]` and `df.iloc[0]` on a DataFrame with a non-default index.

## Mastery check
You never analyse a dataset you have not first described, and you can say what proportion of every column is missing.',
  35, 301, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 3
WHERE c.slug = 'python-for-ai';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — DataFrames', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai101-l9';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What does df.dtypes most often reveal in messy data?', 'single', jsonb_build_array('Row count','Numeric columns that were read as text (object)','Missing values','Duplicate rows'), 1, '{}'::integer[], '{}'::text[], 'A numeric column with any stray text becomes object and breaks arithmetic.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l9';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What is the difference between .loc and .iloc?', 'single', jsonb_build_array('None','.loc selects by label, .iloc by integer position','.loc is faster','.iloc works only on Series'), 1, '{}'::integer[], '{}'::text[], 'Mixing them up is the classic pandas bug.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l9';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'pd.to_numeric(col, errors=''coerce'') does what to unparseable values?', 'single', jsonb_build_array('Raises an error','Drops the rows','Converts them to NaN','Leaves them as text'), 2, '{}'::integer[], '{}'::text[], 'Coercion makes missingness explicit so you can count and report it.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l9';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 10 — Filtering, grouping and aggregation', 'ai101-l10', 'Answering questions about subsets of your data.', 'Produce a defensible grouped summary and read it critically.', '## The simple idea
Most analysis is: filter to the rows that matter, group by a category, aggregate to one number per group.

```python
import pandas as pd
summary = (df[df["quality"] == "ok"]
             .groupby("station")["temperature"]
             .agg(["count", "mean", "std"])
             .sort_values("mean", ascending=False))
```
Read it aloud: keep good readings, split by station, report how many, the average and the spread.

## Always keep the count
A mean over three readings and a mean over three thousand are not comparable. Reporting `mean` without `count` is the most common way honest people mislead themselves.

## Multiple aggregations
```python
df.groupby(["station", "month"]).agg(
    readings=("temperature", "count"),
    mean_temp=("temperature", "mean"),
    max_temp=("temperature", "max"),
).reset_index()
```

## Transform vs aggregate
`agg` collapses groups to one row each. `transform` returns a value per original row — used to centre within a group:
```python
df["temp_vs_station_mean"] = df["temperature"] - df.groupby("station")["temperature"].transform("mean")
```

## Worked example — a finding you can defend
```python
by_station = df.groupby("station")["temperature"].agg(["count", "mean"])
reliable = by_station[by_station["count"] >= 30]
print(reliable.sort_values("mean").head())
```
Using a hypothetical station ID and synthetic figures (illustrative only, not real observations): the statement "Station A is the coolest station (mean 18.4 C over 412 readings)" is defensible. "Station A is coolest" with four readings behind it is not.

## Practice
1. Group a dataset by a category and report count, mean and std for a numeric column.
2. Exclude groups with fewer than 30 rows and explain, in writing, why.
3. Use `transform` to add a column of deviations from each group''s mean.

## Mastery check
Every grouped number you publish carries its sample size, and you can state the filter that produced it.',
  40, 302, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 3
WHERE c.slug = 'python-for-ai';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — grouping', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai101-l10';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why report count alongside a group mean?', 'single', jsonb_build_array('It looks thorough','A mean over very few rows is unstable and not comparable to one over many','pandas requires it','To sort the table'), 1, '{}'::integer[], '{}'::text[], 'Sample size is what makes a grouped comparison defensible.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l10';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which returns one value per original row rather than per group?', 'single', jsonb_build_array('agg','transform','filter','describe'), 1, '{}'::integer[], '{}'::text[], 'transform broadcasts the group result back to every row of the group.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l10';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'df.groupby(''city'')[''sales''].mean() returns what?', 'single', jsonb_build_array('A DataFrame of all columns','A Series of mean sales indexed by city','A single number','The original rows'), 1, '{}'::integer[], '{}'::text[], 'Selecting one column before aggregating yields a Series.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l10';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 11 — Missing values and data quality', 'ai101-l11', 'Deciding, and documenting, what to do about the gaps.', 'Quantify missingness and justify a handling strategy for each column.', '## The simple idea
Missing data is information. Whether a value is absent at random or absent *because of what it would have been* changes what you are allowed to conclude.

```python
df.isna().sum()            # count per column
df.isna().mean()           # proportion per column
df[df["income"].isna()].describe()   # who is missing?
```

## Three patterns
- **Missing completely at random** — a sensor dropped packets. Dropping rows is defensible.
- **Missing at random given other columns** — older respondents skip a question. Imputation conditioned on age is reasonable.
- **Missing not at random** — high earners hide income. No imputation fixes this; you must say so in the write-up.

## The tools
```python
df = df.dropna(subset=["temperature"])              # drop rows lacking the target
df["humidity_was_missing"] = df["humidity"].isna().astype(int)   # keep the signal first
train = df.sample(frac=0.8, random_state=0)          # split before computing any statistic
test = df.drop(train.index)
train_median = train["humidity"].median()            # learned from training rows only
train["humidity"] = train["humidity"].fillna(train_median)
test["humidity"] = test["humidity"].fillna(train_median)  # same training value applied to test
```
Synthetic teaching example (not real observations): training humidity `[10, 13, NaN, 20]` has median 13.0, so training becomes `[10, 13, 13, 20]` and test `[NaN, 40]` becomes `[13, 40]`. A median over all rows would be 16.5 — that difference is the leak.
Adding a "was missing" indicator before imputing preserves information the model can use.

## Never impute before splitting
If you compute a median over the whole dataset and then split into train and test, the test set has leaked into training. Compute imputation statistics on the training split only.

## Worked example
```python
report = pd.DataFrame({
    "missing": df.isna().sum(),
    "pct": (df.isna().mean() * 100).round(1),
})
print(report[report["missing"] > 0])
```
Publishing this table alongside results is the difference between analysis and assertion.

## Practice
1. Produce a missingness report for a real dataset.
2. For each affected column, write one sentence classifying the pattern and your chosen action.
3. Show numerically how imputing before a train/test split leaks information.

## Mastery check
For every column you can state how much is missing, why, what you did about it, and what that costs the conclusion.',
  40, 303, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 3
WHERE c.slug = 'python-for-ai';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — missing data', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai101-l11';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why add a ''was missing'' indicator column before imputing?', 'single', jsonb_build_array('To increase row count','Because missingness itself can carry predictive signal','pandas requires it','To speed up training'), 1, '{}'::integer[], '{}'::text[], 'The fact that a value was absent is often informative.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l11';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Computing an imputation median on the full dataset before splitting causes…', 'single', jsonb_build_array('Nothing','Data leakage from test into training','A TypeError','Better accuracy'), 1, '{}'::integer[], '{}'::text[], 'Fit imputation on the training split only, then apply it to the test split.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l11';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'High earners systematically refusing to report income is which pattern?', 'single', jsonb_build_array('Missing completely at random','Missing at random','Missing not at random','Duplicated data'), 2, '{}'::integer[], '{}'::text[], 'The probability of missingness depends on the unobserved value itself; state the limitation.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l11';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 12 — Charts that communicate a result', 'ai101-l12', 'Making a figure that answers one question honestly.', 'Produce a labelled chart that supports a specific claim.', '## The simple idea
A chart is an argument. Before drawing, write the sentence the chart must support. If you cannot write the sentence, you do not yet know what to plot.

## Choosing the form
- Distribution of one variable → histogram.
- Relationship between two numbers → scatter.
- Comparison across categories → bar chart, sorted by value.
- Change over time → line chart.

## Minimum standards
```python
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(7, 4))
ax.scatter(df["humidity"], df["temperature"], s=12, alpha=0.6)
ax.set_xlabel("Relative humidity (%)")
ax.set_ylabel("Temperature (C)")
# Illustrative only: this finding and n = 1,204 are synthetic placeholders, not real observations.
ax.set_title("Temperature falls as humidity rises (n = 1,204 readings)")
fig.tight_layout()
fig.savefig("temp_vs_humidity.png", dpi=150)
```
Axis labels with units, a title stating the finding, the sample size, and a saved file at readable resolution.

## Honesty rules
- Start bar-chart axes at zero; truncating exaggerates differences.
- Do not connect points that are not a sequence.
- Show the spread, not only the mean — a boxplot or error bars.
- Say `n` on the figure.

## Worked example
```python
by_station = (df.groupby("station")["temperature"]
                .agg(["count", "mean"])
                .query("count >= 30")
                .sort_values("mean"))

fig, ax = plt.subplots(figsize=(7, 4))
ax.barh(by_station.index, by_station["mean"])
ax.set_xlabel("Mean temperature (C)")
ax.set_title("Mean temperature by station (stations with 30+ readings)")
```
The title names the filter, so no reader can be misled about what is shown.

## Practice
1. Write the one-sentence claim for a chart, then build the chart that supports it.
2. Recreate a bar chart with a truncated axis and with a zero baseline; describe how the impression changes.
3. Add sample size to every figure you produce this week.

## Mastery check
Every figure you publish states its claim, its units and its sample size, and would survive a sceptical reader.',
  35, 304, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 3
WHERE c.slug = 'python-for-ai';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — charts', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai101-l12';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which chart best shows the relationship between two numeric variables?', 'single', jsonb_build_array('Pie chart','Scatter plot','Bar chart','Histogram'), 1, '{}'::integer[], '{}'::text[], 'Scatter plots show joint variation directly.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l12';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why should bar chart value axes start at zero?', 'single', jsonb_build_array('Convention only','Because bar length encodes magnitude, so truncation exaggerates differences','To save space','It is required by matplotlib'), 1, '{}'::integer[], '{}'::text[], 'Truncated baselines are the classic misleading chart.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l12';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What belongs on almost every published figure?', 'single', jsonb_build_array('A logo','Axis labels with units and the sample size','A gradient background','The raw data table'), 1, '{}'::integer[], '{}'::text[], 'Labels, units and n let a reader judge the claim.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai101-l12';

INSERT INTO public.assignments (course_id, title, description, objective, instructions, requirements, skills,
  max_points, published, order_index)
SELECT id, 'Assignment 1 — Cleaning pipeline', 'Turn a messy raw file into an analysis-ready dataset with documented decisions.', 'Turn a messy raw file into an analysis-ready dataset with documented decisions.', 'Choose any public CSV with at least 500 rows and three columns needing repair. Submit a link to your notebook or repository plus a written summary in the box.',
  ARRAY['Load the raw file and report shape, dtypes, missingness and duplicates','Write at least three pure functions that perform cleaning steps','Write pytest tests for each cleaning function, including one edge case','Document every decision that changes or removes data, with row counts','Output a tidy dataset and state its final shape']::text[], ARRAY['Python','pandas','Testing','Data quality']::text[], 100, true, 1
FROM public.courses WHERE slug = 'python-for-ai';

INSERT INTO public.assignments (course_id, title, description, objective, instructions, requirements, skills,
  max_points, published, order_index)
SELECT id, 'Assignment 2 — Vectorised analysis and findings', 'Produce three defensible findings from your cleaned dataset using vectorised code.', 'Produce three defensible findings from your cleaned dataset using vectorised code.', 'Using the dataset from Assignment 1, submit three findings. Each finding needs the code, the number, the sample size and one paragraph of interpretation including a limitation.',
  ARRAY['Use NumPy or pandas vectorised operations, no Python loops over rows','Every grouped statistic reports its count','Include at least one standardisation or normalisation step and justify it','Two labelled charts with units, titles stating the claim, and n','State one limitation per finding']::text[], ARRAY['NumPy','pandas','Statistical honesty','Data visualisation']::text[], 100, true, 2
FROM public.courses WHERE slug = 'python-for-ai';

INSERT INTO public.courses (department_id, title, slug, catalog_code, description, subject, category, level, skills, icon,
  published, status, instructor, instructor_name, content_source, license, source_url, duration, estimated_minutes,
  objectives, order_index, is_live)
SELECT d.id, 'Mathematics for Machine Learning', 'mathematics-for-machine-learning', 'AI-110', 'Linear algebra, calculus and probability taught through the exact places they appear inside learning algorithms. Worked examples, practice and a knowledge check in every lesson.', 'Artificial Intelligence', 'Artificial Intelligence',
  'Foundation', ARRAY['Linear algebra','Calculus','Probability','Mathematical notation']::text[], 'Sigma', true, 'published', 'Scholars University Faculty',
  'Scholars University Faculty', 'Scholars University Original',
  'Scholars University original courseware - all rights reserved', NULL,
  '6 weeks', 2400, ARRAY['Interpret vectors, matrices and matrix products geometrically','Differentiate loss functions and explain gradient descent','Apply probability rules and Bayes'' theorem to model outputs','Read the mathematical notation used in ML documentation']::text[], 11, true
FROM public.departments d WHERE d.name = 'Mathematics';

INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, 'Module 1 — Vectors and matrices', 'The language models are written in.', 1 FROM public.courses WHERE slug = 'mathematics-for-machine-learning';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 1 — Vectors, norms and dot products', 'ai110-l1', 'Representing an example as a point in space, and measuring between points.', 'Compute a dot product and a norm by hand and say what each means.', '## The simple idea
A vector is a list of numbers that describes one thing. A house with three bedrooms, 120 square metres and one garage is the vector **x** = [3, 120, 1]. Every row of your dataset is a point in a space with one axis per feature.

## Length (norm)
The Euclidean norm measures how far a point is from the origin:

\[ \|x\|_2 = \sqrt{x_1^2 + x_2^2 + \dots + x_n^2} \]

For [3, 4]: √(9 + 16) = 5. The L1 norm, |3| + |4| = 7, sums absolute values instead — this distinction is exactly the difference between ridge (L2) and lasso (L1) regularisation.

## Dot product
\[ x \cdot w = \sum_i x_i w_i \]

For x = [3, 120, 1] and weights w = [50, 2, 30]: 150 + 240 + 30 = 420. **That single number is a linear model''s prediction.** Linear regression, logistic regression and one neuron of a neural network are all a dot product plus a bias.

## Geometry
\[ x \cdot w = \|x\|\,\|w\|\cos\theta \]
- Positive → the vectors point broadly the same way.
- Zero → they are orthogonal, they share no direction.
- Negative → they oppose.

Dividing by the norms gives **cosine similarity**, the standard measure of how close two text embeddings are.

## Worked example
```python
import numpy as np
x = np.array([3, 120, 1]); w = np.array([50, 2, 30]); b = 10
prediction = x @ w + b            # 430
cos = (x @ w) / (np.linalg.norm(x) * np.linalg.norm(w))
```

## Practice
1. Compute by hand the L1 and L2 norms of [-2, 3, 6], then check in NumPy.
2. Find a non-zero vector orthogonal to [2, 5].
3. Compute cosine similarity between [1, 0, 1] and [1, 1, 0] and interpret it.

## Mastery check
You can say what a dot product *is* for a machine learning model, not merely how to compute it.',
  40, 101, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'mathematics-for-machine-learning';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — vectors', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai110-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What is the L2 norm of [3, 4]?', 'single', jsonb_build_array('7','5','12','25'), 1, '{}'::integer[], '{}'::text[], 'Square root of 9 + 16 = 25, so 5.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'A dot product of exactly zero between two non-zero vectors means they are…', 'single', jsonb_build_array('identical','orthogonal','opposite','parallel'), 1, '{}'::integer[], '{}'::text[], 'cos(90 degrees) = 0, so the vectors share no direction.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'In a linear model, x · w + b represents what?', 'single', jsonb_build_array('The loss','The prediction for example x','The gradient','The learning rate'), 1, '{}'::integer[], '{}'::text[], 'Weighted sum of features plus bias is the model output.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l1';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 2 — Matrices as transformations', 'ai110-l2', 'Seeing a matrix as something that acts on space, not just a table.', 'Describe what a given 2x2 matrix does to the plane.', '## The simple idea
Multiplying a vector by a matrix moves it. The columns of the matrix tell you exactly where the basis vectors land.

\[ A = \begin{bmatrix} 2 & 0 \\ 0 & 3 \end{bmatrix} \]
sends [1, 0] to [2, 0] and [0, 1] to [0, 3] — a stretch, twice as wide and three times as tall.

## The transformations to recognise
- **Scaling** — diagonal matrix.
- **Rotation** — \(\begin{bmatrix}\cos\theta & -\sin\theta \\ \sin\theta & \cos\theta\end{bmatrix}\).
- **Projection** — collapses a dimension; information is lost and cannot be recovered.
- **Shear** — slides one axis along another.

## Determinant
The determinant is the factor by which area (or volume) changes. For the scaling matrix above it is 6. A determinant of **0** means the transformation flattens space onto a lower dimension: the matrix is singular and has no inverse. In practice that means your features are linearly dependent, and a plain least-squares solution does not exist.

## Why this matters
A neural network layer is `Wx + b` followed by a nonlinearity. Training is the search for transformations that move data into an arrangement where classes can be separated. Principal component analysis is a rotation into the directions of greatest variance.

## Worked example
```python
import numpy as np
A = np.array([[2., 1.], [0., 3.]])
v = np.array([1., 1.])
print(A @ v)                 # [3. 3.]
print(np.linalg.det(A))      # 6.0 — area scaled sixfold
B = np.array([[1., 2.], [2., 4.]])
print(np.linalg.det(B))      # 0.0 — second column is twice the first: singular
```

## Practice
1. Sketch where the unit square goes under [[1, 1], [0, 1]].
2. Build a 90-degree rotation matrix and confirm it maps [1, 0] to [0, 1].
3. Construct a singular 3x3 matrix and explain in words which feature is redundant.

## Mastery check
Given a small matrix you can describe its geometric effect and say whether it destroys information.',
  40, 102, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'mathematics-for-machine-learning';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — matrices', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai110-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'A determinant of zero means the matrix…', 'single', jsonb_build_array('is the identity','collapses space onto a lower dimension and has no inverse','rotates without scaling','is symmetric'), 1, '{}'::integer[], '{}'::text[], 'Zero determinant equals singular: the transformation is not reversible.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'The columns of a transformation matrix tell you…', 'single', jsonb_build_array('the eigenvalues','where each basis vector lands','the determinant','the rank of the data'), 1, '{}'::integer[], '{}'::text[], 'That is the fastest way to read a matrix geometrically.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which transformation irreversibly loses information?', 'single', jsonb_build_array('Rotation','Scaling by 2','Projection onto a line','Shear'), 2, '{}'::integer[], '{}'::text[], 'Projection collapses a dimension, so the original cannot be recovered.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l2';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 3 — Matrix multiplication and shapes', 'ai110-l3', 'Composing transformations and keeping dimensions straight.', 'Predict the output shape of any chain of matrix operations.', '## The simple idea
\( (AB)_{ij} \) is the dot product of row *i* of A with column *j* of B. For the product to exist, the inner dimensions must match:

```
(m x n) @ (n x p) -> (m x p)
```
`(32, 784) @ (784, 128) -> (32, 128)`: a batch of 32 images, each flattened to 784 pixels, entering a layer with 128 units.

## Order matters
AB is not BA. Applying a rotation then a scale is not the same as a scale then a rotation.

## A whole neural network layer
```python
import numpy as np
X = np.random.randn(32, 784)      # batch of 32 examples
W = np.random.randn(784, 128) * 0.01
b = np.zeros(128)
H = np.maximum(0, X @ W + b)      # ReLU -> shape (32, 128)
```
Forward propagation is a chain of matrix products with nonlinearities between them. Nothing more exotic is happening.

## Transpose
\( A^T \) swaps rows and columns; `(m, n)` becomes `(n, m)`. It appears constantly in backpropagation because the gradient flowing back through `X @ W` involves `W.T` and `X.T`.

## Worked example — debugging a shape error
```
ValueError: matmul: Input operand 1 has a mismatch in its core dimension 0,
with gufunc signature (n?,k),(k,m?)->(n?,m?) (size 784 is different from 128)
```
Read it as: the left operand offers 128 columns, the right expects 784 rows. Either the layer sizes are wrong or you forgot a transpose. Print `.shape` at each step — that solves the great majority of these.

## Practice
1. Which of these are valid: (4,3)@(3,5); (3,4)@(3,5); (5,)@(5,3)?
2. Compute [[1,2],[3,4]] @ [[0,1],[1,0]] by hand and verify.
3. Write the shapes for a three-layer network 784 → 256 → 64 → 10 on a batch of 16.

## Mastery check
Shape errors are a ten-second fix for you, because you track dimensions deliberately.',
  40, 103, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'mathematics-for-machine-learning';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — matrix products', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai110-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What is the result shape of (32, 784) @ (784, 128)?', 'single', jsonb_build_array('(784, 128)','(32, 128)','(32, 784)','invalid'), 1, '{}'::integer[], '{}'::text[], 'Inner dimensions cancel; outer dimensions remain.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Is AB always equal to BA?', 'single', jsonb_build_array('Yes','No, matrix multiplication is not commutative','Only for square matrices','Only for invertible matrices'), 1, '{}'::integer[], '{}'::text[], 'Order of transformations changes the result.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why does A.T appear in backpropagation?', 'single', jsonb_build_array('To save memory','Because the gradient of a matrix product routes through the transpose of the other operand','It is a convention only','To make shapes square'), 1, '{}'::integer[], '{}'::text[], 'The chain rule for Y = XW gives dX = dY @ W.T and dW = X.T @ dY.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l3';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 4 — Eigenvectors and dimensionality intuition', 'ai110-l4', 'Directions a transformation only stretches, and why PCA uses them.', 'Explain what an eigenvector is and how PCA reduces dimensions.', '## The simple idea
For most vectors, a matrix changes both direction and length. An **eigenvector** is a special direction that is only stretched:

\[ A v = \lambda v \]

λ (the eigenvalue) is the stretch factor. λ > 1 means growth along that direction; 0 < λ < 1 means shrinkage; negative means a flip.

## Why AI cares
Take the covariance matrix of your standardised data. Its eigenvectors are the directions in which the data varies most, and the eigenvalues say how much variance lies along each. **Principal component analysis** keeps the top few directions and discards the rest — a compression with a stated cost.

## Worked example
```python
import numpy as np
X = np.random.randn(500, 5) @ np.array([
    [2, 0, 0, 0, 0], [0, 1.5, 0, 0, 0], [0, 0, .2, 0, 0],
    [0, 0, 0, .1, 0], [0, 0, 0, 0, .05]])
Xc = X - X.mean(axis=0)
C = np.cov(Xc, rowvar=False)
values, vectors = np.linalg.eigh(C)
order = np.argsort(values)[::-1]
values = values[order]
explained = values / values.sum()
print(explained.round(3))            # e.g. [0.62 0.35 0.02 0.01 0.  ]
print(explained[:2].sum())           # ~0.97 of variance in 2 directions
```
Reporting "two components retain 97% of variance" is a claim you can defend; "we used PCA" alone is not.

## Cautions
- PCA requires standardised features, otherwise the largest-unit column dominates.
- Components are combinations of original features, so interpretability drops.
- Variance is not the same as usefulness: a low-variance direction can still be the one that separates classes.

## Practice
1. Find the eigenvalues of [[2, 0], [0, 3]] by inspection and explain why.
2. Run the code above and plot the cumulative explained variance.
3. Choose the smallest number of components retaining 95% of variance and justify it.

## Mastery check
You can define an eigenvector in one sentence and state both the benefit and the cost of PCA.',
  40, 104, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'mathematics-for-machine-learning';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — eigen-intuition', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai110-l4';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Av = λv says that v is…', 'single', jsonb_build_array('rotated by A','only scaled by A, not redirected','unchanged by A','the inverse of A'), 1, '{}'::integer[], '{}'::text[], 'Eigenvectors keep their direction; the eigenvalue is the scale factor.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l4';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'In PCA, the eigenvalues of the covariance matrix tell you…', 'single', jsonb_build_array('the number of samples','how much variance lies along each component','the model accuracy','the feature names'), 1, '{}'::integer[], '{}'::text[], 'Dividing by their sum gives explained variance ratios.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l4';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why must features be standardised before PCA?', 'single', jsonb_build_array('To remove outliers','Because otherwise features with large units dominate the variance','To make the matrix square','It is not necessary'), 1, '{}'::integer[], '{}'::text[], 'PCA maximises variance, which is unit-dependent.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l4';

INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, 'Module 2 — Calculus for optimisation', 'Why gradients move a model toward a better fit.', 2 FROM public.courses WHERE slug = 'mathematics-for-machine-learning';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 5 — Derivatives and rates of change', 'ai110-l5', 'Reading a derivative as a slope and as a sensitivity.', 'Differentiate the functions that appear in loss definitions.', '## The simple idea
The derivative \( f''(x) \) is the slope of f at x: how much the output changes for a tiny change in input. In machine learning the input is a **parameter** and the output is the **loss**, so the derivative says "if I nudge this weight up, does the error rise or fall, and how fast?"

## The rules you need
- Power: \( \frac{d}{dx}x^n = n x^{n-1} \)
- Constant multiple: \( \frac{d}{dx}(cf) = cf'' \)
- Sum: differentiate term by term
- Exponential: \( \frac{d}{dx}e^x = e^x \)
- Logarithm: \( \frac{d}{dx}\ln x = 1/x \)

## Worked example — squared error for one point
\[ L(w) = (wx - y)^2 \]
With the chain rule: \( L''(w) = 2(wx - y)\cdot x \).

Take x = 2, y = 6, w = 1. Prediction = 2, error = −4, so \( L''(1) = 2(-4)(2) = -16 \). The slope is negative, so increasing w reduces the loss — which matches intuition, since we are predicting 2 where 6 is required.

## Checking a derivative numerically
```python
def numeric_derivative(f, x, h=1e-6):
    return (f(x + h) - f(x - h)) / (2 * h)

L = lambda w: (w * 2 - 6) ** 2
print(numeric_derivative(L, 1.0))   # ≈ -16.0
```
Every autograd implementation is tested this way; you should test your own maths this way too.

## Minima
At a minimum the derivative is zero. Setting \( L''(w) = 0 \) and solving is how least squares gets a closed-form answer; when no closed form exists, we descend the slope iteratively instead.

## Practice
1. Differentiate \( 3x^4 - 5x^2 + 7 \).
2. Differentiate \( L(w) = (wx - y)^2 \) with respect to w and verify numerically for three values.
3. Find where \( f(x) = x^2 - 6x + 5 \) is minimised, by calculus and by plotting.

## Mastery check
You can state, for a given weight and example, whether raising that weight will increase or reduce the loss — and by roughly how much.',
  40, 201, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 2
WHERE c.slug = 'mathematics-for-machine-learning';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — derivatives', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai110-l5';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'd/dw of (wx - y)^2 with respect to w is…', 'single', jsonb_build_array('2(wx - y)','2(wx - y)x','(wx - y)x','2x'), 1, '{}'::integer[], '{}'::text[], 'Chain rule: outer derivative 2(wx - y) times inner derivative x.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l5';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'A negative loss gradient with respect to a weight means…', 'single', jsonb_build_array('increasing the weight decreases the loss','the model is broken','the weight should be set to zero','the loss is negative'), 0, '{}'::integer[], '{}'::text[], 'Gradient descent therefore steps in the direction opposite the gradient.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l5';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'At a local minimum of a smooth loss, the derivative is…', 'single', jsonb_build_array('maximal','zero','undefined','negative'), 1, '{}'::integer[], '{}'::text[], 'The slope flattens at a stationary point.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l5';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 6 — Partial derivatives and gradients', 'ai110-l6', 'Extending slope to models with millions of parameters.', 'Compute a gradient vector and interpret its direction.', '## The simple idea
With many parameters, you take a **partial derivative** with respect to each one, holding the others fixed. Collect them into a vector and you have the **gradient**:

\[ \nabla L = \left[ \frac{\partial L}{\partial w_1}, \frac{\partial L}{\partial w_2}, \dots \right] \]

The gradient points in the direction of steepest increase. Training therefore steps in the opposite direction.

## Worked example
\[ L(w_1, w_2) = (w_1 + 2w_2 - 5)^2 \]
- \( \partial L/\partial w_1 = 2(w_1 + 2w_2 - 5) \)
- \( \partial L/\partial w_2 = 4(w_1 + 2w_2 - 5) \)

At (1, 1): the residual is −2, so ∇L = [−4, −8]. The second parameter has twice the influence, because it enters with a coefficient of 2. Reading a gradient tells you which parameters matter.

## Vectorised for a dataset
For linear regression with design matrix X (n × d), targets y and weights w:
\[ \nabla L = \frac{2}{n} X^T (Xw - y) \]
```python
import numpy as np
def grad(X, y, w):
    residual = X @ w - y
    return 2 / len(y) * X.T @ residual
```
One line computes the slope for every parameter simultaneously. This is why linear algebra and calculus are taught together.

## Practice
1. Compute the gradient of \( L = w_1^2 + 3w_1w_2 + w_2^2 \) at (2, −1).
2. Implement `grad` above and check it against a numerical gradient.
3. Explain why a parameter with a consistently near-zero partial derivative barely trains.

## Mastery check
You can write the gradient of a loss as a vector, compute it in matrix form, and verify it numerically.',
  40, 202, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 2
WHERE c.slug = 'mathematics-for-machine-learning';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — gradients', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai110-l6';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'The gradient vector points in the direction of…', 'single', jsonb_build_array('steepest decrease','steepest increase','the minimum','the data mean'), 1, '{}'::integer[], '{}'::text[], 'Gradient descent therefore subtracts it.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l6';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'For linear regression, 2/n * X.T @ (Xw - y) is…', 'single', jsonb_build_array('the prediction','the loss','the gradient of mean squared error with respect to w','the learning rate'), 2, '{}'::integer[], '{}'::text[], 'It gives one partial derivative per weight in a single matrix product.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l6';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'A parameter whose partial derivative is always near zero will…', 'single', jsonb_build_array('train fastest','barely change during training','cause an error','dominate the loss'), 1, '{}'::integer[], '{}'::text[], 'Vanishing gradients are exactly this problem at scale.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l6';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 7 — The chain rule and backpropagation', 'ai110-l7', 'How gradients travel backwards through composed functions.', 'Apply the chain rule through a two-layer computation by hand.', '## The simple idea
A network is functions inside functions. The chain rule says the derivative of a composition is the product of the local derivatives:

\[ \frac{dL}{dx} = \frac{dL}{dz}\cdot\frac{dz}{dx} \]

**Backpropagation is the chain rule applied efficiently, from the loss backwards to every parameter.**

## Worked example — one neuron
Forward:
```
z = wx + b
a = sigmoid(z)
L = (a - y)^2
```
Backward, one local derivative at a time:
- \( dL/da = 2(a - y) \)
- \( da/dz = a(1 - a) \)  (a useful property of the sigmoid)
- \( dz/dw = x \), \( dz/db = 1 \)

Multiply through:
\[ \frac{dL}{dw} = 2(a - y)\cdot a(1-a)\cdot x \]

With x = 1, w = 0, b = 0, y = 1: z = 0, a = 0.5, so dL/dw = 2(−0.5)(0.25)(1) = −0.25. Negative, so w should rise — correct, since we predict 0.5 and want 1.

## Why deep networks struggle
Each sigmoid contributes at most 0.25 to the product. Ten stacked layers multiply ten small numbers and the gradient reaching early layers is effectively zero — the **vanishing gradient** problem. ReLU, whose derivative is 1 for positive inputs, is the standard answer.

## In code
```python
import numpy as np
x, y, w, b = 1.0, 1.0, 0.0, 0.0
z = w * x + b
a = 1 / (1 + np.exp(-z))
dL_dw = 2 * (a - y) * a * (1 - a) * x      # -0.25
w -= 0.5 * dL_dw                            # one gradient step
```

## Practice
1. Derive dL/db for the neuron above.
2. Redo the example with ReLU instead of sigmoid and compare the gradient magnitude.
3. Chain through two layers and write the full expression for the first layer''s weight gradient.

## Mastery check
You can propagate a gradient backwards through a small network by hand and explain vanishing gradients from the algebra.',
  45, 203, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 2
WHERE c.slug = 'mathematics-for-machine-learning';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — chain rule', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai110-l7';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Backpropagation is essentially…', 'single', jsonb_build_array('random search','the chain rule applied from the loss backwards through the network','matrix inversion','a sampling method'), 1, '{}'::integer[], '{}'::text[], 'Local derivatives are multiplied along the computational graph.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l7';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'The derivative of sigmoid(z) can be written as…', 'single', jsonb_build_array('a','a(1 - a)','1 - a','a^2'), 1, '{}'::integer[], '{}'::text[], 'Its maximum is 0.25 at a = 0.5.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l7';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why does ReLU help with vanishing gradients?', 'single', jsonb_build_array('It is faster to compute','Its derivative is 1 for positive inputs, so gradients are not repeatedly shrunk','It bounds the output','It normalises the input'), 1, '{}'::integer[], '{}'::text[], 'Multiplying by 1 preserves gradient magnitude through depth.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l7';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 8 — Gradient descent step by step', 'ai110-l8', 'The optimisation loop that trains nearly every model you will build.', 'Implement gradient descent and diagnose a bad learning rate.', '## The simple idea
Repeat until the loss stops falling:
\[ w \leftarrow w - \eta \nabla L(w) \]
η is the **learning rate**: how far to step along the slope.

## Implementation
```python
import numpy as np

def fit(X, y, lr=0.05, steps=500):
    w = np.zeros(X.shape[1])
    history = []
    for _ in range(steps):
        residual = X @ w - y
        loss = float((residual ** 2).mean())
        grad = 2 / len(y) * X.T @ residual
        w -= lr * grad
        history.append(loss)
    return w, history
```
Record the loss every step. A training run you did not plot is a training run you did not check.

## Diagnosing the learning rate
- **Too small** — the loss falls, but barely; training takes forever.
- **Right** — a fast drop, then a flattening curve.
- **Too large** — the loss oscillates or explodes to `nan`. Divide by ten and retry.

If you see `nan`, the learning rate is nearly always the cause — or unstandardised features producing enormous gradients.

## Batch, stochastic and mini-batch
- **Batch** uses all data per step: stable, slow on large datasets.
- **Stochastic** uses one example: noisy but fast.
- **Mini-batch** (32–256 examples) is the practical default and what every framework does.

## Worked example
```python
rng = np.random.default_rng(0)
X = np.c_[np.ones(200), rng.normal(size=200)]
true_w = np.array([2.0, -3.0])
y = X @ true_w + rng.normal(scale=0.1, size=200)
w, history = fit(X, y, lr=0.1, steps=300)
print(w.round(2), history[0].__round__(3), round(history[-1], 5))
```
Recovering w ≈ [2, −3] from noisy data is the whole of supervised learning in miniature.

## Practice
1. Run the fit with learning rates 0.001, 0.1 and 5; plot all three loss curves.
2. Add a stopping rule that halts when improvement falls below 1e-8.
3. Standardise the features and describe how the loss curve changes.

## Mastery check
You can implement gradient descent from scratch, read its loss curve, and fix a diverging run by reasoning rather than guessing.',
  45, 204, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 2
WHERE c.slug = 'mathematics-for-machine-learning';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — gradient descent', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai110-l8';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'The update rule for gradient descent is…', 'single', jsonb_build_array('w = w + lr * grad','w = w - lr * grad','w = grad / lr','w = lr * w'), 1, '{}'::integer[], '{}'::text[], 'Move opposite the direction of steepest increase.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l8';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Your loss becomes nan after a few steps. The most likely cause is…', 'single', jsonb_build_array('too few epochs','a learning rate that is too large, or unscaled features','too much data','a bug in NumPy'), 1, '{}'::integer[], '{}'::text[], 'Reduce the learning rate by an order of magnitude and standardise features.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l8';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Mini-batch gradient descent uses…', 'single', jsonb_build_array('one example per step','the whole dataset per step','a small subset per step, balancing stability and speed','random weights'), 2, '{}'::integer[], '{}'::text[], 'Typically 32 to 256 examples; it is the practical default.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l8';

INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, 'Module 3 — Probability and uncertainty', 'Reasoning about outputs you cannot be certain of.', 3 FROM public.courses WHERE slug = 'mathematics-for-machine-learning';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 9 — Random variables and distributions', 'ai110-l9', 'Describing outcomes that vary, and the distributions that model them.', 'Choose an appropriate distribution for a described quantity.', '## The simple idea
A random variable assigns numbers to uncertain outcomes. Discrete variables take countable values (how many clicks); continuous variables take any value in a range (response time).

## The distributions you will actually meet
- **Bernoulli(p)** — a single yes/no. Every binary classifier output is a Bernoulli parameter.
- **Binomial(n, p)** — successes in n independent trials.
- **Normal(μ, σ²)** — symmetric, bell-shaped; sums of many small effects, and the assumed noise in linear regression.
- **Uniform(a, b)** — every value equally likely; used for random initialisation.
- **Poisson(λ)** — counts of rare events per interval.

## Reading a normal distribution
About 68% of values lie within 1σ of the mean, 95% within 2σ, 99.7% within 3σ. When someone says a result is "three sigma", that is the claim being made.

## Worked example
```python
import numpy as np
rng = np.random.default_rng(42)
heights = rng.normal(loc=170, scale=8, size=10_000)
print((np.abs(heights - 170) < 8).mean())    # ≈ 0.68
print(np.percentile(heights, [2.5, 97.5]).round(1))   # ≈ [154.3 185.6]
```

## Where this bites in ML
A classifier that outputs 0.9 is asserting a Bernoulli parameter, not a certainty. If the model is well **calibrated**, roughly 90 of every 100 such predictions are correct. Most untuned neural networks are overconfident, which is a fixable problem — but only if you check.

## Practice
1. Name the distribution for: rain tomorrow; number of defects per batch; measurement noise.
2. Simulate 10,000 Bernoulli(0.3) draws and confirm the mean approaches 0.3.
3. Compute the interval containing 95% of a Normal(50, 5²).

## Mastery check
You can pick a plausible distribution for a described quantity and defend the choice.',
  40, 301, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 3
WHERE c.slug = 'mathematics-for-machine-learning';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — distributions', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai110-l9';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'A single yes/no outcome is modelled by which distribution?', 'single', jsonb_build_array('Normal','Bernoulli','Poisson','Uniform'), 1, '{}'::integer[], '{}'::text[], 'Binomial is the count of many Bernoulli trials.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l9';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Roughly what proportion of a normal distribution lies within two standard deviations?', 'single', jsonb_build_array('68%','90%','95%','99.7%'), 2, '{}'::integer[], '{}'::text[], 'One sigma is about 68%, three sigma about 99.7%.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l9';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'A well-calibrated classifier outputting 0.9 means…', 'single', jsonb_build_array('the prediction is certainly right','about 90% of such predictions are correct','accuracy is 90%','the loss is 0.1'), 1, '{}'::integer[], '{}'::text[], 'Calibration is about the meaning of the probability, not overall accuracy.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l9';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 10 — Expectation and variance', 'ai110-l10', 'The two numbers that summarise any distribution.', 'Compute expectation and variance and explain the bias-variance trade-off.', '## The simple idea
**Expectation** is the long-run average: \( E[X] = \sum_i x_i p_i \). **Variance** is the average squared distance from that average: \( \mathrm{Var}(X) = E[(X - E[X])^2] \). Standard deviation is its square root, back in the original units.

## Worked example — a fair die
E[X] = (1+2+3+4+5+6)/6 = 3.5. Var(X) = E[X²] − (E[X])² = 15.1667 − 12.25 = 2.9167, so σ ≈ 1.71.

## Useful properties
- \( E[aX + b] = aE[X] + b \)
- \( \mathrm{Var}(aX + b) = a^2\mathrm{Var}(X) \) — shifting does not change spread; scaling changes it quadratically.
- For independent variables, variances add.

That last point is why averaging n independent measurements reduces the standard error by \( \sqrt{n} \): four times the data halves the noise, not quarters it.

## Bias and variance in models
Total expected error decomposes into **bias²** (systematic wrongness from too simple a model), **variance** (sensitivity to the particular training sample) and irreducible noise.
- A linear model on curved data: high bias, low variance — underfitting.
- A deep tree on 200 rows: low bias, high variance — overfitting.
Regularisation deliberately adds bias to cut variance.

## In code
```python
import numpy as np
rng = np.random.default_rng(1)
for n in (10, 100, 1000):
    means = [rng.normal(0, 1, n).mean() for _ in range(2000)]
    print(n, round(float(np.std(means)), 3))   # ≈ 1/sqrt(n)
```

## Practice
1. Compute E and Var for a biased coin worth 1 with p = 0.3, else 0.
2. Verify Var(aX) = a²Var(X) by simulation.
3. Classify these as high bias or high variance: a constant predictor; a 1-nearest-neighbour model.

## Mastery check
You can explain to a non-specialist why more data reduces error only as the square root, and where regularisation sits in the trade-off.',
  40, 302, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 3
WHERE c.slug = 'mathematics-for-machine-learning';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — expectation and variance', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai110-l10';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Var(aX + b) equals…', 'single', jsonb_build_array('a*Var(X)','a^2*Var(X)','a^2*Var(X) + b','Var(X) + b'), 1, '{}'::integer[], '{}'::text[], 'Adding a constant shifts the distribution without changing its spread.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l10';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Averaging n independent measurements reduces the standard error by a factor of…', 'single', jsonb_build_array('n','sqrt(n)','n^2','log n'), 1, '{}'::integer[], '{}'::text[], 'Variances add, so the standard deviation of the mean scales as 1/sqrt(n).', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l10';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'A very deep decision tree fitted to 200 rows most likely has…', 'single', jsonb_build_array('high bias, low variance','low bias, high variance','low bias, low variance','no error'), 1, '{}'::integer[], '{}'::text[], 'It memorises the sample and generalises poorly: overfitting.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l10';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 11 — Conditional probability and Bayes'' theorem', 'ai110-l11', 'Updating a belief when evidence arrives — and why base rates dominate.', 'Apply Bayes'' theorem to a screening problem and interpret the result.', '## The simple idea
\( P(A \mid B) \) is the probability of A **given that** B happened. Bayes'' theorem reverses the conditioning:

\[ P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)} \]

## The worked example everyone should know
A disease affects 1 in 1,000 people. A test detects it 99% of the time and has a 5% false positive rate. You test positive. What is the probability you have the disease?

Take 100,000 people:
- 100 have the disease; 99 test positive.
- 99,900 do not; 5% of them — 4,995 — test positive anyway.
- Positives: 99 + 4,995 = 5,094.
- \( P(\text{disease} \mid +) = 99 / 5094 \approx 1.9\% \).

A 99%-accurate test leaves you about 98% likely to be healthy, because the **base rate** is tiny. Most people, including many professionals, guess around 95%.

## Why this matters in AI
Fraud detection, rare-disease models and spam filters all operate on rare positives. A model with 99% accuracy on a 1-in-1,000 problem can be worse than useless — predicting "never" scores 99.9%. Report precision, recall and the base rate, never accuracy alone.

## In code
```python
prior, sensitivity, fpr = 0.001, 0.99, 0.05
posterior = sensitivity * prior / (sensitivity * prior + fpr * (1 - prior))
print(round(posterior, 4))     # 0.0194
```

## Naive Bayes
The classic text classifier applies this rule while assuming features are conditionally independent — "naive", often wrong, and still a strong baseline.

## Practice
1. Redo the calculation with a 1-in-20 base rate and explain the change.
2. Compute precision and recall for the 100,000-person table above.
3. Explain, in plain language, why accuracy is the wrong metric for rare events.

## Mastery check
Given a base rate and test characteristics you can compute the posterior and explain it to a non-specialist.',
  45, 303, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 3
WHERE c.slug = 'mathematics-for-machine-learning';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — Bayes', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai110-l11';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'With a 0.1% base rate, a 99%-sensitive test and 5% false positives, a positive result implies roughly…', 'single', jsonb_build_array('99% chance of disease','50%','about 2%','about 20%'), 2, '{}'::integer[], '{}'::text[], 'False positives from the large healthy group swamp the true positives.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l11';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why is accuracy a poor metric for rare-event detection?', 'single', jsonb_build_array('It is hard to compute','Always predicting the majority class already scores very high','It ignores the training set','It only works for regression'), 1, '{}'::integer[], '{}'::text[], 'Report precision, recall and the base rate instead.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l11';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'P(A|B) = P(B|A)P(A)/P(B) is…', 'single', jsonb_build_array('the chain rule','Bayes'' theorem','the law of large numbers','the central limit theorem'), 1, '{}'::integer[], '{}'::text[], 'It converts the likelihood into a posterior using the prior.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l11';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 12 — Likelihood and maximum likelihood estimation', 'ai110-l12', 'Where loss functions actually come from.', 'Derive a loss function from a likelihood assumption.', '## The simple idea
**Likelihood** asks: given these parameters, how probable is the data I observed? Maximum likelihood estimation (MLE) chooses the parameters that make the observed data most probable.

## Why we use logs
Probabilities of many independent observations multiply, and thousands of numbers below 1 underflow to zero. Taking the logarithm turns the product into a sum, which is numerically stable and easier to differentiate. Maximising the log-likelihood is equivalent to maximising the likelihood, because log is monotonic.

## Worked example 1 — a coin
Eight heads in ten flips. The likelihood of p is \( p^8(1-p)^2 \); the log-likelihood is \( 8\ln p + 2\ln(1-p) \). Differentiate and set to zero:
\[ \frac{8}{p} - \frac{2}{1-p} = 0 \Rightarrow p = 0.8 \]
The intuitive answer, derived rather than assumed.

## Worked example 2 — where squared error comes from
Assume \( y = w^Tx + \varepsilon \) with \( \varepsilon \sim \mathcal{N}(0, \sigma^2) \). The log-likelihood of the dataset is
\[ -\frac{1}{2\sigma^2}\sum_i (y_i - w^Tx_i)^2 + \text{constant} \]
Maximising it is exactly **minimising the sum of squared errors**. Least squares is not a convention; it is the consequence of assuming Gaussian noise.

Assume Bernoulli outputs instead and the same derivation produces **cross-entropy**, the standard classification loss:
\[ -\sum_i \left[ y_i\ln \hat{p}_i + (1-y_i)\ln(1-\hat{p}_i) \right] \]

## In code
```python
import numpy as np
def neg_log_likelihood(p, heads=8, tails=2):
    return -(heads * np.log(p) + tails * np.log(1 - p))
grid = np.linspace(0.01, 0.99, 99)
print(round(float(grid[np.argmin([neg_log_likelihood(p) for p in grid])]), 2))  # 0.8
```

## Practice
1. Derive the MLE for p given h heads and t tails in general.
2. Explain in two sentences why cross-entropy, not squared error, is used for classification.
3. Show numerically that maximising log-likelihood and minimising squared error select the same w on a small regression.

## Mastery check
You can name the noise assumption behind a loss function and derive the loss from it.',
  45, 304, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 3
WHERE c.slug = 'mathematics-for-machine-learning';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check — likelihood', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'ai110-l12';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why maximise the log-likelihood rather than the likelihood?', 'single', jsonb_build_array('It gives a different answer','Logs turn products into sums, avoiding underflow and easing differentiation','Likelihood cannot be computed','It is faster to type'), 1, '{}'::integer[], '{}'::text[], 'log is monotonic, so the maximising parameters are identical.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l12';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Squared error loss follows from assuming what about the noise?', 'single', jsonb_build_array('Uniform noise','Gaussian noise with constant variance','No noise','Poisson noise'), 1, '{}'::integer[], '{}'::text[], 'Maximum likelihood under Gaussian noise is exactly least squares.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l12';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Cross-entropy loss arises from which assumption about the target?', 'single', jsonb_build_array('Normal','Bernoulli / categorical outcomes','Uniform','Exponential'), 1, '{}'::integer[], '{}'::text[], 'It is the negative log-likelihood of a Bernoulli or categorical model.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'ai110-l12';

INSERT INTO public.assignments (course_id, title, description, objective, instructions, requirements, skills,
  max_points, published, order_index)
SELECT id, 'Assignment 1 — Linear algebra in practice', 'Demonstrate that you can read, compute and interpret the linear algebra inside a model.', 'Demonstrate that you can read, compute and interpret the linear algebra inside a model.', 'Submit a notebook link plus a written summary. Show working for every hand calculation before verifying it in code.',
  ARRAY['Compute norms, dot products and cosine similarity by hand and verify in NumPy','Describe the geometric effect of three different 2x2 matrices, including a singular one','Trace the shapes through a three-layer network and explain one deliberate shape error','Run PCA on a real dataset and report the variance explained by each component','State one limitation of your PCA result']::text[], ARRAY['Linear algebra','NumPy','PCA','Mathematical communication']::text[], 100, true, 1
FROM public.courses WHERE slug = 'mathematics-for-machine-learning';

INSERT INTO public.assignments (course_id, title, description, objective, instructions, requirements, skills,
  max_points, published, order_index)
SELECT id, 'Assignment 2 — Gradient descent from scratch', 'Derive and implement an optimiser, then diagnose its behaviour honestly.', 'Derive and implement an optimiser, then diagnose its behaviour honestly.', 'No autograd and no scikit-learn fitting. Derive the gradient on paper, implement it, and submit your loss curves and analysis.',
  ARRAY['Derive the gradient of mean squared error with respect to the weights','Implement gradient descent and verify against a numerical gradient','Plot loss curves for at least three learning rates and explain each','Compare your parameters with the closed-form solution and quantify the difference','Explain which loss function your noise assumption implies']::text[], ARRAY['Calculus','Optimisation','NumPy','Scientific reporting']::text[], 100, true, 2
FROM public.courses WHERE slug = 'mathematics-for-machine-learning';
COMMIT;
