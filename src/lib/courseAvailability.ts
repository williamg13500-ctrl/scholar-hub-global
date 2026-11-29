import type { UnifiedCourse } from "@/data/catalog";

export interface PublishedTeaching {
  id: string;
  slug: string | null;
  catalog_code: string | null;
  title: string;
  modules: { id: string; title: string }[];
  lessons: { id: string; title: string; estimated_minutes: number; module_id: string | null }[];
  assignments: { id: string; title: string; max_points: number }[];
}

export type CourseAvailability = "available" | "syllabus" | "planned";

/** A syllabus is never evidence of teaching. Require a unique published record with modules and published lessons. */
export function teachingFor(course: UnifiedCourse, records: PublishedTeaching[]): PublishedTeaching | undefined {
  const byCode = records.filter((r) => r.catalog_code === course.code);
  const candidates = byCode.length ? byCode : records.filter((r) => !r.catalog_code && r.slug === course.key);
  if (candidates.length !== 1) return undefined;
  const record = candidates[0];
  return record.modules.length > 0 && record.lessons.some((l) => record.modules.some((m) => m.id === l.module_id))
    ? record : undefined;
}

export function availabilityFor(course: UnifiedCourse, records: PublishedTeaching[]): CourseAvailability {
  return teachingFor(course, records) ? "available" : course.written ? "syllabus" : "planned";
}

export const availabilityLabels: Record<CourseAvailability, string> = {
  available: "Available · published teaching",
  syllabus: "Syllabus available · teaching not yet available",
  planned: "Planned · not yet available",
};

export function studyPath(course: UnifiedCourse, records: PublishedTeaching[]): string | undefined {
  const teaching = teachingFor(course, records);
  return teaching ? `/portal/courses/${teaching.id}` : undefined;
}