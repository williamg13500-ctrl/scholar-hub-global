BEGIN;
INSERT INTO public.departments (name, description) SELECT 'Computer Science', 'Programming, computing systems and data.' WHERE NOT EXISTS (SELECT 1 FROM public.departments WHERE name = 'Computer Science');
INSERT INTO public.departments (name, description) SELECT 'Mathematics', 'Algebra, statistics and quantitative reasoning.' WHERE NOT EXISTS (SELECT 1 FROM public.departments WHERE name = 'Mathematics');
INSERT INTO public.departments (name, description) SELECT 'Business', 'Management, operations and entrepreneurship.' WHERE NOT EXISTS (SELECT 1 FROM public.departments WHERE name = 'Business');
INSERT INTO public.departments (name, description) SELECT 'Science', 'Biology, physics and the scientific method.' WHERE NOT EXISTS (SELECT 1 FROM public.departments WHERE name = 'Science');

DELETE FROM public.courses WHERE slug = 'python-programming';
INSERT INTO public.courses (department_id, title, slug, description, subject, category, level, skills, icon, published, status,
  instructor, instructor_name, content_source, license, source_url, duration, estimated_minutes, objectives, order_index, is_live)
SELECT d.id, 'Introduction to Python Programming', 'python-programming', 'Write real Python programs from scratch: variables, control flow, data structures, functions and files. Every lesson has worked examples, a practice activity and a graded knowledge check.', 'Computer Science', 'Computer Science', 'Beginner', ARRAY['Python syntax','Control flow','Lists and dictionaries','Functions','Debugging','File handling']::text[],
  'Code', true, 'published', 'AI Scholar Academy', 'AI Scholar Academy', 'AI Scholar Original', 'AI Scholar Academy - all rights reserved', NULL,
  '6 hours', 360, ARRAY['Write and run Python programs that read input and produce output','Use variables, types and operators correctly','Control program flow with conditionals and loops','Model data with lists, dictionaries, tuples and sets','Package logic into reusable functions and modules','Read and write files and handle errors safely']::text[], 1, true
FROM public.departments d WHERE d.name = 'Computer Science';

INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, 'Module 1 - Python Basics', 'Running Python, variables, types and input/output.', 1 FROM public.courses WHERE slug = 'python-programming';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 1 - What Python Is and How to Run It', 'py-l1', 'Install Python, run your first program and understand how the interpreter works.', 'Run a Python program from a file and from the interactive shell.', '## Why Python

Python is a high-level, interpreted programming language. "High-level" means you write instructions close to English instead of machine instructions. "Interpreted" means a program called the **interpreter** reads your code line by line and executes it - there is no separate compile step.

Python is used for web backends, data analysis, automation scripts, machine learning and scientific computing. It is a good first language because the syntax is small and readable.

## Two ways to run Python

**1. The interactive shell (REPL).** Type `python3` in a terminal and you get a prompt:

```text
>>> 2 + 2
4
>>> print("hello")
hello
```

The REPL evaluates one expression at a time and prints the result. Use it to experiment.

**2. A script file.** Put code in a file called `hello.py`:

```python
print("Hello, AI Scholar!")
```

Run it with:

```text
python3 hello.py
```

The interpreter reads the whole file top to bottom and executes each statement in order.

## Your first program, explained

```python
# hello.py
name = "Ada"          # store text in a variable
print("Hello,", name) # display it
```

- Line 1 is a **comment**. Anything after `#` is ignored by Python; comments exist for humans.
- Line 2 creates a **variable** named `name` and binds it to the string `"Ada"`.
- Line 3 calls the built-in **function** `print`, passing two arguments. `print` writes them to the terminal separated by a space.

Output:

```text
Hello, Ada
```

## Errors are normal

If you type `prnt("hi")` Python stops and reports:

```text
NameError: name ''prnt'' is not defined
```

Read the last line of an error first - it names the problem. Errors are information, not failure.

## Practice activity

1. Install Python 3 (python.org) or open any online Python REPL.
2. Create `intro.py` containing three `print` calls: your name, the year you started learning to code, and one sentence about what you want to build.
3. Run it with `python3 intro.py`.
4. Deliberately misspell `print` once, run it, and read the error message. Fix it.

You should now be able to write a file, run it, and interpret a basic error.', 25, 101, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'python-programming';

INSERT INTO public.lesson_resources (lesson_id, title, resource_type, url, source, license, attribution, order_index)
SELECT l.id, 'Official Python 3 tutorial - An Informal Introduction', 'reading', 'https://docs.python.org/3/tutorial/introduction.html', 'Python Software Foundation', 'PSF documentation licence', 'Linked to the official Python documentation; content not reproduced here.', 1
FROM public.lessons l WHERE l.slug = 'py-l1';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check - Running Python', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'py-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What does it mean that Python is an interpreted language?', 'single', jsonb_build_array('Code must be compiled to an executable before running','An interpreter reads and executes the code directly, without a separate compile step','Python code only runs inside a web browser','Python translates code into Java before running'), 1, '{}'::text[], '{}'::text[], 'The interpreter executes your source directly; there is no separate build artifact you must produce first.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What does the `#` character do in Python?', 'single', jsonb_build_array('Starts a comment that Python ignores','Declares a variable','Prints text to the screen','Ends the program'), 0, '{}'::text[], '{}'::text[], 'Everything after `#` on that line is a comment intended for human readers.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'You run prnt("hi") and see NameError. What happened?', 'single', jsonb_build_array('Python cannot find a name (function) called prnt','The string is missing quotes','The file has the wrong extension','Python is not installed'), 0, '{}'::text[], '{}'::text[], 'A NameError means the identifier used is not defined - here it is a typo for print.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l1';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 2 - Variables, Types and Operators', 'py-l2', 'Store data in variables, understand Python''s core types and combine them with operators.', 'Choose the right type for a value and predict the result of an expression.', '## Variables are names bound to objects

```python
age = 21
price = 19.99
name = "Ada"
is_student = True
```

Python is **dynamically typed**: you never declare a type, the value carries it. Check a type with `type()`:

```python
print(type(age))    # <class ''int''>
print(type(price))  # <class ''float''>
```

## The core built-in types

| Type | Example | Use for |
|---|---|---|
| `int` | `21` | whole numbers |
| `float` | `19.99` | decimal numbers |
| `str` | `"Ada"` | text |
| `bool` | `True` / `False` | yes/no values |
| `None` | `None` | "no value yet" |

## Operators

Arithmetic: `+  -  *  /  //  %  **`

```python
7 / 2    # 3.5   true division -> float
7 // 2   # 3     floor division -> int
7 % 2    # 1     remainder
2 ** 10  # 1024  power
```

Comparison returns a `bool`: `==  !=  <  >  <=  >=`
Logic: `and  or  not`

```python
score = 82
passed = score >= 70 and score <= 100   # True
```

## Strings

```python
first = "Ada"
last = "Lovelace"
full = first + " " + last        # concatenation
greeting = f"Hello, {full}!"
print(len(full))                 # 12
print(full.upper())              # ADA LOVELACE
```

An **f-string** (`f"..."`) inserts the value of any expression inside `{}`. Prefer it over concatenation.

## Converting types

Input from a user is always text:

```python
raw = input("Enter your age: ")   # "21" (a str)
age = int(raw)                    # 21   (an int)
print(age + 1)
```

Calling `int("abc")` raises `ValueError` - you will handle that in Module 3.

## Common mistake

```python
"3" + 4      # TypeError: can only concatenate str to str
int("3") + 4 # 7
```

## Practice activity

Write `receipt.py` that:
1. Asks for an item name, a unit price and a quantity.
2. Converts the price to `float` and the quantity to `int`.
3. Computes the subtotal, 16% tax and the total.
4. Prints a receipt using f-strings, rounding money to 2 decimals with `f"{total:.2f}"`.

Check: 3 items at 19.99 should print a total of 69.57.', 30, 102, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'python-programming';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check - Types and operators', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'py-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What is the value and type of 7 // 2?', 'single', jsonb_build_array('3.5, a float','3, an int','1, an int','3.0, a float'), 1, '{}'::text[], '{}'::text[], '// is floor division on two ints, which discards the fractional part and yields an int.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'input() always returns which type?', 'single', jsonb_build_array('int','str','float','whatever the user typed'), 1, '{}'::text[], '{}'::text[], 'input() returns a string; convert it with int() or float() before doing arithmetic.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which line correctly builds the text ''Total: 69.57'' from a float total?', 'single', jsonb_build_array('print(''Total: '' + total)','print(f''Total: {total:.2f}'')','print(''Total: {total}'')','print(Total, total)'), 1, '{}'::text[], '{}'::text[], 'An f-string with the :.2f format spec renders the float with two decimal places.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l2';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 3 - Conditionals and Decisions', 'py-l3', 'Branch program behaviour with if / elif / else and boolean logic.', 'Write correct branching logic, including nested and combined conditions.', '## Making decisions

