/**
 * Pure helpers for the public Research, Community and Lectures pages.
 * They only reshape real catalog data or published lesson records — nothing is invented here.
 */

export interface AreaSource {
  slug: string;
  name: string;
  schoolSlug: string;
  themes: string[];
}

export interface InquiryArea {
  schoolSlug: string;
  schoolName: string;
  departments: { slug: string; name: string; themes: string[] }[];
}

/** Groups department themes by school, preserving school order; schools without departments are dropped. */
export function inquiryAreasBySchool(
  schools: { slug: string; name: string }[],
  departments: AreaSource[],
): InquiryArea[] {
  return schools
    .map((s) => ({
      schoolSlug: s.slug,
      schoolName: s.name,
      departments: departments
        .filter((d) => d.schoolSlug === s.slug && d.themes.length > 0)
        .map((d) => ({ slug: d.slug, name: d.name, themes: d.themes })),
    }))
    .filter((a) => a.departments.length > 0);
}

export interface PublicCourseRow { id: string; title: string; subject?: string | null }
export interface PublicLessonRow {
  id: string;
  course_id: string;
  module_id: string | null;
  title: string;
  objective: string | null;
  estimated_minutes: number | null;
  order_index: number;
}
export interface PublicModuleRow { id: string; title: string }

export interface LectureGroup {
  courseId: string;
  courseTitle: string;
  subject: string | null;
  totalMinutes: number;
  lectures: { id: string; title: string; objective: string | null; minutes: number; moduleTitle: string | null }[];
}

/**
 * Builds the public lecture library: published lessons grouped under their published course.
 * Lessons whose course is not in the published list are excluded; empty courses are dropped.
 */
export function groupPublicLectures(
  courses: PublicCourseRow[],
  lessons: PublicLessonRow[],
  modules: PublicModuleRow[],
): LectureGroup[] {
  const moduleTitle = new Map(modules.map((m) => [m.id, m.title]));
  return courses
    .map((c) => {
      const lectures = lessons
        .filter((l) => l.course_id === c.id)
        .sort((a, b) => a.order_index - b.order_index)
        .map((l) => ({
          id: l.id,
          title: l.title,
          objective: l.objective,
          minutes: Math.max(0, l.estimated_minutes ?? 0),
          moduleTitle: l.module_id ? moduleTitle.get(l.module_id) ?? null : null,
        }));
      return {
        courseId: c.id,
        courseTitle: c.title,
        subject: c.subject ?? null,
        totalMinutes: lectures.reduce((s, l) => s + l.minutes, 0),
        lectures,
      };
    })
    .filter((g) => g.lectures.length > 0);
}

/** Case-insensitive filter across course title, subject and lecture title/objective. */
export function filterLectureGroups(groups: LectureGroup[], query: string): LectureGroup[] {
  const q = query.trim().toLowerCase();
  if (!q) return groups;
  return groups
    .map((g) => {
      const courseHit = [g.courseTitle, g.subject ?? ""].join(" ").toLowerCase().includes(q);
      const lectures = courseHit
        ? g.lectures
        : g.lectures.filter((l) => [l.title, l.objective ?? ""].join(" ").toLowerCase().includes(q));
      return { ...g, lectures };
    })
    .filter((g) => g.lectures.length > 0);
}
