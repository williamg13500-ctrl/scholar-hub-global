import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

interface Question { q: string; options: string[]; a: number; e: string }
interface SeedCourse { catalog_code: string; modules: { lessons: { slug: string; quiz: { questions: Question[] } }[] }[] }
const courses: SeedCourse[] = JSON.parse(execFileSync("python3", ["-c", `
import sys,json
sys.path.insert(0,'scripts/academy-seed')
from ai_foundations_content import AI101
from ai_foundations_math import AI110
print(json.dumps([AI101,AI110]))
`], { encoding: "utf8", env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" } }));

describe("source-only assessment proposal", () => {
  it("sentinel replacement reports one missing reading without removing rows", () => {
    const result = JSON.parse(execFileSync("python3", ["-c", `
import sys,json
sys.path.insert(0,'scripts/academy-seed')
from ai_foundations_content import AI101
lesson=next(l for m in AI101['modules'] for l in m['lessons'] if l['slug']=='ai101-l6')
snippet=lesson['content'].split('## Worked example')[1].split('\\x60\\x60\\x60python')[1].split('\\x60\\x60\\x60')[0]
import numpy as np,contextlib,io
ns={'np':np}
with contextlib.redirect_stdout(io.StringIO()): exec(snippet,ns)
print(json.dumps({'missing':int(ns['missing'].sum()),'rows':int(ns['temps'].size),'marked':int(np.isnan(ns['temps']).sum())}))
`], { encoding: "utf8", env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" } }));
    expect(result).toEqual({ missing: 1, rows: 4, marked: 1 });
  });
  it.each(courses)("$catalog_code retains 36 valid questions across 12 lessons with varied answer positions", (course) => {
    const lessons = course.modules.flatMap((m) => m.lessons);
    expect(lessons).toHaveLength(12);
    const questions = lessons.flatMap((l) => l.quiz.questions);
    expect(questions).toHaveLength(36);
    const counts = [0, 0, 0, 0];
    for (const question of questions) {
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options).size).toBe(4);
      expect(question.a).toBeGreaterThanOrEqual(0);
      expect(question.a).toBeLessThan(4);
      expect(question.e.length).toBeGreaterThan(20);
      counts[question.a]++;
    }
    expect(Math.min(...counts)).toBeGreaterThan(0);
    expect(Math.max(...counts)).toBeLessThanOrEqual(14);
  });
  it("rotating options retains the intended answer for every input position", () => {
    const result = JSON.parse(execFileSync("python3", ["-c", `
import sys,json
sys.path.insert(0,'scripts/academy-seed')
from ai_foundations_content import Q
qs=[{'q':str(i),'options':['a','b','c','d'],'a':i,'e':'feedback'} for i in range(4)]
out=Q('test',qs)['questions']
print(json.dumps([q['options'][q['a']] for q in out]))
`], { encoding: "utf8", env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" } }));
    expect(result).toEqual(["a", "b", "c", "d"]);
  });
  it("PCA question keys the scale-choice explanation, not mandatory standardisation", () => {
    const question = courses[1].modules.flatMap((m) => m.lessons).find((l) => l.slug === "ai110-l4")?.quiz.questions[2];
    expect(question?.options[question.a]).toBe("To prevent a large measurement scale from dominating variance when equal weighting is intended");
  });
});