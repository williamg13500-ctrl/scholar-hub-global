"""Seeds the AI Foundations program (AI-101, AI-110) with real modules, lessons,
quizzes and assignments. Writes seed_ai_foundations.sql; idempotent per course slug."""
import os

from ai_foundations_content import AI101
from ai_foundations_math import AI110


def q(s):
    if s is None:
        return "NULL"
    return "'" + str(s).replace("'", "''") + "'"


def arr(xs):
    return "ARRAY[" + ",".join(q(x) for x in xs) + "]::text[]"


SQL = []
DEPTS = {
    "Computer Science": "Programming, computing systems and data.",
    "Mathematics": "Algebra, statistics and quantitative reasoning.",
}
for name, desc in DEPTS.items():
    SQL.append(
        f"INSERT INTO public.departments (name, description) SELECT {q(name)}, {q(desc)} "
        f"WHERE NOT EXISTS (SELECT 1 FROM public.departments WHERE name = {q(name)});"
    )


def course(c):
    slug = c["slug"]
    SQL.append(f"""
INSERT INTO public.courses (department_id, title, slug, catalog_code, description, subject, category, level, skills, icon,
  published, status, instructor, instructor_name, content_source, license, source_url, duration, estimated_minutes,
  objectives, order_index, is_live)
SELECT d.id, {q(c['title'])}, {q(slug)}, {q(c['catalog_code'])}, {q(c['description'])}, {q(c['subject'])}, {q(c['subject'])},
  {q(c['level'])}, {arr(c['skills'])}, {q(c['icon'])}, true, 'published', 'Scholars University Faculty',
  'Scholars University Faculty', 'Scholars University Original',
  'Scholars University original courseware - all rights reserved', NULL,
  {q(c['duration'])}, {c['minutes']}, {arr(c['objectives'])}, {c['order']}, true
FROM public.departments d WHERE d.name = {q(c['dept'])};""")

    for mi, mod in enumerate(c["modules"], start=1):
        SQL.append(f"""
INSERT INTO public.modules (course_id, title, description, order_index)
SELECT id, {q(mod['title'])}, {q(mod['description'])}, {mi} FROM public.courses WHERE slug = {q(slug)};""")
        for li, l in enumerate(mod["lessons"], start=1):
            order = mi * 100 + li
            SQL.append(f"""
INSERT INTO public.lessons (course_id, module_id, title, slug, description, objective, content, estimated_minutes,
  order_index, is_published, resources)
SELECT c.id, m.id, {q(l['title'])}, {q(l['slug'])}, {q(l['description'])}, {q(l['objective'])}, {q(l['content'])},
  {l['minutes']}, {order}, true, '[]'::jsonb
FROM public.courses c JOIN public.modules m ON m.course_id = c.id AND m.order_index = {mi}
WHERE c.slug = {q(slug)};""")
            quiz = l["quiz"]
            SQL.append(f"""
INSERT INTO public.quizzes (lesson_id, title, passing_score, questions)
SELECT l.id, {q(quiz['title'])}, {quiz.get('pass', 70)}, '[]'::jsonb FROM public.lessons l WHERE l.slug = {q(l['slug'])};""")
            for qi, qq in enumerate(quiz["questions"], start=1):
                opts = "jsonb_build_array(" + ",".join(q(o) for o in qq["options"]) + ")"
                SQL.append(f"""
INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, question_type, options, correct_answer,
  correct_answers, accepted_answers, explanation, order_index)
SELECT l.id, z.id, {q(qq['q'])}, 'single', {opts}, {qq['a']}, '{{}}'::integer[], '{{}}'::text[], {q(qq['e'])}, {qi}
FROM public.lessons l JOIN public.quizzes z ON z.lesson_id = l.id WHERE l.slug = {q(l['slug'])};""")

    for a in c.get("assignments", []):
        SQL.append(f"""
INSERT INTO public.assignments (course_id, title, description, objective, instructions, requirements, skills,
  max_points, published, order_index)
SELECT id, {q(a['title'])}, {q(a['objective'])}, {q(a['objective'])}, {q(a['instructions'])},
  {arr(a['requirements'])}, {arr(a['skills'])}, {a['points']}, true, {a['order']}
FROM public.courses WHERE slug = {q(c['slug'])};""")


if __name__ == "__main__":
    for c in (AI101, AI110):
        course(c)
    sql = "BEGIN;\n" + "\n".join(SQL) + "\nCOMMIT;\n"
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "seed_ai_foundations.sql")
    open(out, "w").write(sql)
    print("wrote", out, len(sql), "bytes")