```python
score = 74

if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
else:
    grade = "F"

print(grade)   # C
```

Key points:

- The condition is any expression that evaluates to `True` or `False`.
- The **colon** ends the header line; the indented block below it is the body.
- Python uses **indentation** (4 spaces by convention) instead of braces. Inconsistent indentation is a syntax error.
- `elif` branches are checked in order; only the first matching branch runs.

## Truthiness

Empty things are falsy: `0`, `0.0`, `""`, `[]`, `{}`, `None`. Everything else is truthy.

```python
name = ""
if not name:
    print("Name is required")
```

## Combining conditions

```python
age = 20
has_id = True

if age >= 18 and has_id:
    print("Allowed")
elif age >= 18 and not has_id:
    print("Bring ID")
else:
    print("Denied")
```

Chained comparisons work as in maths:

```python
if 0 <= score <= 100:
    print("valid score")
```

## Conditional expressions

```python
status = "pass" if score >= 70 else "fail"
```

## A worked example

```python
def shipping_cost(weight_kg, express):
    if weight_kg <= 0:
        return None                 # invalid input
    base = 5 if weight_kg < 2 else 5 + (weight_kg - 2) * 1.5
    return base * 2 if express else base

print(shipping_cost(1, False))   # 5
print(shipping_cost(4, False))   # 8.0
print(shipping_cost(4, True))    # 16.0
```

## Practice activity

Write `bmi.py` that reads height in metres and weight in kilograms, computes BMI = weight / height squared, and prints the category: underweight (<18.5), normal (18.5-24.9), overweight (25-29.9), obese (30+). Validate that both inputs are greater than zero and print a clear message when they are not.', 25, 103, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'python-programming';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check - Conditionals', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'py-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'In an if / elif / elif / else chain, how many branches execute?', 'single', jsonb_build_array('All branches whose condition is true','Exactly one - the first whose condition is true, otherwise else','Only the else branch','None unless you call them'), 1, '{}'::text[], '{}'::text[], 'Evaluation stops at the first true condition; else runs only if none matched.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which value is FALSY in Python?', 'single', jsonb_build_array('"0"','[0]','[]','-1'), 2, '{}'::text[], '{}'::text[], 'An empty list is falsy. A non-empty string "0", a list containing 0, and -1 are all truthy.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What replaces braces to define a block in Python?', 'single', jsonb_build_array('Semicolons','Indentation','The end keyword','Parentheses'), 1, '{}'::text[], '{}'::text[], 'Python uses consistent indentation (conventionally 4 spaces) to delimit blocks.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l3';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 4 - Loops and Iteration', 'py-l4', 'Repeat work with for and while loops, and control them with break and continue.', 'Choose between for and while, and avoid infinite loops and off-by-one errors.', '## The `for` loop

A `for` loop walks over the items of a sequence:

```python
for city in ["Nairobi", "Lagos", "Cairo"]:
    print(city)
```

`range` generates numbers on demand:

```python
for i in range(5):        # 0,1,2,3,4
    print(i)

for i in range(1, 11):    # 1..10
    print(i, i * i)

for i in range(10, 0, -2):# 10,8,6,4,2
    print(i)
```

`range(start, stop, step)` **excludes** `stop`. This is the classic off-by-one trap: `range(1, 10)` gives 1-9, not 1-10.

## The `while` loop

Use `while` when you do not know the number of repetitions in advance:

```python
balance = 100
months = 0
while balance < 200:
    balance *= 1.05      # 5% growth
    months += 1
print(months, round(balance, 2))
```

Every `while` loop must change something that eventually makes the condition false - otherwise it runs forever.

## `break` and `continue`

```python
for n in range(1, 100):
    if n % 7 == 0 and n % 5 == 0:
        print("First multiple of 35:", n)
        break            # leave the loop entirely

for n in range(1, 11):
    if n % 2 == 0:
        continue         # skip to the next iteration
    print(n)             # 1 3 5 7 9
```

## Accumulator pattern

```python
scores = [88, 74, 91, 60]
total = 0
for s in scores:
    total += s
average = total / len(scores)
print(average)    # 78.25
```

Python has `sum(scores)` built in, but knowing the accumulator pattern lets you build any aggregation.

## Nested loops

```python
for row in range(1, 4):
    line = ""
    for col in range(1, 4):
        line += f"{row * col:4}"
    print(line)
```

## Practice activity

Write `guess.py`: the program picks a secret number with `random.randint(1, 50)`, then repeatedly asks the user to guess. After each guess print "higher", "lower" or "correct". Stop after a correct guess or after 6 attempts, then report the number of attempts used.', 30, 104, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'python-programming';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check - Loops', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'py-l4';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'How many numbers does range(1, 10) produce?', 'single', jsonb_build_array('10','9','11','8'), 1, '{}'::text[], '{}'::text[], 'range excludes the stop value, so it yields 1 through 9 - nine numbers.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l4';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What does continue do inside a loop?', 'single', jsonb_build_array('Exits the loop','Skips the rest of the current iteration and starts the next one','Restarts the loop from the beginning','Pauses execution'), 1, '{}'::text[], '{}'::text[], 'continue jumps to the next iteration; break exits the loop.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l4';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which loop is the right choice when the number of repetitions is unknown up front?', 'single', jsonb_build_array('for','while','range','if'), 1, '{}'::text[], '{}'::text[], 'while repeats until a condition becomes false, which suits an unknown number of iterations.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l4';

INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, 'Module 2 - Data Structures and Functions', 'Lists, dictionaries and reusable functions.', 2 FROM public.courses WHERE slug = 'python-programming';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 5 - Lists, Tuples and Sets', 'py-l5', 'Store collections of values and manipulate them safely.', 'Pick the right collection type and use slicing and comprehensions.', '## Lists

A list is an ordered, mutable sequence.

```python
scores = [88, 74, 91]
scores.append(60)        # [88, 74, 91, 60]
scores[0] = 90           # replace by index
print(len(scores))       # 4
print(scores[-1])        # 60  (last item)
```

**Slicing** takes a sub-list - `list[start:stop]`, stop excluded:

```python
nums = [0, 1, 2, 3, 4, 5]
nums[1:4]    # [1, 2, 3]
nums[:3]     # [0, 1, 2]
nums[::2]    # [0, 2, 4]
nums[::-1]   # reversed copy
```

Useful methods: `append`, `insert`, `remove`, `pop`, `sort`, `reverse`, `count`, `index`.

```python
scores.sort(reverse=True)   # in place, highest first
top3 = sorted(scores)[-3:]  # sorted() returns a NEW list
```

## Tuples - immutable

```python
point = (3, 4)
x, y = point        # unpacking
```

Once created a tuple cannot change. Use tuples for fixed records (a coordinate, an RGB colour) and as dictionary keys.

## Sets - unique, unordered

```python
tags = {"python", "beginner", "python"}
print(tags)             # {''python'', ''beginner''}
print("python" in tags) # True - membership tests are fast
a = {1,2,3}; b = {3,4}
a | b   # union {1,2,3,4}
a & b   # intersection {3}
a - b   # difference {1,2}
```

## Comprehensions

A compact way to build a new list from an existing iterable:

```python
squares = [n * n for n in range(1, 6)]          # [1,4,9,16,25]
passing = [s for s in scores if s >= 70]
```

## Copy vs reference - a common bug

```python
a = [1, 2, 3]
b = a          # b points at the SAME list
b.append(4)
print(a)       # [1, 2, 3, 4]  <- surprising!

c = a.copy()   # or a[:]  -> independent copy
```

## Practice activity

