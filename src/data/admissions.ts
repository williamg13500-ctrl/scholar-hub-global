import { programs, getCourseByCode, type Program } from "@/data/academy";

/** Every course code in a program's pathway, in sequence and de-duplicated. */
export const programCourseCodes = (program: Program): string[] => {
  const seen = new Set<string>();
  const codes: string[] = [];
  program.pathway.forEach((stage) =>
    stage.courses.forEach((code) => {
      if (!seen.has(code)) {
        seen.add(code);
        codes.push(code);
      }
    }),
  );
  return codes;
};

/** Catalog slugs for a program's courses — used to create real enrolments on acceptance. */
export const programCourseSlugs = (programSlug: string): string[] => {
  const program = programs.find((p) => p.slug === programSlug);
  if (!program) return [];
  return programCourseCodes(program)
    .map((code) => getCourseByCode(code)?.slug)
    .filter((s): s is string => !!s);
};

export const admissionsPrograms = programs;
