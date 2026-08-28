"""Generates SQL that seeds the Academy catalog from content.py, then writes seed.sql."""
import os

def q(s):
    if s is None:
        return "NULL"
    return "'" + s.replace("'", "''") + "'"

def arr(xs):
    return "ARRAY[" + ",".join(q(x) for x in xs) + "]::text[]"

SQL = []
DEPTS = {
    "Computer Science": "Programming, computing systems and data.",
    "Mathematics": "Algebra, statistics and quantitative reasoning.",
    "Business": "Management, operations and entrepreneurship.",
    "Science": "Biology, physics and the scientific method.",
}
for name, desc in DEPTS.items():
    SQL.append(
        f"INSERT INTO public.departments (name, description) SELECT {q(name)}, {q(desc)} "
        f"WHERE NOT EXISTS (SELECT 1 FROM public.departments WHERE name = {q(name)});"
    )

def course(c):
    slug = c["slug"]
    SQL.append(f"""
INSERT INTO public.courses (department_id, title, slug, description, subject, category, level, skills, icon, published, status,
  instructor, instructor_name, content_source, license, source_url, duration, estimated_minutes, objectives, order_index, is_live)
SELECT d.id, {q(c['title'])}, {q(slug)}, {q(c['description'])}, {q(c['subject'])}, {q(c['subject'])}, {q(c['level'])}, {arr(c['skills'])},
  {q(c['icon'])}, true, 'published', 'AI Scholar Academy', 'AI Scholar Academy', 'AI Scholar Original', 'AI Scholar Academy - all rights reserved', NULL,
  {q(c['duration'])}, {c['minutes']}, {arr(c['objectives'])}, {c['order']}, true
FROM public.departments d WHERE d.name = {q(c['dept'])};""")
    for mi, m in enumerate(c["modules"], start=1):
        SQL.append(f"""
INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, {q(m['title'])}, {q(m['description'])}, {mi} FROM public.courses WHERE slug = {q(slug)};""")
        for li, l in enumerate(m["lessons"], start=1):
            order = mi * 100 + li
            SQL.append(f"""
INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes, order_index, is_published, resources)
SELECT c.id, m.id, {q(l['title'])}, {q(l['slug'])}, {q(l['description'])}, {q(l['objective'])}, {q(l['content'])}, {l['minutes']}, {order}, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = {mi}
WHERE c.slug = {q(slug)};""")
            for ri, r in enumerate(l.get("resources", []), start=1):
                SQL.append(f"""
INSERT INTO public.lesson_resources (lesson_id, title, resource_type, url, source, license, attribution, order_index)
SELECT l.id, {q(r['title'])}, {q(r['type'])}, {q(r['url'])}, {q(r['source'])}, {q(r['license'])}, {q(r['attribution'])}, {ri}
FROM public.lessons l WHERE l.slug = {q(l['slug'])};""")
            quiz = l["quiz"]
            SQL.append(f"""
INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, {q(quiz['title'])}, {quiz.get('pass', 70)}, '[]'::jsonb FROM public.lessons l WHERE l.slug = {q(l['slug'])};""")
            for qi, qq in enumerate(quiz["questions"], start=1):
                opts = "jsonb_build_array(" + ",".join(q(o) for o in qq["options"]) + ")"
                SQL.append(f"""
INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer, correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, {q(qq['q'])}, 'single', {opts}, {qq['a']}, '{{}}'::integer[], '{{}}'::text[], {q(qq['e'])}, {qi}
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = {q(l['slug'])};""")

from content import COURSES  # noqa: E402

import subprocess
existing = subprocess.run(["psql", "-t", "-A", "-c", "select slug from public.courses"],
                          capture_output=True, text=True).stdout.split()
for c in COURSES:
    if c["slug"] in existing:
        print("skipping existing course", c["slug"])
        continue
    course(c)

sql = "BEGIN;\n" + "\n".join(SQL) + "\nCOMMIT;\n"
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "seed.sql")
open(out, "w").write(sql)
print("wrote", out, len(sql), "bytes")