Given `temps = [21, 25, 19, 30, 28, 22, 17]`:
1. Print the highest, lowest and average temperature.
2. Build a list of only the temperatures above the average using a comprehension.
3. Print the three warmest days sorted descending.
4. Produce a set of the unique rounded temperatures in Fahrenheit (`f = c * 9/5 + 32`).', 30, 201, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 2
WHERE c.slug = 'python-programming';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check - Collections', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'py-l5';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What does nums[1:4] return for nums = [0,1,2,3,4,5]?', 'single', jsonb_build_array('[1,2,3,4]','[1,2,3]','[0,1,2,3]','[2,3,4]'), 1, '{}'::text[], '{}'::text[], 'Slices include the start index and exclude the stop index, so indexes 1, 2 and 3.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l5';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'You need a collection of unique values with fast membership tests. Which type?', 'single', jsonb_build_array('list','tuple','set','str'), 2, '{}'::text[], '{}'::text[], 'Sets store unique items and support fast average-time membership checks.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l5';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'After b = a where a is a list, b.append(4). What is a?', 'single', jsonb_build_array('Unchanged - b is a copy','Also changed - both names refer to the same list','An error','Empty'), 1, '{}'::text[], '{}'::text[], 'Assignment binds another name to the same object. Use a.copy() for an independent list.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l5';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 6 - Dictionaries', 'py-l6', 'Model real-world records with key/value pairs.', 'Create, read, update and iterate dictionaries, including nested data.', '## Key/value data

```python
student = {
    "name": "Ada",
    "age": 21,
    "courses": ["python", "algebra"],
}

print(student["name"])          # Ada
student["age"] = 22             # update
student["email"] = "a@x.com"    # add
```

Reading a missing key with `[]` raises `KeyError`. Use `get` with a default instead:

```python
student.get("phone")            # None
student.get("phone", "unknown") # ''unknown''
```

## Iterating

```python
for key in student:                  # keys
    print(key)

for key, value in student.items():   # pairs
    print(key, "->", value)

print(list(student.keys()))
print(list(student.values()))
```

## Counting with a dictionary

```python
text = "the quick brown fox jumps over the lazy dog the end"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts["the"])   # 3
```

## Nested structures

Real data (like an API response) mixes lists and dictionaries:

```python
course = {
  "title": "Intro to Python",
  "modules": [
     {"title": "Basics", "lessons": 4},
     {"title": "Data",   "lessons": 3},
  ],
}
total_lessons = sum(m["lessons"] for m in course["modules"])   # 7
print(course["modules"][0]["title"])                           # Basics
```

## Dictionary comprehension

```python
prices = {"pen": 1.5, "book": 12, "bag": 30}
discounted = {k: round(v * 0.9, 2) for k, v in prices.items()}
```

## Practice activity

Build `gradebook.py` holding a dictionary of student name to a list of scores. Write code that prints, for each student, their average and letter grade, and then prints the class average and the top student. Add a new student at runtime using `input()`.', 25, 202, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 2
WHERE c.slug = 'python-programming';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check - Dictionaries', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'py-l6';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What happens with d[''missing''] when the key does not exist?', 'single', jsonb_build_array('Returns None','Raises KeyError','Creates the key with value None','Returns an empty string'), 1, '{}'::text[], '{}'::text[], 'Square-bracket access raises KeyError; d.get(''missing'') returns None instead.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l6';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which expression iterates keys and values together?', 'single', jsonb_build_array('for k in d:','for v in d.values():','for k, v in d.items():','for k, v in d:'), 2, '{}'::text[], '{}'::text[], '.items() yields (key, value) tuples that can be unpacked in the loop header.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l6';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'counts[word] = counts.get(word, 0) + 1 implements what?', 'single', jsonb_build_array('Sorting words','Counting occurrences safely, including the first one','Removing duplicates','Reversing the text'), 1, '{}'::text[], '{}'::text[], 'get(word, 0) supplies 0 the first time a word is seen, so the increment always works.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l6';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 7 - Functions and Modules', 'py-l7', 'Package logic into reusable, testable functions and split code across modules.', 'Write functions with parameters, defaults and return values, and import them.', '## Defining functions

```python
def average(numbers):
    """Return the arithmetic mean of a list of numbers."""
    if not numbers:
        return 0
    return sum(numbers) / len(numbers)

print(average([88, 74, 91]))   # 84.33...
```

- `def` starts the definition; the indented block is the body.
- The string on the first line is a **docstring** - documentation available via `help(average)`.
- `return` sends a value back. A function with no `return` returns `None`.

## Parameters

```python
def greet(name, greeting="Hello", punctuation="!"):
    return f"{greeting}, {name}{punctuation}"

greet("Ada")                          # ''Hello, Ada!''
greet("Ada", "Habari")                # ''Habari, Ada!''
greet("Ada", punctuation="?")         # keyword argument
```

Default values must come after required parameters. **Never use a mutable default** (`def f(items=[])`) - the same list is shared between calls; use `None` and create it inside.

## Scope

Variables created inside a function are local and disappear when it returns:

```python
def f():
    x = 10        # local
    return x
f()
# print(x) -> NameError
```

Prefer passing values in and returning values out over relying on globals.

## Multiple return values

```python
def min_max(values):
    return min(values), max(values)

low, high = min_max([3, 9, 1])
```

## Modules

Any `.py` file is a module. Put `average` in `stats.py`, then:

```python
import stats
print(stats.average([1, 2, 3]))

from stats import average
print(average([1, 2, 3]))
```

The standard library gives you modules for free:

```python
import math, random, datetime
math.sqrt(144)             # 12.0
random.choice(["a","b"])
datetime.date.today()
```

Guard code that should only run when the file is executed directly:

```python
if __name__ == "__main__":
    print(average([1, 2, 3]))
```

## Practice activity

Refactor your earlier gradebook script into functions: `average(scores)`, `letter_grade(avg)`, `top_student(gradebook)`. Move them into `grades.py`, import them from `main.py`, and add a `__main__` guard that runs a short demo.', 30, 203, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 2
WHERE c.slug = 'python-programming';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check - Functions', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'py-l7';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What does a function return when it has no return statement?', 'single', jsonb_build_array('0','An empty string','None','It raises an error'), 2, '{}'::text[], '{}'::text[], 'Python functions implicitly return None when execution falls off the end.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l7';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why is def f(items=[]) risky?', 'single', jsonb_build_array('Lists cannot be parameters','The same list object is reused across every call, accumulating data','It is a syntax error','It makes the function slower'), 1, '{}'::text[], '{}'::text[], 'Default values are evaluated once at definition time, so a mutable default is shared between calls.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l7';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What is the purpose of if __name__ == ''__main__'':?', 'single', jsonb_build_array('It defines a required entry point','It runs the block only when the file is executed directly, not when imported','It marks the file as a module','It speeds up imports'), 1, '{}'::text[], '{}'::text[], 'When imported, __name__ is the module name, so the guarded demo code does not run.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l7';

INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, 'Module 3 - Working With Real Data', 'Files, errors and a capstone program.', 3 FROM public.courses WHERE slug = 'python-programming';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 8 - Files, Errors and a Capstone Program', 'py-l8', 'Read and write files, handle errors gracefully, and build a complete small program.', 'Write a program that persists data to disk and fails safely on bad input.', '## Reading and writing files

Always use `with`, which closes the file automatically:

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("first line\n")
    f.write("second line\n")

with open("notes.txt", "r", encoding="utf-8") as f:
    for line in f:
        print(line.rstrip())
```

Modes: `"r"` read, `"w"` write (truncates!), `"a"` append, `"x"` create-only.

## CSV

```python
import csv

rows = [["name", "score"], ["Ada", 91], ["Alan", 84]]
with open("scores.csv", "w", newline="", encoding="utf-8") as f:
    csv.writer(f).writerows(rows)

