"""Full authored curriculum for the AI Foundations program (AI-101 and AI-110).

All prose is original Scholars University material written for this platform.
Every lesson follows the same teaching sequence: plain explanation, worked
example, practice, and a graded knowledge check.
"""

def L(title, slug, desc, obj, minutes, content, quiz):
    return {"title": title, "slug": slug, "description": desc, "objective": obj,
            "minutes": minutes, "content": content, "quiz": quiz, "resources": []}


def Q(title, questions, pas=70):
    # Source-only proposal: distribute correct positions without changing answer meaning.
    balanced = []
    for i, question in enumerate(questions):
        options = question["options"]
        target = (sum(ord(char) for char in title) + i) % len(options)
        shift = (question["a"] - target) % len(options)
        balanced.append({**question, "options": options[shift:] + options[:shift], "a": target})
    return {"title": title, "pass": pas, "questions": balanced}


# ───────────────────────── AI-101 · Python for Artificial Intelligence ─────────

AI101 = {
 "title": "Python for Artificial Intelligence", "slug": "python-for-ai", "catalog_code": "AI-101",
 "dept": "Computer Science", "subject": "Artificial Intelligence", "level": "Foundation",
 "icon": "Code", "order": 10, "duration": "6 weeks", "minutes": 2700,
 "description": "The Python skills AI work actually depends on: data structures, functions, testing, NumPy arrays and tabular analysis with pandas. Every lesson has a worked example, a practice task and a knowledge check.",
 "skills": ["Python", "NumPy", "pandas", "Data cleaning", "Testing"],
 "objectives": [
   "Write clear, tested Python functions and modules",
   "Manipulate numerical data with NumPy arrays and broadcasting",
   "Load, clean and summarise tabular datasets with pandas",
   "Produce readable charts to communicate a finding"],
 "modules": [
  {"title": "Module 1 — Python essentials", "description": "Syntax, control flow and the data structures used constantly in AI code.", "lessons": [

L("Lesson 1 — Values, types and expressions", "ai101-l1",
  "How Python represents data and evaluates expressions.",
  "Predict the type and value of any simple Python expression.", 35,
"""## The simple idea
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
CSV files store text. Python's basic csv reader returns strings; pandas commonly infers numeric types when reading a CSV. Inspect dtypes and convert deliberately where needed: a numeric-looking string is not automatically a numerical feature for every model.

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
You can name the type of a value, convert between types deliberately, and explain why float equality is unsafe.""",
  Q("Knowledge check — values and types", [
    {"q": "What is the type of the expression 7 / 2 in Python 3?", "options": ["int", "float", "str", "bool"], "a": 1,
     "e": "A single slash is true division and always produces a float, even when the result is whole."},
    {"q": "Why should you avoid comparing floats with ==?", "options": ["Floats cannot be compared at all", "Binary floats are approximations, so tiny representation errors make exact equality unreliable", "== is slower on floats", "Python forbids it"], "a": 1,
     "e": "Use a tolerance, for example abs(a - b) < 1e-9."},
    {"q": "A CSV gives you the string '12'. What does '12' * 3 produce?", "options": ["36", "'121212'", "TypeError", "'36'"], "a": 1,
     "e": "Multiplying a string by an integer repeats it. Convert with int() first if you meant arithmetic."}])),

L("Lesson 2 — Lists, dictionaries and comprehensions", "ai101-l2",
  "The two containers that hold almost all data in Python, and the compact way to transform them.",
  "Choose the right container for a task and rewrite a loop as a comprehension.", 40,
"""## The simple idea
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
# {'Station A': 21.5, 'Station C': 19.0}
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
You can justify list vs dict vs set for a given access pattern, and write a comprehension that filters and transforms in one pass.""",
  Q("Knowledge check — containers", [
    {"q": "Which structure gives the fastest membership test for a million IDs?", "options": ["list", "tuple", "set", "string"], "a": 2,
     "e": "Sets and dict keys are hashed, so membership is roughly constant time."},
    {"q": "What does [c for c in data if c > 0] produce?", "options": ["The original list modified in place", "A new list containing only positive values", "A dictionary", "A generator that cannot be reused"], "a": 1,
     "e": "A list comprehension builds and returns a new list; the original is untouched."},
    {"q": "When is a dictionary the better choice over a list?", "options": ["When order of insertion is irrelevant and you look values up by a label", "When you need to sort numbers", "When memory is scarce", "When values repeat"], "a": 0,
     "e": "Dictionaries are for keyed lookup; lists are for positional sequences."}])),

L("Lesson 3 — Functions, arguments and scope", "ai101-l3",
  "Packaging logic so it can be tested, reused and reasoned about.",
  "Write a function with clear inputs, a single responsibility and no hidden state.", 40,
"""## The simple idea
A function turns a block of code into a named tool with declared inputs and one clear output. In AI work, the difference between a notebook you can trust and one you cannot is almost always whether the transformations live in functions.

```python
def mean(values: list[float]) -> float:
    \"\"\"Return the arithmetic mean of a non-empty list.\"\"\"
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
Your function has one job, declares its inputs, raises informative errors, and can be tested without setting anything up.""",
  Q("Knowledge check — functions", [
    {"q": "Why is def f(x, store=[]) dangerous?", "options": ["Lists cannot be default arguments", "The default list is created once and shared across all calls", "It is slower", "Python raises a SyntaxError"], "a": 1,
     "e": "Use None as the default and create the list inside the function body."},
    {"q": "What makes a function easy to test?", "options": ["It prints its results", "It reads global configuration", "It takes inputs, returns a value and has no hidden side effects", "It is short"], "a": 2,
     "e": "Pure functions can be checked with a single assertion."},
    {"q": "What should a function do when given invalid input it cannot process?", "options": ["Return None silently", "Print a warning and continue", "Raise an informative exception", "Return an empty string"], "a": 2,
     "e": "Silent failure corrupts downstream data; raise early with a clear message."}])),

L("Lesson 4 — Errors, debugging and testing basics", "ai101-l4",
  "Reading tracebacks and proving your code does what you claim.",
  "Diagnose an exception from its traceback and write a test that would have caught it.", 35,
"""## The simple idea
An error message is not a scolding, it is a map. Python's traceback names the file, the line and the exception type, with the failing call at the bottom.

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
A model pipeline failed with `ValueError: could not convert string to float: 'N/A'`. The fix is not a wider `try`; it is a documented decision: `N/A` means missing, so map it to `None` and record how many rows were affected.

## Practice
1. Deliberately trigger each of the four exception types above and read the tracebacks.
2. Write `to_float` and three tests: a good value, a blank, and `"N/A"`.
3. Add a test that fails, then fix the code until it passes.

## Mastery check
You can read a traceback aloud, choose between handling and raising, and express a bug as a failing test first.""",
  Q("Knowledge check — errors and tests", [
    {"q": "Where in a traceback is the line that actually raised the exception?", "options": ["The first line", "The last frame, just above the exception message", "In the middle", "It is not shown"], "a": 1,
     "e": "Tracebacks read top-down as call history; the deepest frame is last."},
    {"q": "float('N/A') raises which exception?", "options": ["TypeError", "ValueError", "KeyError", "AttributeError"], "a": 1,
     "e": "The type (str) is acceptable to float(); the value is not."},
    {"q": "Why is a bare except: discouraged?", "options": ["It is slow", "It catches every error including typos and interrupts, hiding real bugs", "It only works in functions", "It is deprecated syntax"], "a": 1,
     "e": "Catch the specific exception you can actually handle."}]))]},

  {"title": "Module 2 — Numerical Python", "description": "Vectorised computation, the foundation under every ML library.", "lessons": [

L("Lesson 5 — Arrays, shapes and dtypes", "ai101-l5",
  "Why NumPy arrays replace lists for numerical work.",
  "Create arrays deliberately and describe any array by shape and dtype.", 35,
"""## The simple idea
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
Given any array you can state its shape, dtype and memory footprint, and predict the shape after a reduction.""",
  Q("Knowledge check — arrays", [
    {"q": "What is the shape of np.arange(24).reshape(2, 3, 4)?", "options": ["(24,)", "(2, 3, 4)", "(4, 3, 2)", "(6, 4)"], "a": 1,
     "e": "reshape rearranges the same 24 elements into the requested shape."},
    {"q": "temps has shape (2, 3). What is temps.mean(axis=0).shape?", "options": ["(2,)", "(3,)", "(2, 3)", "scalar"], "a": 1,
     "e": "axis=0 collapses the rows, leaving one mean per column."},
    {"q": "Why do deep learning frameworks default to float32?", "options": ["It is more accurate than float64", "It halves memory and is precise enough for gradient updates", "It is the only type GPUs support", "It avoids overflow"], "a": 1,
     "e": "float32 is the standard trade-off between precision and memory bandwidth."}])),

L("Lesson 6 — Indexing, slicing and boolean masks", "ai101-l6",
  "Selecting exactly the data you want without loops.",
  "Extract and modify subsets of an array using slices and boolean masks.", 35,
"""## The simple idea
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
Replace sentinel values and report how many readings were marked missing (no rows are removed):
```python
# Synthetic teaching readings; reset input so the example is self-contained.
temps = np.array([21.5, -999.0, 19.0, 45.0])
sentinel = -999.0
missing = temps == sentinel
print(f"marking missing {missing.sum()} of {temps.size} readings ({missing.mean():.1%})")
temps = np.where(missing, np.nan, temps)
```
Reporting the proportion is not decoration — a model trained after silently dropping 40% of rows is not measuring what you think.

## Practice
1. From `np.arange(100)`, select values divisible by 7 and greater than 50.
2. Set every negative value of a random array to 0 without a loop.
3. Show, with an example, that a slice is a view and a mask is a copy.

## Mastery check
You can express any selection rule as a mask, and you know when you are editing a view of the original data.""",
  Q("Knowledge check — selection", [
    {"q": "Which operator combines two NumPy boolean masks elementwise?", "options": ["and", "&", "+", "&&"], "a": 1,
     "e": "Python's 'and' evaluates truthiness of whole arrays and raises; use & with parentheses."},
    {"q": "m[0:2, 1:3] on a (3, 4) array returns what shape?", "options": ["(2, 2)", "(2, 3)", "(3, 2)", "(2, 4)"], "a": 0,
     "e": "Two rows and two columns; stop indices are exclusive."},
    {"q": "Modifying a slice of an array…", "options": ["never affects the original", "affects the original, because a basic slice is a view", "raises an error", "creates a copy automatically"], "a": 1,
     "e": "Use .copy() when you need independence."}])),

L("Lesson 7 — Broadcasting and vectorised maths", "ai101-l7",
  "How NumPy stretches shapes so whole datasets are transformed at once.",
  "Predict whether two shapes broadcast, and use broadcasting to standardise a dataset.", 40,
"""## The simple idea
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
3. Subtract each row's mean from a `(4, 6)` array using `[:, None]`.

## Mastery check
Given two shapes you can say immediately whether they broadcast and what the result shape is.""",
  Q("Knowledge check — broadcasting", [
    {"q": "Do shapes (5, 1) and (1, 6) broadcast, and to what?", "options": ["No", "Yes, to (5, 6)", "Yes, to (1, 1)", "Yes, to (6, 5)"], "a": 1,
     "e": "Each size-1 dimension is stretched to match the other operand."},
    {"q": "data has shape (2, 3). Which expression subtracts each ROW's mean?", "options": ["data - data.mean(axis=1)", "data - data.mean(axis=0)", "data - data.mean(axis=1)[:, None]", "data - data.mean()"], "a": 2,
     "e": "Reshape the (2,) row means to (2, 1) so they broadcast across columns."},
    {"q": "Why standardise features before fitting many models?", "options": ["It makes data smaller", "So features on large scales do not dominate distance and gradient calculations", "It removes outliers", "It is required by NumPy"], "a": 1,
     "e": "Scale-sensitive algorithms otherwise weight big-valued columns arbitrarily."}])),

L("Lesson 8 — From loops to vectorised code", "ai101-l8",
  "Rewriting slow Python loops as array expressions, and measuring the gain.",
  "Convert a loop-based computation into vectorised NumPy and verify both agree.", 35,
"""## The simple idea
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
You reach for an array expression first, and you verify equivalence with `np.allclose` before trusting the faster version.""",
  Q("Knowledge check — vectorisation", [
    {"q": "Which function gives an elementwise if/else over an array?", "options": ["np.select_if", "np.where", "np.ifelse", "np.mask"], "a": 1,
     "e": "np.where(condition, value_if_true, value_if_false)."},
    {"q": "How should you compare two float arrays for agreement?", "options": ["a == b", "np.array_equal(a, b)", "np.allclose(a, b)", "a is b"], "a": 2,
     "e": "allclose applies a tolerance, which exact equality does not."},
    {"q": "(predictions == labels).mean() computes what?", "options": ["Total errors", "Accuracy as a proportion", "The mean prediction", "Nothing useful"], "a": 1,
     "e": "The mean of a boolean array is the fraction of True values."}]))]},

  {"title": "Module 3 — Data analysis with pandas", "description": "Reading, reshaping and summarising real datasets responsibly.", "lessons": [

L("Lesson 9 — Series and DataFrames", "ai101-l9",
  "The labelled table that every data workflow revolves around.",
  "Load a dataset and describe its structure, types and size confidently.", 35,
"""## The simple idea
A **Series** is a labelled 1-D array (a column). A **DataFrame** is a dictionary of Series sharing one index (a table). pandas adds labels and missing-value handling to NumPy's speed.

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
print(df.shape, df.isna().mean().round(3).to_dict(), sep="\\n")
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
You never analyse a dataset you have not first described, and you can say what proportion of every column is missing.""",
  Q("Knowledge check — DataFrames", [
    {"q": "What does df.dtypes most often reveal in messy data?", "options": ["Row count", "Numeric columns that were read as text (object)", "Missing values", "Duplicate rows"], "a": 1,
     "e": "A numeric column with any stray text becomes object and breaks arithmetic."},
    {"q": "What is the difference between .loc and .iloc?", "options": ["None", ".loc selects by label, .iloc by integer position", ".loc is faster", ".iloc works only on Series"], "a": 1,
     "e": "Mixing them up is the classic pandas bug."},
    {"q": "pd.to_numeric(col, errors='coerce') does what to unparseable values?", "options": ["Raises an error", "Drops the rows", "Converts them to NaN", "Leaves them as text"], "a": 2,
     "e": "Coercion makes missingness explicit so you can count and report it."}])),

L("Lesson 10 — Filtering, grouping and aggregation", "ai101-l10",
  "Answering questions about subsets of your data.",
  "Produce a defensible grouped summary and read it critically.", 40,
"""## The simple idea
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
Means over three and three thousand readings can be compared, but generally have different uncertainty. Report count and spread, and consider dependence, sampling coverage and selection; count alone does not establish a fair comparison.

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
Using a hypothetical station ID and synthetic figures (illustrative only, not real observations): the statement "Station A has the lowest observed mean among the included stations (18.4 C over 412 readings)" describes this filtered sample, not a population ranking. The threshold of 30 is illustrative, not a guarantee of reliability. Check coverage, dependence and uncertainty before generalising.

## Practice
1. Group a dataset by a category and report count, mean and std for a numeric column.
2. Try an illustrative minimum count of 30, then compare alternative cutoffs and explain how selection and uncertainty affect the result.
3. Use `transform` to add a column of deviations from each group's mean.

## Mastery check
Every grouped number you publish carries its sample size, and you can state the filter that produced it.""",
  Q("Knowledge check — grouping", [
    {"q": "Why report count alongside a group mean?", "options": ["It guarantees unbiased sampling", "It helps assess uncertainty, alongside spread and sampling context", "pandas requires it", "It makes all group means equally reliable"], "a": 1,
     "e": "Sample size helps interpret precision, but dependence, coverage and selection still matter."},
    {"q": "Which returns one value per original row rather than per group?", "options": ["agg", "transform", "filter", "describe"], "a": 1,
     "e": "transform broadcasts the group result back to every row of the group."},
    {"q": "df.groupby('city')['sales'].mean() returns what?", "options": ["A DataFrame of all columns", "A Series of mean sales indexed by city", "A single number", "The original rows"], "a": 1,
     "e": "Selecting one column before aggregating yields a Series."}])),

L("Lesson 11 — Missing values and data quality", "ai101-l11",
  "Deciding, and documenting, what to do about the gaps.",
  "Quantify missingness and justify a handling strategy for each column.", 40,
"""## The simple idea
Missing data is information. Whether a value is absent at random or absent *because of what it would have been* changes what you are allowed to conclude.

```python
df.isna().sum()            # count per column
df.isna().mean()           # proportion per column
df[df["income"].isna()].describe()   # who is missing?
```

## Three patterns
- **Missing completely at random (MCAR)** — hypothesise that packets drop independently of readings and conditions. Under this assumption, dropping incomplete rows need not bias estimates, but loses precision. Packet loss alone does not establish MCAR.
- **Missing at random given observed columns (MAR)** — hypothesise that nonresponse depends on observed age, but not on the missing answer after conditioning on age. Appropriate methods conditioning on relevant observed predictors may be reasonable.
- **Missing not at random (MNAR)** — hypothesise that nonresponse depends on the missing income even after conditioning on observed columns. Routine imputation does not resolve this identification problem; explicit assumptions and sensitivity analyses can assess possible bias.

These are assumptions about mechanisms, not patterns that observed data generally prove. In particular, MAR and MNAR cannot usually be distinguished from observed data alone.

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
2. For each affected column, state a plausible mechanism, your assumptions, an alternative mechanism and your chosen action; do not claim the data prove MAR or MNAR.
3. Show numerically how imputing before a train/test split leaks information.

## Mastery check
For every column you can quantify missingness, state assumptions about why it is missing, document your handling and explain limitations of the conclusion.""",
  Q("Knowledge check — missing data", [
    {"q": "Why add a 'was missing' indicator column before imputing?", "options": ["To increase row count", "Because missingness itself can carry predictive signal", "pandas requires it", "To speed up training"], "a": 1,
     "e": "The fact that a value was absent is often informative."},
    {"q": "Computing an imputation median on the full dataset before splitting causes…", "options": ["Nothing", "Data leakage from test into training", "A TypeError", "Better accuracy"], "a": 1,
     "e": "Fit imputation on the training split only, then apply it to the test split."},
    {"q": "High earners systematically refusing to report income is which pattern?", "options": ["Missing completely at random", "Missing at random", "Missing not at random", "Duplicated data"], "a": 2,
     "e": "The probability of missingness depends on the unobserved value itself; state the limitation."}])),

L("Lesson 12 — Charts that communicate a result", "ai101-l12",
  "Making a figure that answers one question honestly.",
  "Produce a labelled chart that supports a specific claim.", 35,
"""## The simple idea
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
Every figure you publish states its claim, its units and its sample size, and would survive a sceptical reader.""",
  Q("Knowledge check — charts", [
    {"q": "Which chart best shows the relationship between two numeric variables?", "options": ["Pie chart", "Scatter plot", "Bar chart", "Histogram"], "a": 1,
     "e": "Scatter plots show joint variation directly."},
    {"q": "Why should bar chart value axes start at zero?", "options": ["Convention only", "Because bar length encodes magnitude, so truncation exaggerates differences", "To save space", "It is required by matplotlib"], "a": 1,
     "e": "Truncated baselines are the classic misleading chart."},
    {"q": "What belongs on almost every published figure?", "options": ["A logo", "Axis labels with units and the sample size", "A gradient background", "The raw data table"], "a": 1,
     "e": "Labels, units and n let a reader judge the claim."}]))]}],

 "project": "Clean a messy public dataset end to end and publish a short analysis notebook with three defended findings, a missingness report and two labelled charts.",
 "assignments": [
   {"title": "Assignment 1 — Cleaning pipeline", "points": 100, "order": 1,
    "objective": "Turn a messy raw file into an analysis-ready dataset with documented decisions.",
    "instructions": "Choose any public CSV with at least 500 rows and three columns needing repair. Submit a link to your notebook or repository plus a written summary in the box.",
    "requirements": ["Load the raw file and report shape, dtypes, missingness and duplicates",
                     "Write at least three pure functions that perform cleaning steps",
                     "Write pytest tests for each cleaning function, including one edge case",
                     "Document every decision that changes or removes data, with row counts",
                     "Output a tidy dataset and state its final shape"],
    "skills": ["Python", "pandas", "Testing", "Data quality"]},
   {"title": "Assignment 2 — Vectorised analysis and findings", "points": 100, "order": 2,
    "objective": "Produce three defensible findings from your cleaned dataset using vectorised code.",
    "instructions": "Using the dataset from Assignment 1, submit three findings. Each finding needs the code, the number, the sample size and one paragraph of interpretation including a limitation.",
    "requirements": ["Use NumPy or pandas vectorised operations, no Python loops over rows",
                     "Every grouped statistic reports its count",
                     "Include at least one standardisation or normalisation step and justify it",
                     "Two labelled charts with units, titles stating the claim, and n",
                     "State one limitation per finding"],
    "skills": ["NumPy", "pandas", "Statistical honesty", "Data visualisation"]}],
}
