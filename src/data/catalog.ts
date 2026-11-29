/**
 * Unified catalog layer for the public university site.
 *
 * `academy.ts` holds structured public syllabi (not proof of delivered teaching);
 * `university.ts` holds the wider department-level catalog.
 * This module merges both into one shape so directory and detail pages can
 * render, filter and link consistently without knowing which source a record
 * came from.
 */

import {
  schools as coreSchools,
  courses as writtenCourses,
  programs as writtenPrograms,
  levels,
  type Level,
  type CatalogCourse,
  type Program as WrittenProgram,
} from "./academy";
import {
  extraSchools,
  departments,
  allUniCourses,
  allDeptPrograms,
  interdisciplinaryPrograms,
  departmentOfCourse,
  type UniCourse,
  type Department,
} from "./university";
import { academicOwnership, academicProgramOwnership } from "./academicOwnership";

export type { Level, Department };
export { levels, departments, interdisciplinaryPrograms };

export interface UnifiedSchool {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  focus: string[];
}

export interface UnifiedCourse {
  /** URL segment: the written slug when one exists, otherwise the lowercased code. */
  key: string;
  code: string;
  title: string;
  level: Level;
  summary: string;
  skills: string[];
  prerequisites: string[];
  credits?: number;
  hours: number;
  schoolSlug: string;
  departmentSlug?: string;
  programSlug?: string;
  tags: string[];
  /** Structured syllabus only; live availability must be checked against published teaching. */
  written: boolean;
  writtenCourse?: CatalogCourse;
}

export interface UnifiedProgram {
  slug: string;
  name: string;
  level: Level;
  duration: string;
  summary: string;
  outcomes: string[];
  /** Course codes in sequence. */
  courses: string[];
  schoolSlug?: string;
  departmentSlug?: string;
  departments?: string[];
  kind: "written" | "department" | "interdisciplinary";
  written?: WrittenProgram;
  specializations?: { name: string; summary: string; courses: string[] }[];
}

export const allSchools: UnifiedSchool[] = [...coreSchools, ...extraSchools].map((s) => ({
  slug: s.slug,
  name: s.name,
  tagline: s.tagline,
  description: s.description,
  focus: s.focus,
}));

export const getSchoolBySlug = (slug: string) => allSchools.find((s) => s.slug === slug);

const fromWritten = (c: CatalogCourse): UnifiedCourse => ({
  key: c.slug,
  code: c.code,
  title: c.title,
  level: c.level,
  summary: c.summary,
  skills: c.skills,
  prerequisites: c.prerequisites,
  hours: c.hours,
  schoolSlug: c.schoolSlug,
  programSlug: c.programSlug,
  departmentSlug: departmentOfCourse(c.code)?.slug ?? academicOwnership[c.code],
  tags: [],
  written: true,
  writtenCourse: c,
});

const fromUni = (c: UniCourse): UnifiedCourse => {
  const dept = departmentOfCourse(c.code);
  const linked = c.catalogSlug ? writtenCourses.find((w) => w.slug === c.catalogSlug && w.code === c.code) : undefined;
  return {
    key: linked ? linked.slug : c.code.toLowerCase(),
    code: c.code,
    title: c.title,
    level: c.level,
    summary: c.summary,
    skills: c.skills,
    prerequisites: c.prerequisites,
    credits: c.credits,
    hours: c.hours,
    schoolSlug: dept?.schoolSlug ?? "",
    departmentSlug: dept?.slug,
    tags: c.tags,
    written: !!linked,
    writtenCourse: linked,
  };
};

const merged = new Map<string, UnifiedCourse>();
writtenCourses.forEach((c) => merged.set(c.code, fromWritten(c)));
allUniCourses.forEach((c) => {
  const existing = merged.get(c.code);
  if (existing) {
    merged.set(c.code, {
      ...existing,
      credits: c.credits,
      departmentSlug: existing.departmentSlug ?? departmentOfCourse(c.code)?.slug,
      tags: Array.from(new Set([...existing.tags, ...c.tags])),
    });
  } else {
    merged.set(c.code, fromUni(c));
  }
});

export const allCourses: UnifiedCourse[] = Array.from(merged.values()).sort((a, b) =>
  a.code.localeCompare(b.code),
);

export const getCourseByKey = (key: string) => {
  const lower = key.toLowerCase();
  return (
    allCourses.find((c) => c.key.toLowerCase() === lower) ||
    allCourses.find((c) => c.code.toLowerCase() === lower)
  );
};

export const coursesForSchool = (schoolSlug: string) =>
  allCourses.filter((c) => c.schoolSlug === schoolSlug);
export const coursesForDepartment = (deptSlug: string) =>
  allCourses.filter((c) => c.departmentSlug === deptSlug);
export const coursesByCodes = (codes: string[]) =>
  codes.map((code) => allCourses.find((c) => c.code === code)).filter(Boolean) as UnifiedCourse[];

export const allPrograms: UnifiedProgram[] = [
  ...writtenPrograms.map<UnifiedProgram>((p) => ({
    slug: p.slug,
    name: p.name,
    level: p.level,
    duration: p.duration,
    summary: p.summary,
    outcomes: p.outcomes,
    courses: p.pathway.flatMap((stage) => stage.courses),
    schoolSlug: p.schoolSlug,
    departmentSlug: academicProgramOwnership[p.slug],
    departments: Array.from(new Set(coursesByCodes(p.pathway.flatMap((stage) => stage.courses)).map((c) => c.departmentSlug).filter((slug): slug is string => Boolean(slug)))),
    kind: "written",
    written: p,
  })),
  ...allDeptPrograms.map<UnifiedProgram>((p) => ({
    slug: p.slug,
    name: p.name,
    level: p.level,
    duration: p.duration,
    summary: p.summary,
    outcomes: p.outcomes,
    courses: p.courses,
    schoolSlug: p.schoolSlug,
    departmentSlug: p.departmentSlug,
    kind: "department",
    specializations: p.specializations,
  })),
];

export const interdisciplinaryAsPrograms: UnifiedProgram[] = interdisciplinaryPrograms.map((p) => ({
  slug: p.slug,
  name: p.name,
  level: p.level,
  duration: p.duration,
  summary: p.summary,
  outcomes: p.outcomes,
  courses: p.courses,
  departments: p.departments,
  kind: "interdisciplinary",
}));

export const getProgramBySlug = (slug: string) =>
  allPrograms.find((p) => p.slug === slug) || interdisciplinaryAsPrograms.find((p) => p.slug === slug);

export const programsForSchool = (schoolSlug: string) =>
  allPrograms.filter((p) => p.schoolSlug === schoolSlug);
export const programsForDepartment = (deptSlug: string) =>
  allPrograms.filter((p) => p.departmentSlug === deptSlug);

export const catalogStats = {
  schools: allSchools.length,
  departments: departments.length,
  programs: allPrograms.length + interdisciplinaryAsPrograms.length,
  courses: allCourses.length,
};
