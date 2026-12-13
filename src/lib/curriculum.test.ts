import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import source from "../../supabase/functions/curriculum-review/ai-foundations-review.json";
import { allCourses, allPrograms, allSchools, departments, getCourseByKey, getProgramBySlug, interdisciplinaryAsPrograms } from "@/data/catalog";
import { academicOwnership, academicProgramOwnership } from "@/data/academicOwnership";
import { prerequisiteCycles, requiredPriorLearning, validateCurriculum, type CurriculumPackage } from "./curriculum";

const data = source as CurriculumPackage;
const root = resolve(__dirname, "../..");
const instructor = JSON.parse(readFileSync(resolve(root, "curricula/ai-foundations/v1/instructor-edition.json"), "utf8"));

describe("institutional curriculum relationships", () => {
  it("preserves 185 unique courses with valid schools, departments, prerequisites and public mappings", () => {
    expect(allCourses).toHaveLength(185);
    expect(new Set(allCourses.map((c) => c.code)).size).toBe(185);
    expect(new Set(allCourses.map((c) => c.key)).size).toBe(185);
    expect(new Set(departments.map((d) => d.slug)).size).toBe(departments.length);
    expect(new Set(allSchools.map((s) => s.slug)).size).toBe(allSchools.length);
    for (const course of allCourses) {
      expect(departments.some((d) => d.slug === course.departmentSlug)).toBe(true);
      expect(allSchools.some((s) => s.slug === course.schoolSlug)).toBe(true);
      expect(getCourseByKey(course.key)?.code).toBe(course.code);
      for (const prereq of course.prerequisites) expect(getCourseByKey(prereq)).toBeDefined();
    }
    expect(prerequisiteCycles(allCourses)).toEqual([]);
  });
  it("no required course or program owner is missing, and no course is absent from every program", () => {
    const programs = [...allPrograms, ...interdisciplinaryAsPrograms];
    expect(new Set(programs.map((p) => p.slug)).size).toBe(programs.length);
    for (const program of programs) {
      expect(getProgramBySlug(program.slug)).toBeDefined();
      for (const code of program.courses) expect(getCourseByKey(code)).toBeDefined();
      if (program.kind !== "interdisciplinary") expect(departments.some((d) => d.slug === program.departmentSlug)).toBe(true);
    }
    for (const course of allCourses) expect(programs.some((p) => p.courses.includes(course.code) || p.specializations?.some((s) => s.courses.includes(course.code)))).toBe(true);
    for (const code of Object.keys(academicOwnership)) expect(getCourseByKey(code)).toBeDefined();
    for (const slug of Object.keys(academicProgramOwnership)) expect(getProgramBySlug(slug)).toBeDefined();
  });
  it("detects prerequisite cycles and includes omitted transitive prerequisites", () => {
    expect(prerequisiteCycles([{ code: "A", prerequisites: ["B"] }, { code: "B", prerequisites: ["A"] }])).toEqual(["A"]);
    expect(requiredPriorLearning(["AIML-101", "AIML-310"], allCourses)).toEqual(["AIML-210", "AIML-220"]);
  });
});

