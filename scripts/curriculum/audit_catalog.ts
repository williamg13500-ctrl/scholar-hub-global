import { allCourses, allPrograms, allSchools, departments, interdisciplinaryAsPrograms } from "../../src/data/catalog";
import { allUniCourses } from "../../src/data/university";
import { courses as academyCourses } from "../../src/data/academy";
import { prerequisiteCycles } from "../../src/lib/curriculum";

const programs = [...allPrograms, ...interdisciplinaryAsPrograms];
const known = new Set(allCourses.map((c) => c.code));
const duplicates = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) !== i);
const missing = programs.flatMap((p) => p.courses.filter((code) => !known.has(code)).map((code) => ({ program: p.slug, code })));
const excludedPrerequisites = programs.map((p) => {
  const included = new Set(p.courses);
  const external = new Set<string>();
  const visit = (code: string, seen = new Set<string>()) => {
    if (seen.has(code)) return;
    seen.add(code);
    for (const prereq of allCourses.find((c) => c.code === code)?.prerequisites ?? []) {
      if (!included.has(prereq)) external.add(prereq);
      visit(prereq, seen);
    }
  };
  p.courses.forEach((code) => visit(code));
  return { program: p.slug, requiredPriorLearningOutsideSequence: [...external].sort() };
}).filter((p) => p.requiredPriorLearningOutsideSequence.length);
const report = {
  date: "2026-11-29", scope: "Source catalog structure, not proof of delivered curricula or institutional authority",
  inventory: { schools: allSchools.length, departments: departments.length, programs: programs.length, courses: allCourses.length },
  duplicateCodes: duplicates(allCourses.map((c) => c.code)), duplicateDepartmentSlugs: duplicates(departments.map((d) => d.slug)),
  duplicateCourseKeys: duplicates(allCourses.map((c) => c.key)),
  prerequisiteCycles: prerequisiteCycles(allCourses),
  missingProgramCourses: missing,
  missingPrerequisiteCourses: allCourses.flatMap((c) => c.prerequisites.filter((code) => !known.has(code)).map((code) => ({ course: c.code, code }))),
  departmentOrphans: allCourses.filter((c) => !c.departmentSlug).map((c) => c.code),
  programsWithoutCoreOrSpecializationMembership: allCourses.filter((c) => !programs.some((p) => p.courses.includes(c.code) || p.specializations?.some((s) => s.courses.includes(c.code)))).map((c) => c.code),
  sharedCodeDefinitionsNeedingReview: academyCourses.filter((c) => allUniCourses.some((u) => u.code === c.code)).map((c) => {
    const u = allUniCourses.find((u) => u.code === c.code);
    return { code: c.code, academyTitle: c.title, departmentTitle: u?.title, policy: "Merged catalog identity; not proof of equivalent scope. No automatic recoding." };
  }),
  requiredPriorLearningGaps: excludedPrerequisites,
  hierarchy: allSchools.map((s) => ({ school: s.slug, departments: departments.filter((d) => d.schoolSlug === s.slug).map((d) => ({ department: d.slug, programs: programs.filter((p) => p.departmentSlug === d.slug).map((p) => ({ slug: p.slug, courses: p.courses })), courses: allCourses.filter((c) => c.departmentSlug === d.slug).map((c) => c.code) })) })),
};
console.log(JSON.stringify(report, null, 2));