with open("scores.csv", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        print(row["name"], int(row["score"]))
```

## JSON - structured data

```python
import json

data = {"course": "python", "lessons": 8}
with open("course.json", "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)

with open("course.json", encoding="utf-8") as f:
    loaded = json.load(f)
print(loaded["lessons"])   # 8
```

## Handling errors

```python
try:
    age = int(input("Age: "))
except ValueError:
    print("That was not a whole number.")
    age = None
finally:
    print("Done")
```

Catch **specific** exceptions. A bare `except:` hides real bugs. Common ones: `ValueError`, `TypeError`, `KeyError`, `IndexError`, `FileNotFoundError`, `ZeroDivisionError`.

```python
try:
    with open("missing.txt") as f:
        text = f.read()
except FileNotFoundError:
    text = ""
```

You can raise your own:

```python
def withdraw(balance, amount):
    if amount > balance:
        raise ValueError("Insufficient funds")
    return balance - amount
```

## Capstone: a study-log CLI

Build `studylog.py` that stores study sessions in `studylog.json`:

```python
import json, datetime, os

PATH = "studylog.json"

def load():
    if not os.path.exists(PATH):
        return []
    try:
        with open(PATH, encoding="utf-8") as f:
            return json.load(f)
    except json.JSONDecodeError:
        return []

def save(entries):
    with open(PATH, "w", encoding="utf-8") as f:
        json.dump(entries, f, indent=2)

def add(topic, minutes):
    entries = load()
    entries.append({
        "topic": topic,
        "minutes": minutes,
        "date": datetime.date.today().isoformat(),
    })
    save(entries)

def report():
    entries = load()
    total = sum(e["minutes"] for e in entries)
    by_topic = {}
    for e in entries:
        by_topic[e["topic"]] = by_topic.get(e["topic"], 0) + e["minutes"]
    print(f"Total: {total} min across {len(entries)} sessions")
    for topic, mins in sorted(by_topic.items(), key=lambda kv: -kv[1]):
        print(f"  {topic:<15} {mins:>4} min")

if __name__ == "__main__":
    while True:
        choice = input("[a]dd, [r]eport, [q]uit: ").strip().lower()
        if choice == "a":
            topic = input("Topic: ").strip()
            try:
                minutes = int(input("Minutes: "))
            except ValueError:
                print("Minutes must be a whole number."); continue
            add(topic, minutes)
        elif choice == "r":
            report()
        elif choice == "q":
            break
```

## Practice activity

Extend the capstone: add a delete-last-entry command, filter the report to the last 7 days using `datetime.date.fromisoformat`, and write the report to `report.txt`. Confirm the data survives restarting the program - that is real persistence, the same idea behind the progress tracking in this Academy.', 40, 301, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 3
WHERE c.slug = 'python-programming';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Final assessment - Python fundamentals', 75, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'py-l8';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why use with open(...) as f: instead of f = open(...)?', 'single', jsonb_build_array('It is faster','It closes the file automatically, even if an error occurs','It allows writing to read-only files','It is required for CSV files'), 1, '{}'::text[], '{}'::text[], 'The context manager guarantees the file handle is released on both normal and error exits.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l8';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Opening an existing file with mode ''w'' does what?', 'single', jsonb_build_array('Appends to the end','Raises an error','Truncates the file to empty before writing','Opens it read-only'), 2, '{}'::text[], '{}'::text[], '''w'' truncates. Use ''a'' to append and ''x'' to fail if the file already exists.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l8';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which is the better error-handling practice?', 'single', jsonb_build_array('A bare except: around the whole program','Catching specific exceptions like ValueError and FileNotFoundError','Never using try/except','Printing errors only'), 1, '{}'::text[], '{}'::text[], 'Specific handlers deal with expected failures while letting genuine bugs surface.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l8';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'json.dump(data, f) does what?', 'single', jsonb_build_array('Reads JSON from a file into a dict','Writes a Python object to a file as JSON text','Validates a JSON schema','Converts JSON to CSV'), 1, '{}'::text[], '{}'::text[], 'dump writes to a file object; load reads. The s variants work with strings.', 4
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'py-l8';

DELETE FROM public.courses WHERE slug = 'college-algebra';
INSERT INTO public.courses (department_id, title, slug, description, subject, category, level, skills, icon, published, status,
  instructor, instructor_name, content_source, license, source_url, duration, estimated_minutes, objectives, order_index, is_live)
SELECT d.id, 'College Algebra', 'college-algebra', 'Work confidently with expressions, linear and quadratic equations, functions and graphs. Worked examples, practice sets and knowledge checks in every lesson.', 'Mathematics', 'Mathematics', 'Beginner', ARRAY['Algebraic manipulation','Linear equations','Functions','Quadratics','Graphing']::text[],
  'Sigma', true, 'published', 'AI Scholar Academy', 'AI Scholar Academy', 'AI Scholar Original', 'AI Scholar Academy - all rights reserved', NULL,
  '4 hours', 240, ARRAY['Simplify and factor algebraic expressions','Solve linear equations and inequalities','Interpret functions and their graphs','Solve quadratic equations by factoring, completing the square and the formula']::text[], 2, true
FROM public.departments d WHERE d.name = 'Mathematics';

INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, 'Module 1 - Expressions and Linear Equations', 'The language of algebra and solving for one unknown.', 1 FROM public.courses WHERE slug = 'college-algebra';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 1 - Real Numbers and Algebraic Expressions', 'alg-l1', 'Order of operations, properties of real numbers, and simplifying expressions.', 'Simplify algebraic expressions using the order of operations and the distributive property.', '## Real numbers

The real numbers include natural numbers (1, 2, 3...), integers (...-2, -1, 0, 1...), rationals (any ratio a/b with b not zero, e.g. 3/4, -0.25, 2) and irrationals (non-repeating decimals such as the square root of 2, or pi).

## Order of operations (PEMDAS)

1. **P**arentheses
2. **E**xponents
3. **M**ultiplication and **D**ivision, left to right
4. **A**ddition and **S**ubtraction, left to right

Example:

```text
8 + 3 * (6 - 2)^2 / 4
= 8 + 3 * 4^2 / 4      (parentheses)
= 8 + 3 * 16 / 4       (exponent)
= 8 + 48 / 4           (multiply, left to right)
= 8 + 12
= 20
```

## Properties you will use constantly

- Commutative: a + b = b + a, ab = ba
- Associative: (a + b) + c = a + (b + c)
- **Distributive**: a(b + c) = ab + ac
- Identity: a + 0 = a, a * 1 = a
- Inverse: a + (-a) = 0, a * (1/a) = 1 for a not zero

## Combining like terms

Like terms have the same variable raised to the same power.

```text
5x + 3y - 2x + 7y
= (5x - 2x) + (3y + 7y)
= 3x + 10y
```

## Distributing carefully

```text
-3(2x - 5) + 4x
= -6x + 15 + 4x        (note the sign on the second term)
= -2x + 15
```

A frequent error is dropping the sign: -3 * (-5) = +15, not -15.

## Exponent rules

- x^a * x^b = x^(a+b)
- x^a / x^b = x^(a-b)
- (x^a)^b = x^(ab)
- x^0 = 1 (x not zero)
- x^(-a) = 1 / x^a

```text
(2x^3)^2 * x^-1 = 4x^6 * x^-1 = 4x^5
```

## Practice set

Simplify:
1. 4(3a - 2) - 5(a + 1)
2. 12 - 2[3 - (4 - 7)]
3. (3x^2 y)(-2x y^3)
4. (5m^4)^2 / (10m^3)

Answers: 1) 7a - 13  2) 0  3) -6x^3 y^4  4) 2.5m^5', 30, 101, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'college-algebra';

INSERT INTO public.lesson_resources (lesson_id, title, resource_type, url, source, license, attribution, order_index)
SELECT l.id, 'OpenStax - College Algebra 2e (free textbook)', 'reading', 'https://openstax.org/details/books/college-algebra-2e', 'OpenStax', 'CC BY 4.0 / CC BY-NC-SA 4.0 (see the source page)', 'Linked resource published by OpenStax, Rice University. Read on the OpenStax site; not reproduced here.', 1
FROM public.lessons l WHERE l.slug = 'alg-l1';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check - Expressions', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'alg-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Evaluate 8 + 3 * (6 - 2)^2 / 4.', 'single', jsonb_build_array('20','44','56','11'), 0, '{}'::text[], '{}'::text[], 'Parentheses give 4, squared is 16, 3*16 = 48, divided by 4 = 12, plus 8 = 20.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'alg-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Simplify -3(2x - 5) + 4x.', 'single', jsonb_build_array('-2x - 15','-2x + 15','-10x + 15','2x + 15'), 1, '{}'::text[], '{}'::text[], '-3*2x = -6x and -3*(-5) = +15; -6x + 4x = -2x.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'alg-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which equals x^5?', 'single', jsonb_build_array('x^2 * x^3','x^2 + x^3','(x^2)^3','x^7 / x^3'), 0, '{}'::text[], '{}'::text[], 'Multiplying powers of the same base adds exponents: 2 + 3 = 5.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'alg-l1';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 2 - Solving Linear Equations and Inequalities', 'alg-l2', 'Isolate a variable, handle fractions, and solve and graph inequalities.', 'Solve any one-variable linear equation or inequality and check the solution.', '## The balance principle

Whatever you do to one side of an equation you must do to the other. The goal is to isolate the variable.

```text
3x + 7 = 22
3x = 15          (subtract 7 from both sides)
x  = 5           (divide both sides by 3)
```

**Always check:** 3(5) + 7 = 22, correct.

## Variables on both sides

```text
5x - 4 = 2x + 11
3x - 4 = 11        (subtract 2x)
3x = 15            (add 4)
x = 5
```

## Clearing fractions

Multiply through by the least common denominator.

```text
x/2 + x/3 = 5
LCD = 6:  3x + 2x = 30
5x = 30
x = 6
```

## Special cases

- **Identity** (infinitely many solutions): 2(x + 3) = 2x + 6 gives 6 = 6, true for every x.
- **Contradiction** (no solution): x + 1 = x + 4 gives 1 = 4, never true.

## Inequalities

Solve them the same way, with one rule: **multiplying or dividing by a negative number reverses the inequality sign.**

```text
-2x + 3 > 11
-2x > 8
x < -4          (sign flipped)
```

In interval notation the solution is (-infinity, -4). On a number line, an open circle at -4 with an arrow to the left.

## Compound inequalities

```text
-3 <= 2x - 1 < 7
-2 <= 2x < 8      (add 1)
-1 <= x < 4       (divide by 2)
```

Interval: [-1, 4).

## Word problem workflow

1. Name the unknown. 2. Write the equation. 3. Solve. 4. Check against the words.

A phone plan costs $15 per month plus $0.05 per minute. What usage keeps the bill under $40?

```text
15 + 0.05m < 40
0.05m < 25
m < 500 minutes
```

## Practice set

1. 4(x - 2) = 2x + 6
2. (2x + 1)/3 = 5
3. 7 - 3x >= 19
4. A taxi charges $3.50 plus $1.20/km. How far can you travel with $20?

Answers: 1) x = 7  2) x = 7  3) x <= -4  4) 13.75 km', 30, 102, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'college-algebra';

INSERT INTO public.lesson_resources (lesson_id, title, resource_type, url, source, license, attribution, order_index)
SELECT l.id, 'OpenStax - Equations and Inequalities', 'reading', 'https://openstax.org/books/college-algebra-2e/pages/2-introduction-to-equations-and-inequalities', 'OpenStax', 'CC BY 4.0 / CC BY-NC-SA 4.0 (see the source page)', 'Linked resource published by OpenStax, Rice University. Read on the OpenStax site; not reproduced here.', 1
FROM public.lessons l WHERE l.slug = 'alg-l2';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check - Linear equations', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'alg-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Solve 5x - 4 = 2x + 11.', 'single', jsonb_build_array('x = 3','x = 5','x = 7','x = -5'), 1, '{}'::text[], '{}'::text[], 'Subtract 2x giving 3x - 4 = 11; add 4 giving 3x = 15; divide, x = 5.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'alg-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Solving -2x > 8 gives what?', 'single', jsonb_build_array('x > -4','x < -4','x > 4','x < 4'), 1, '{}'::text[], '{}'::text[], 'Dividing both sides by -2 reverses the inequality, giving x < -4.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'alg-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'x + 1 = x + 4 has how many solutions?', 'single', jsonb_build_array('One','Infinitely many','None','Two'), 2, '{}'::text[], '{}'::text[], 'The variable cancels leaving 1 = 4, a contradiction, so there is no solution.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'alg-l2';

INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, 'Module 2 - Functions and Quadratics', 'Functions, graphs and second-degree equations.', 2 FROM public.courses WHERE slug = 'college-algebra';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 3 - Functions and Graphs', 'alg-l3', 'Function notation, domain and range, slope and linear graphs.', 'Interpret and graph linear functions and determine domain and range.', '## What a function is

A function assigns **exactly one** output to each input. Notation:

```text
f(x) = 2x + 3
f(4) = 2(4) + 3 = 11
```

`x` is the input (independent variable), `f(x)` the output.

**Vertical line test:** a graph represents a function if no vertical line crosses it more than once.

## Domain and range

- Domain: all permitted inputs.
- Range: all resulting outputs.

```text
f(x) = 1/(x - 2)     domain: all reals except x = 2
g(x) = sqrt(x - 5)   domain: x >= 5
h(x) = x^2           domain: all reals, range: y >= 0
```

## Linear functions

Slope-intercept form: **y = mx + b**, where m is the slope and b the y-intercept.

Slope between two points:

```text
m = (y2 - y1) / (x2 - x1)
Through (1, 2) and (4, 11):  m = (11 - 2)/(4 - 1) = 3
```

With m = 3 and point (1, 2), use point-slope form:

```text
y - 2 = 3(x - 1)  ->  y = 3x - 1
```

Interpretation: for every 1 unit x increases, y increases by 3; the line crosses the y-axis at -1.

- Parallel lines have equal slopes.
- Perpendicular slopes are negative reciprocals (m and -1/m).

## Reading a graph

For a cost function C(x) = 40 + 12x (a $40 fee plus $12 per hour):
- Intercept 40 = fixed cost.
- Slope 12 = cost per additional hour.
- C(6) = 112 means six hours costs $112.

## Transformations

Starting from f(x):
- f(x) + k shifts up k
- f(x - h) shifts right h
- -f(x) reflects over the x-axis
- a*f(x) stretches vertically by a

## Practice set

1. For f(x) = 3x^2 - x, find f(-2).
2. Find the slope through (-3, 4) and (2, -6).
3. Write the line through (0, 5) perpendicular to y = 2x - 1.
4. State the domain of sqrt(2x - 8).

Answers: 1) 14  2) -2  3) y = -0.5x + 5  4) x >= 4', 30, 201, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 2
WHERE c.slug = 'college-algebra';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check - Functions', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'alg-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'For f(x) = 3x^2 - x, what is f(-2)?', 'single', jsonb_build_array('10','14','-14','11'), 1, '{}'::text[], '{}'::text[], '3(-2)^2 = 12 and -(-2) = +2, so 12 + 2 = 14.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'alg-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'The slope through (-3, 4) and (2, -6) is:', 'single', jsonb_build_array('2','-2','-0.5','10'), 1, '{}'::text[], '{}'::text[], '(-6 - 4) / (2 - (-3)) = -10/5 = -2.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'alg-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which line is perpendicular to y = 2x - 1?', 'single', jsonb_build_array('y = 2x + 5','y = -2x + 5','y = -0.5x + 5','y = 0.5x + 5'), 2, '{}'::text[], '{}'::text[], 'Perpendicular slopes are negative reciprocals; the negative reciprocal of 2 is -0.5.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'alg-l3';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 4 - Quadratic Equations', 'alg-l4', 'Factor, complete the square and apply the quadratic formula.', 'Solve any quadratic equation and interpret its discriminant and graph.', '## Standard form

```text
ax^2 + bx + c = 0     (a not zero)
```

Its graph is a parabola: opening upward when a > 0, downward when a < 0.

## Method 1 - Factoring

Find two numbers that multiply to c and add to b (when a = 1).

```text
x^2 + 7x + 12 = 0
(x + 3)(x + 4) = 0
x = -3 or x = -4
```

Zero-product property: if a product is zero, at least one factor is zero.

Difference of squares: x^2 - 25 = (x - 5)(x + 5).

## Method 2 - Completing the square

```text
x^2 + 6x - 7 = 0
x^2 + 6x = 7
x^2 + 6x + 9 = 7 + 9        (add (6/2)^2 = 9 to both sides)
(x + 3)^2 = 16
x + 3 = +/- 4
x = 1 or x = -7
```

This also produces **vertex form** y = a(x - h)^2 + k, where (h, k) is the vertex.

## Method 3 - The quadratic formula

Always works:

```text
x = (-b +/- sqrt(b^2 - 4ac)) / (2a)
```

For 2x^2 - 4x - 3 = 0:

```text
x = (4 +/- sqrt(16 + 24)) / 4 = (4 +/- sqrt(40))/4, about 2.58 or -0.58
```

## The discriminant b^2 - 4ac

- Positive: two distinct real roots (graph crosses the x-axis twice)
- Zero: one repeated real root (graph touches the axis)
- Negative: no real roots (graph never touches the axis)

## Vertex and axis of symmetry

```text
x_vertex = -b / (2a)
```

For h(t) = -5t^2 + 20t (height in metres of a thrown ball after t seconds):

```text
t = -20 / (2 * -5) = 2 s   ->  h(2) = -5(4) + 40 = 20 m
```

The ball peaks at 20 m after 2 seconds and lands when h = 0, i.e. t = 4 s.

## Practice set

1. Solve x^2 - 5x + 6 = 0 by factoring.
2. Solve x^2 + 4x - 12 = 0 by completing the square.
3. Use the formula on 3x^2 + 2x - 8 = 0.
4. How many real roots does x^2 + x + 5 = 0 have?

Answers: 1) x = 2, 3  2) x = 2, -6  3) x = 4/3, -2  4) none (discriminant = -19)', 35, 202, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 2
WHERE c.slug = 'college-algebra';

INSERT INTO public.lesson_resources (lesson_id, title, resource_type, url, source, license, attribution, order_index)
SELECT l.id, 'OpenStax - Quadratic Equations', 'reading', 'https://openstax.org/books/college-algebra-2e/pages/2-5-quadratic-equations', 'OpenStax', 'CC BY 4.0 / CC BY-NC-SA 4.0 (see the source page)', 'Linked resource published by OpenStax, Rice University. Read on the OpenStax site; not reproduced here.', 1
FROM public.lessons l WHERE l.slug = 'alg-l4';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Final assessment - Algebra', 75, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'alg-l4';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Solve x^2 - 5x + 6 = 0.', 'single', jsonb_build_array('x = 2 or 3','x = -2 or -3','x = 1 or 6','x = 5 or 6'), 0, '{}'::text[], '{}'::text[], 'It factors as (x - 2)(x - 3) = 0, so the roots are 2 and 3.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'alg-l4';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'The discriminant of x^2 + x + 5 is -19. What does that mean?', 'single', jsonb_build_array('Two real roots','One repeated real root','No real roots','The equation is not quadratic'), 2, '{}'::text[], '{}'::text[], 'A negative discriminant means the parabola never crosses the x-axis, so there are no real solutions.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'alg-l4';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'For h(t) = -5t^2 + 20t, when does the maximum occur?', 'single', jsonb_build_array('t = 4','t = 2','t = 20','t = 0'), 1, '{}'::text[], '{}'::text[], 'The vertex is at t = -b/(2a) = -20/(-10) = 2 seconds.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'alg-l4';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Completing the square on x^2 + 6x requires adding:', 'single', jsonb_build_array('3','6','9','36'), 2, '{}'::text[], '{}'::text[], 'Add (b/2)^2 = (6/2)^2 = 9 to form the perfect square (x + 3)^2.', 4
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'alg-l4';

DELETE FROM public.courses WHERE slug = 'introduction-to-business';
INSERT INTO public.courses (department_id, title, slug, description, subject, category, level, skills, icon, published, status,
  instructor, instructor_name, content_source, license, source_url, duration, estimated_minutes, objectives, order_index, is_live)
SELECT d.id, 'Introduction to Business', 'introduction-to-business', 'How businesses create value, choose a legal structure, compete in a market and read their own numbers. Practical, example-driven and assessed.', 'Business', 'Business', 'Beginner', ARRAY['Business models','Market analysis','Financial literacy','Marketing basics']::text[],
  'Briefcase', true, 'published', 'AI Scholar Academy', 'AI Scholar Academy', 'AI Scholar Original', 'AI Scholar Academy - all rights reserved', NULL,
  '3 hours', 180, ARRAY['Explain how a business creates and captures value','Compare legal ownership structures','Analyse a market and a competitive position','Read a basic income statement and compute break-even']::text[], 3, true
FROM public.departments d WHERE d.name = 'Business';

INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, 'Module 1 - How Business Works', 'Value creation, structures and markets.', 1 FROM public.courses WHERE slug = 'introduction-to-business';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 1 - Business, Value and Ownership Structures', 'bus-l1', 'What a business actually does, and the legal forms it can take.', 'Describe a business model and select an appropriate ownership structure.', '## What a business is

A business is an organisation that creates value for customers and captures part of that value as revenue. Three questions define any business:

1. **Who is the customer?**
2. **What problem is solved, and how much is that worth to them?**
3. **How does the business get paid, and does that exceed its costs?**

If the answer to (3) is no, you have a project, not a business.

## The business model, briefly

A business model describes: the value proposition, customer segments, channels, revenue streams, key activities, key resources, partners and cost structure. Two companies in the same industry can have very different models - a software studio selling custom builds (project revenue, high labour cost) versus one selling a subscription product (recurring revenue, high upfront build cost).

## Ownership structures

| Structure | Liability | Taxation | Typical use |
|---|---|---|---|
| Sole proprietorship | Owner personally liable | Personal income | Freelancers, small traders |
| Partnership | Partners liable (unless limited) | Passed to partners | Professional firms |
| Limited company / LLC | Limited to the company | Company-level | Most growing businesses |
| Corporation | Limited | Corporate; possible double taxation | Companies raising outside capital |
| Cooperative | Members | Varies | Member-owned ventures |

**Limited liability** is the key concept: it separates the owner''s personal assets from business debts. It is the main reason founders incorporate before signing significant contracts or hiring.

## Stakeholders

Customers, employees, owners, suppliers, lenders, government and the wider community all have a claim on how the business behaves. Decisions that maximise short-term profit while damaging employees or customers usually destroy value over a longer horizon.

## Worked example

A two-person studio builds websites for $6,000 per project and completes 3 projects a quarter. Revenue is $18,000/quarter. Direct costs (hosting, contractors) are $4,000 and fixed costs (tools, rent) $6,000. Quarterly profit = 18,000 - 10,000 = $8,000. To double profit they can raise price, cut cost, or increase throughput - each has a different risk profile.

## Practice activity

Write a one-page model for a business you would start: customer, problem, value proposition, revenue model, main costs, and the ownership structure you would choose with a one-sentence justification.', 30, 101, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'introduction-to-business';

INSERT INTO public.lesson_resources (lesson_id, title, resource_type, url, source, license, attribution, order_index)
SELECT l.id, 'OpenStax - Introduction to Business (free textbook)', 'reading', 'https://openstax.org/details/books/introduction-business', 'OpenStax', 'CC BY 4.0 / CC BY-NC-SA 4.0 (see the source page)', 'Linked resource published by OpenStax, Rice University. Read on the OpenStax site; not reproduced here.', 1
FROM public.lessons l WHERE l.slug = 'bus-l1';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check - Business fundamentals', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'bus-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What is the main advantage of a limited company over a sole proprietorship?', 'single', jsonb_build_array('It pays no tax','The owner''s personal assets are separated from business debts','It needs no accounting','It is always cheaper to run'), 1, '{}'::text[], '{}'::text[], 'Limited liability shields the owners'' personal assets from the company''s obligations.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bus-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which best describes a business model?', 'single', jsonb_build_array('The company''s logo and branding','How a business creates, delivers and captures value','The legal registration documents','The number of employees'), 1, '{}'::text[], '{}'::text[], 'A business model covers value proposition, customers, channels, revenue and cost structure.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bus-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'A venture serves customers but its costs permanently exceed its revenue. It is:', 'single', jsonb_build_array('A profitable business','Not yet a viable business','A corporation','A cooperative'), 1, '{}'::text[], '{}'::text[], 'Capturing less value than it consumes means the model is not yet viable, whatever its legal form.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bus-l1';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 2 - Markets, Customers and Competition', 'bus-l2', 'Segment a market, position an offer and analyse competitive forces.', 'Produce a simple market and competitor analysis for a product.', '## Supply, demand and price

Price settles where the quantity buyers want equals the quantity sellers offer. If price rises, demand generally falls and supply rises. **Elasticity** measures how sharply demand reacts: staple foods are inelastic (people buy them anyway), luxury travel is elastic.

## Market segmentation

Split a market into groups that behave similarly:

- **Demographic** - age, income, education
- **Geographic** - country, urban/rural
- **Behavioural** - usage frequency, loyalty
- **Needs-based** - the job the customer is hiring the product to do

A small business wins by serving one segment better than a generalist can, not by serving everyone slightly worse.

## Positioning

State it in one sentence: For [segment] who [need], [product] is a [category] that [key benefit], unlike [alternative].

Example: For small firms who lose orders to manual paperwork, OrderFlow is an ordering app that turns messages into tracked orders, unlike generic spreadsheets.

## Porter''s five forces

1. Rivalry among existing competitors
2. Threat of new entrants
3. Bargaining power of buyers
4. Bargaining power of suppliers
5. Threat of substitutes

Low barriers to entry plus powerful buyers usually means thin margins - expect price pressure and plan a differentiator.

## The marketing mix (4 Ps)

- **Product** - features, quality, support
- **Price** - cost-plus, value-based or competitive pricing
- **Place** - how it reaches the customer
- **Promotion** - how customers learn it exists

## Worked example

A cafe near a university: segment one is students needing cheap fast breakfasts; segment two is remote workers needing seats and Wi-Fi for hours. These need different pricing (fast, low-cost items versus a minimum spend for long stays). Rivalry is high and entry barriers low, so differentiation must come from location, speed or atmosphere rather than price alone.

## Practice activity

Choose a real local business. Write: two customer segments, the positioning statement you would use for the stronger one, a five-forces assessment in one line each, and one concrete change to the marketing mix you would make.', 30, 102, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'introduction-to-business';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check - Markets', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'bus-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Demand for a product barely changes when its price rises. Demand is:', 'single', jsonb_build_array('Elastic','Inelastic','Negative','Segmented'), 1, '{}'::text[], '{}'::text[], 'Inelastic demand is insensitive to price, typical of necessities.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bus-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which is NOT one of Porter''s five forces?', 'single', jsonb_build_array('Threat of substitutes','Bargaining power of buyers','Employee satisfaction','Threat of new entrants'), 2, '{}'::text[], '{}'::text[], 'Employee satisfaction matters greatly but is not one of the five competitive forces.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bus-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'The main purpose of segmentation is to:', 'single', jsonb_build_array('Serve every customer identically','Identify groups you can serve distinctly better','Reduce production costs','Set the legal structure'), 1, '{}'::text[], '{}'::text[], 'Segmentation lets a business focus its offer where it can genuinely win.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bus-l2';

INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, 'Module 2 - Money and Management', 'Reading the numbers behind the business.', 2 FROM public.courses WHERE slug = 'introduction-to-business';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 3 - Financial Statements and Break-Even', 'bus-l3', 'Read an income statement and balance sheet, and compute break-even.', 'Interpret the three core statements and calculate a break-even point.', '## The three statements

**Income statement (profit and loss)** - performance over a period:

```text
Revenue                 120,000
- Cost of goods sold    (48,000)
= Gross profit           72,000
- Operating expenses    (50,000)
= Operating profit       22,000
- Interest and tax       (6,000)
= Net profit             16,000
```

**Balance sheet** - position at a moment: Assets = Liabilities + Equity.

**Cash flow statement** - cash actually moving in and out, split into operating, investing and financing. A profitable business can still fail if customers pay in 90 days while salaries are due monthly. Profit is an opinion; cash is a fact.

## Key ratios

- Gross margin = gross profit / revenue = 72,000 / 120,000 = **60%**
- Net margin = 16,000 / 120,000 = about **13.3%**
- Current ratio = current assets / current liabilities (above 1 means short-term bills are covered)

## Fixed vs variable costs

- **Fixed** - rent, salaries, software: unchanged by volume.
- **Variable** - materials, payment fees, per-unit hosting: scale with volume.

## Break-even

```text
Contribution per unit = price - variable cost per unit
Break-even units      = fixed costs / contribution per unit
```

Example: a training course sells at $200; variable cost per student is $50; fixed costs are $9,000.

```text
Contribution = 200 - 50 = 150
Break-even   = 9,000 / 150 = 60 students
```

At 80 students: profit = 80 * 150 - 9,000 = **$3,000**.

Raising price to $250 drops break-even to 45 students - but only if demand holds. This is exactly the trade-off a manager must analyse with real numbers rather than intuition.

## Practice activity

A bakery pays $4,500/month fixed. Each loaf sells for $3.50 with $1.25 of ingredients and packaging.
1. Contribution per loaf?
2. Break-even loaves per month?
3. Profit at 2,500 loaves?
4. If ingredient cost rises to $1.75, what is the new break-even?

Answers: 1) $2.25  2) 2,000  3) $1,125  4) 2,572 loaves (rounded up)', 35, 201, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 2
WHERE c.slug = 'introduction-to-business';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Final assessment - Business', 75, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'bus-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Fixed costs are $9,000, price $200, variable cost $50. Break-even units?', 'single', jsonb_build_array('45','60','180','90'), 1, '{}'::text[], '{}'::text[], 'Contribution is 200 - 50 = 150; 9,000 / 150 = 60 units.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bus-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which statement shows performance over a period rather than position at a point in time?', 'single', jsonb_build_array('Balance sheet','Income statement','Share register','Asset register'), 1, '{}'::text[], '{}'::text[], 'The income statement covers a period; the balance sheet is a snapshot.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bus-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why can a profitable business still fail?', 'single', jsonb_build_array('Profit is taxed','It can run out of cash when receipts arrive later than payments','Profit is not real','Balance sheets are optional'), 1, '{}'::text[], '{}'::text[], 'Timing differences between cash in and cash out cause insolvency even with accounting profit.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bus-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Gross profit 72,000 on revenue 120,000 is a gross margin of:', 'single', jsonb_build_array('13.3%','40%','60%','72%'), 2, '{}'::text[], '{}'::text[], '72,000 / 120,000 = 0.60, i.e. a 60% gross margin.', 4
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bus-l3';

DELETE FROM public.courses WHERE slug = 'introduction-to-biology';
INSERT INTO public.courses (department_id, title, slug, description, subject, category, level, skills, icon, published, status,
  instructor, instructor_name, content_source, license, source_url, duration, estimated_minutes, objectives, order_index, is_live)
SELECT d.id, 'Introduction to Biology', 'introduction-to-biology', 'The scientific method, the chemistry of life, cell structure and how genetic information flows - explained with real examples and assessed with knowledge checks.', 'Science', 'Science', 'Beginner', ARRAY['Scientific method','Cell biology','Genetics','Scientific reasoning']::text[],
  'Leaf', true, 'published', 'AI Scholar Academy', 'AI Scholar Academy', 'AI Scholar Original', 'AI Scholar Academy - all rights reserved', NULL,
  '3 hours', 180, ARRAY['Apply the scientific method to a testable question','Describe the molecules and structures that make cells work','Explain how cells are organised','Trace genetic information from DNA to protein']::text[], 4, true
FROM public.departments d WHERE d.name = 'Science';

INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, 'Module 1 - Life and the Cell', 'How biology is studied and what cells are made of.', 1 FROM public.courses WHERE slug = 'introduction-to-biology';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 1 - The Science of Biology', 'bio-l1', 'How biologists ask and answer questions, and what defines living things.', 'Design a controlled experiment and identify variables.', '## Characteristics of life

Living organisms share: order (cells), sensitivity to stimuli, reproduction, growth and development, regulation/homeostasis, energy processing (metabolism) and adaptation through evolution. A virus lacks independent metabolism, which is why its status as "alive" is debated.

## Levels of organisation

atoms -> molecules -> organelles -> cells -> tissues -> organs -> organ systems -> organisms -> populations -> communities -> ecosystems -> biosphere

## The scientific method

1. **Observation** - leaves on one side of the garden are yellow.
2. **Question** - why are they yellow?
3. **Hypothesis** - a testable, falsifiable statement: those plants receive less nitrogen.
4. **Prediction** - if true, adding nitrogen fertiliser will green them within three weeks.
5. **Experiment** - treat one group, leave a **control** group untreated.
6. **Analysis and conclusion** - compare, then support or reject the hypothesis.

**Variables:** the *independent* variable is what you change (fertiliser), the *dependent* variable is what you measure (leaf colour), and *controlled* variables (water, light, soil, species) are held constant so the comparison is fair.

A hypothesis is never "proved" - it survives testing. A **theory** in science (evolution by natural selection, cell theory) is a well-substantiated explanation supported by extensive evidence, not a guess.

## Reducing bias

Use adequate sample sizes, randomise assignment, and where humans are involved use blind or double-blind designs. Peer review and replication are how the field self-corrects.

## Practice activity

Design an experiment to test whether music affects the growth rate of bean seedlings. Write your hypothesis, independent, dependent and three controlled variables, the control group, and how many plants you would use and why.', 25, 101, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'introduction-to-biology';

INSERT INTO public.lesson_resources (lesson_id, title, resource_type, url, source, license, attribution, order_index)
SELECT l.id, 'OpenStax - Biology 2e (free textbook)', 'reading', 'https://openstax.org/details/books/biology-2e', 'OpenStax', 'CC BY 4.0 / CC BY-NC-SA 4.0 (see the source page)', 'Linked resource published by OpenStax, Rice University. Read on the OpenStax site; not reproduced here.', 1
FROM public.lessons l WHERE l.slug = 'bio-l1';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check - Scientific method', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'bio-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'In an experiment on fertiliser and leaf colour, the independent variable is:', 'single', jsonb_build_array('Leaf colour','The fertiliser applied','Amount of water','The species of plant'), 1, '{}'::text[], '{}'::text[], 'The independent variable is what the experimenter deliberately changes.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bio-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'What is the purpose of a control group?', 'single', jsonb_build_array('To increase the sample size','To provide a baseline for comparison without the treatment','To speed up the experiment','To prove the hypothesis'), 1, '{}'::text[], '{}'::text[], 'Without an untreated baseline you cannot attribute changes to the treatment.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bio-l1';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'In science, a ''theory'' means:', 'single', jsonb_build_array('An untested guess','A well-substantiated explanation supported by extensive evidence','A mathematical proof','An opinion'), 1, '{}'::text[], '{}'::text[], 'Scientific theories are explanatory frameworks backed by large bodies of evidence.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bio-l1';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 2 - Chemistry of Life and Cell Structure', 'bio-l2', 'Water, macromolecules, and the parts of prokaryotic and eukaryotic cells.', 'Match cell structures to their functions and identify the four macromolecule families.', '## Why water matters

Water is polar, so it forms hydrogen bonds. That gives cohesion (water columns rise in plant stems), high specific heat (organisms resist temperature swings), and makes it an excellent solvent for the ions and polar molecules cells depend on. Nonpolar molecules such as lipids are excluded - which is exactly what makes membranes possible.

## The four macromolecules

| Family | Monomer | Example function |
|---|---|---|
| Carbohydrates | Monosaccharide (glucose) | Fast energy; cellulose structure |
| Lipids | Glycerol + fatty acids | Membranes, long-term energy, hormones |
| Proteins | Amino acid (20 kinds) | Enzymes, transport, structure, signalling |
| Nucleic acids | Nucleotide | DNA stores information; RNA carries it |

Protein **shape determines function**. Heat or extreme pH denatures a protein - the chain unfolds and the enzyme stops working, which is why fever is dangerous and why eggs set when cooked.

## Cell theory

All living things are made of cells; the cell is the basic unit of life; all cells come from pre-existing cells.

## Prokaryotic vs eukaryotic

- **Prokaryotic** (bacteria, archaea): no nucleus, no membrane-bound organelles, DNA in a nucleoid, typically 0.1-5 micrometres.
- **Eukaryotic** (plants, animals, fungi, protists): nucleus plus membrane-bound organelles, typically 10-100 micrometres.

## Organelles and their jobs

- **Nucleus** - houses DNA, controls gene expression
- **Ribosomes** - build proteins
- **Rough ER** - protein processing; **Smooth ER** - lipid synthesis, detox
- **Golgi apparatus** - modifies, sorts and ships proteins
- **Mitochondria** - cellular respiration, generates ATP
- **Chloroplasts** (plants) - photosynthesis
- **Lysosomes** - digest waste
- **Cell membrane** - a phospholipid bilayer controlling what enters and leaves
- **Cell wall** (plants, fungi, bacteria) - rigidity and protection

## Transport across the membrane

- Passive: diffusion, osmosis (water), facilitated diffusion - no energy required, moves down a concentration gradient.
- Active: pumps such as the sodium-potassium pump use ATP to move substances against their gradient.

Osmosis in practice: a cell in a hypertonic solution loses water and shrinks; in a hypotonic solution it gains water and may burst - a plant cell''s wall prevents this and produces turgor pressure.

## Practice activity

Draw and label an animal cell and a plant cell side by side. List three structures unique to plant cells and explain each one''s function in one sentence. Then predict what happens to a red blood cell placed in pure water, and explain why.', 35, 102, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'introduction-to-biology';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Knowledge check - Cells', 70, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'bio-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Which structure generates most of a eukaryotic cell''s ATP?', 'single', jsonb_build_array('Golgi apparatus','Mitochondrion','Ribosome','Lysosome'), 1, '{}'::text[], '{}'::text[], 'Mitochondria carry out cellular respiration, producing ATP.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bio-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'A prokaryotic cell is distinguished by:', 'single', jsonb_build_array('Having no DNA','Having no nucleus or membrane-bound organelles','Being larger than eukaryotic cells','Lacking a cell membrane'), 1, '{}'::text[], '{}'::text[], 'Prokaryotes keep their DNA in a nucleoid region with no surrounding membrane.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bio-l2';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'A red blood cell placed in pure water will:', 'single', jsonb_build_array('Shrink','Swell and may burst','Stay the same','Divide'), 1, '{}'::text[], '{}'::text[], 'Water moves by osmosis into the more concentrated cell interior, swelling it; animal cells lack a wall to resist this.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bio-l2';

INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, 'Lesson 3 - Genes: DNA, RNA and Protein', 'bio-l3', 'How genetic information is stored, copied and expressed.', 'Trace the central dogma from DNA through RNA to protein and explain inheritance basics.', '## DNA structure

DNA is a double helix of two antiparallel strands. Each nucleotide has a sugar, a phosphate and one of four bases: adenine (A), thymine (T), cytosine (C), guanine (G). Base pairing is complementary: **A-T** and **C-G**. That complementarity is what makes accurate copying possible.

A strand reading 5''-ATG CGT TAC-3'' pairs with 3''-TAC GCA ATG-5''.

## Replication

Before a cell divides, the helix unwinds and each strand serves as a template for a new partner strand - **semi-conservative** replication, so each daughter molecule keeps one old strand. DNA polymerase builds the new strand and proofreads it; uncorrected errors become mutations.

## The central dogma

```text
DNA --transcription--> mRNA --translation--> protein
```

**Transcription** (in the nucleus): RNA polymerase reads a gene and produces messenger RNA. RNA uses uracil (U) instead of thymine, so DNA TAC transcribes to mRNA AUG.

**Translation** (at the ribosome): mRNA is read in three-base **codons**. Each codon specifies an amino acid; tRNA delivers the matching amino acid. AUG is the start codon (methionine); UAA, UAG and UGA are stop codons. With 64 codons for 20 amino acids, the code is redundant - several codons can specify the same amino acid.

## Mutations

- **Silent** - the codon changes but codes for the same amino acid.
- **Missense** - one amino acid is replaced. Sickle-cell anaemia comes from a single base change altering one amino acid in haemoglobin.
- **Nonsense** - a premature stop codon truncates the protein.
- **Frameshift** - an insertion or deletion shifts the reading frame, usually destroying the protein.

## Inheritance basics

Genes come in alternative forms called **alleles**. A dominant allele masks a recessive one. Cross two heterozygous parents (Aa x Aa) in a Punnett square and you get AA, Aa, Aa, aa - a 3:1 dominant-to-recessive **phenotype** ratio and a 1:2:1 **genotype** ratio. Mendel''s law of segregation says each parent passes on one allele per gene; independent assortment says genes on different chromosomes are inherited independently.

## Practice activity

1. Write the mRNA sequence transcribed from DNA TAC GGA CCT ATT.
2. Using a codon chart, translate the first three codons.
3. Draw a Punnett square for Aa x aa and state the expected phenotype ratio.
4. Explain in two sentences why a frameshift mutation is usually more damaging than a missense mutation.', 35, 103, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = 1
WHERE c.slug = 'introduction-to-biology';

INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, 'Final assessment - Biology', 75, '[]'::jsonb FROM public.lessons l WHERE l.slug = 'bio-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'In DNA, adenine pairs with:', 'single', jsonb_build_array('Guanine','Cytosine','Thymine','Uracil'), 2, '{}'::text[], '{}'::text[], 'A pairs with T in DNA; in RNA, adenine pairs with uracil.', 1
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bio-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'The central dogma describes information flowing:', 'single', jsonb_build_array('Protein -> RNA -> DNA','DNA -> RNA -> protein','RNA -> DNA -> protein','DNA -> protein -> RNA'), 1, '{}'::text[], '{}'::text[], 'DNA is transcribed into mRNA, which is translated into protein.', 2
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bio-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Crossing Aa x Aa gives which phenotype ratio?', 'single', jsonb_build_array('1:1','3:1','1:2:1','9:3:3:1'), 1, '{}'::text[], '{}'::text[], 'Three offspring show the dominant phenotype for every one showing the recessive phenotype.', 3
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bio-l3';

INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, 'Why is a frameshift mutation usually severe?', 'single', jsonb_build_array('It changes one amino acid','It shifts the reading frame so every subsequent codon is misread','It always creates a silent mutation','It only affects non-coding DNA'), 1, '{}'::text[], '{}'::text[], 'Insertions or deletions that are not multiples of three garble every codon downstream.', 4
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = 'bio-l3';
COMMIT;