describe("proposed teachable program", () => {
  it("has a coherent three-course sequence, 42 lessons, six assessments and complete outcome coverage", () => {
    expect(validateCurriculum(data)).toEqual([]);
    expect(data.program.stages.flatMap((s) => s.codes)).toEqual(["AI-101", "AI-110", "AI-201"]);
    expect(data.courses.map((c) => c.modules.flatMap((m) => m.lessons).length)).toEqual([12, 12, 18]);
    expect(data.courses.reduce((sum, c) => sum + c.assessments.length, 0)).toBe(6);
    expect(data.courses.every((c) => c.facultyAssignment === null)).toBe(true);
    for (const c of data.courses) expect(getCourseByKey(c.key)?.code).toBe(c.code);
  });
  it("rejects orphan, duplicate, missing, unassessed and workload-invalid content", () => {
    const bad = structuredClone(data);
    bad.courses[0].key = bad.courses[1].key;
    bad.program.stages[0].codes = ["MISSING"];
    bad.courses[0].outcomes.push({ id: "uncovered", text: "Uncovered outcome" });
    bad.courses[0].modules[0].lessons[0].readingIds.push("missing-reading");
    bad.courses[0].assessments[0].rubric[0].points++;
    bad.courses[0].workload.guidedMinutes++;
    const errors = validateCurriculum(bad);
    expect(errors).toContain("Duplicate course key");
    expect(errors).toContain("Missing scheduled course MISSING");
    expect(errors).toContain("Orphan course AI-101");
    expect(errors).toContain("Untaught uncovered");
    expect(errors).toContain("Unassessed uncovered");
    expect(errors).toContain("Unknown reading missing-reading");
    expect(errors).toContain("Rubric sum AI-101-a1");
    expect(errors).toContain("Guided workload mismatch AI-101");
  });
  it("keeps instructor answers and production quiz options out of the served edition", () => {
    const serialized = JSON.stringify(source);
    expect(serialized).not.toContain('"answerKey"');
    expect(serialized).not.toContain('"questions"');
    expect(serialized).not.toContain('"entryDiagnostic"');
    for (const course of instructor.courses) {
      for (const a of course.assessments) expect(a.answerKey.length).toBeGreaterThan(100);
      for (const lesson of course.modules.flatMap((m: { lessons: unknown[] }) => m.lessons)) {
        expect(lesson.questions.length).toBeGreaterThan(0);
        for (const q of lesson.questions) {
          expect(q.a).toBeGreaterThanOrEqual(0);
          expect(q.a).toBeLessThan(q.options.length);
          expect(new Set(q.options).size).toBe(q.options.length);
          expect(q.e.length).toBeGreaterThan(20);
        }
      }
    }
  });
  it("numerically verifies the authored synthetic baseline, pipeline and inference contract", () => {
    const result = JSON.parse(execFileSync("python3", ["-c", `
import json,re,numpy as np
data=json.load(open('curricula/ai-foundations/v1/instructor-edition.json'))
ls=[l for c in data['courses'] if c['code']=='AI-201' for m in c['modules'] for l in m['lessons']]
ns={}
import contextlib,io
with contextlib.redirect_stdout(io.StringIO()):
 exec(re.search(r'\x60\x60\x60python\\n(.*?)\x60\x60\x60',next(l['content'] for l in ls if l['id']=='ai201-l15'),re.S).group(1),ns)
 assert ns['pred'].shape==(20,) and ns['baseline'].shape==(20,)
 assert ns['mse'] < ns['base_mse']
 exec(re.search(r'\x60\x60\x60python\\n(.*?)\x60\x60\x60',next(l['content'] for l in ls if l['id']=='ai201-l7'),re.S).group(1),ns)
 exec(re.search(r'\x60\x60\x60python\\n(.*?)\x60\x60\x60',next(l['content'] for l in ls if l['id']=='ai201-l12'),re.S).group(1),ns)
 assert len(ns['predict_rows'](ns['model'],[[3.]])['predictions'])==1
 failures=0
 for bad in ([[1.,2.]],[[float('inf')]],['bad']):
  try: ns['predict_rows'](ns['model'],bad)
  except ValueError: failures+=1
 print('',end='')
print(json.dumps({'shape':list(ns['pred'].shape),'mse':float(ns['mse']),'baseline':float(ns['base_mse']),'rejected':failures}))
`], { cwd: root, encoding: "utf8", env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" } }));
    expect(result.shape).toEqual([20]);
    expect(result.mse).toBeLessThan(result.baseline);
    expect(result.rejected).toBe(3);
  }, 20_000); // Scientific-library startup can exceed the UI-test default on the sandbox.
});