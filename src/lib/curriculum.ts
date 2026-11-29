export interface CurriculumOutcome { id: string; text: string }
export interface CurriculumLesson {
  id: string; title: string; objective?: string; outcome?: string; outcomes: string[];
  content: string; minutes: number; practiceMinutes: number; week: number;
  readingIds: string[]; assessmentIds: string[];
}
export interface CurriculumAssessment {
  id: string; title: string; status: string; outcomes: string[]; maxPoints: number;
  instructions: string; feedback: string;
  rubric: { id: string; label: string; points: number; descriptors: { strong: string; developing: string; insufficient: string } }[];
}
export interface CurriculumCourse {
  code: string; key: string; title: string; level: string; departmentSlug: string;
  status: string; teachingOrigin: string; facultyAssignment: null; prerequisites: string[];
  readiness: string[]; outcomes: CurriculumOutcome[];
  modules: { id: string; title: string; sequence: number; lessons: CurriculumLesson[] }[];
  workload: { guidedMinutes: number; practiceMinutes: number; assessmentMinutes: number; basis: string };
  assessments: CurriculumAssessment[]; nextCourses: string[];
}
export interface CurriculumPackage {
  version: string; institution: string; status: string; facultyAssignment: null;
  program: {
    slug: string; title: string; ownerDepartment: string; schoolSlug: string;
    supportingDepartments: string[]; award: string; rationale: string; scheduleNote: string; progressionPolicy: string;
    stages: { id: string; year: number; level: string; semester: number; weeks: number; codes: string[] }[];
  };
  readings: { id: string; title: string; url: string; publisher: string; terms: string; checkedAt: string; verification: string }[];
  courses: CurriculumCourse[]; reviewRequired: string[];
}

export function prerequisiteCycles(courses: { code: string; prerequisites: string[] }[]): string[] {
  const byCode = new Map(courses.map((c) => [c.code, c]));
  const active = new Set<string>();
  const done = new Set<string>();
  const cycles: string[] = [];
  const visit = (code: string) => {
    if (active.has(code)) { cycles.push(code); return; }
    if (done.has(code)) return;
    active.add(code);
    for (const prereq of byCode.get(code)?.prerequisites ?? []) visit(prereq);
    active.delete(code); done.add(code);
  };
  courses.forEach((c) => visit(c.code));
  return cycles;
}

export function requiredPriorLearning(codes: string[], courses: { code: string; prerequisites: string[] }[]): string[] {
  const included = new Set(codes);
  const prior = new Set<string>();
  const visited = new Set<string>();
  const visit = (code: string) => {
    if (visited.has(code)) return;
    visited.add(code);
    for (const prereq of courses.find((c) => c.code === code)?.prerequisites ?? []) {
      if (!included.has(prereq)) prior.add(prereq);
      visit(prereq);
    }
  };
  codes.forEach(visit);
  return [...prior].sort();
}

/** Validate source content separately from delivery/award eligibility. */
export function validateCurriculum(data: CurriculumPackage): string[] {
  const errors: string[] = [];
  const unique = (ids: string[], label: string) => { if (new Set(ids).size !== ids.length) errors.push(`Duplicate ${label}`); };
  unique(data.courses.map((c) => c.code), "course code");
  unique(data.courses.map((c) => c.key), "course key");
  unique(data.readings.map((r) => r.id), "reading");
  const codes = new Set(data.courses.map((c) => c.code));
  const readings = new Set(data.readings.map((r) => r.id));
  const scheduled: string[] = [];
  for (const stage of data.program.stages) for (const code of stage.codes) {
    const course = data.courses.find((c) => c.code === code);
    if (!course) errors.push(`Missing scheduled course ${code}`);
    for (const prereq of course?.prerequisites ?? []) if (!scheduled.includes(prereq)) errors.push(`Prerequisite ${prereq} not earlier than ${code}`);
    scheduled.push(code);
  }
  unique(scheduled, "scheduled course");
  for (const c of data.courses) {
    if (!scheduled.includes(c.code)) errors.push(`Orphan course ${c.code}`);
    for (const prereq of c.prerequisites) if (!codes.has(prereq)) errors.push(`Missing prerequisite ${prereq}`);
    const outcomes = new Set(c.outcomes.map((o) => o.id));
    const assessments = new Set(c.assessments.map((a) => a.id));
    const lessons = c.modules.flatMap((m) => m.lessons);
    unique(lessons.map((l) => l.id), `${c.code} lesson`);
    unique(c.outcomes.map((o) => o.id), `${c.code} outcome`);
    unique(c.assessments.map((a) => a.id), `${c.code} assessment`);
    if (!lessons.length || !c.assessments.length || !c.outcomes.length) errors.push(`Empty teaching ${c.code}`);
    for (const l of lessons) {
      if (l.content.length < 1000 || !(l.objective || l.outcome) || !l.outcomes.length || !l.assessmentIds.length) errors.push(`Incomplete lesson ${l.id}`);
      for (const outcome of l.outcomes) if (!outcomes.has(outcome)) errors.push(`Unknown outcome ${outcome}`);
      for (const id of l.assessmentIds) if (!assessments.has(id)) errors.push(`Unknown assessment ${id}`);
      for (const id of l.readingIds) if (!readings.has(id)) errors.push(`Unknown reading ${id}`);
    }
    for (const outcome of outcomes) {
      if (!lessons.some((l) => l.outcomes.includes(outcome))) errors.push(`Untaught ${outcome}`);
      if (!c.assessments.some((a) => a.outcomes.includes(outcome))) errors.push(`Unassessed ${outcome}`);
    }
    if (lessons.reduce((sum, l) => sum + l.minutes, 0) !== c.workload.guidedMinutes) errors.push(`Guided workload mismatch ${c.code}`);
    if (lessons.reduce((sum, l) => sum + l.practiceMinutes, 0) !== c.workload.practiceMinutes) errors.push(`Practice workload mismatch ${c.code}`);
    for (const a of c.assessments) {
      if (a.rubric.reduce((sum, r) => sum + r.points, 0) !== a.maxPoints) errors.push(`Rubric sum ${a.id}`);
      for (const id of a.outcomes) if (!outcomes.has(id)) errors.push(`Unknown assessed outcome ${id}`);
    }
  }
  errors.push(...prerequisiteCycles(data.courses).map((code) => `Cycle ${code}`));
  return errors;
}