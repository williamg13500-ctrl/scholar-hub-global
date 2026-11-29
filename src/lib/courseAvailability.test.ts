import { describe, expect, it } from "vitest";
import { allCourses, getCourseByKey } from "@/data/catalog";
import { availabilityFor, studyPath, teachingFor, type PublishedTeaching } from "./courseAvailability";

const python = getCourseByKey("AI-101");
if (!python) throw new Error("AI-101 missing");
const record: PublishedTeaching = {
  id: "verified-course-id", slug: "python-for-ai", catalog_code: "AI-101", title: "Python for Artificial Intelligence",
  modules: [{ id: "m1", title: "Python essentials" }],
  lessons: [{ id: "l1", module_id: "m1", title: "Values", estimated_minutes: 35 }], assignments: [],
};

describe("catalog teaching availability", () => {
  it("does not invite study on the strength of a syllabus", () => {
    expect(availabilityFor(python, [])).toBe("syllabus");
    expect(studyPath(python, [])).toBeUndefined();
  });
  it("links a unique published course with modules and lessons to its actual ID", () => {
    expect(availabilityFor(python, [record])).toBe("available");
    expect(studyPath(python, [record])).toBe("/portal/courses/verified-course-id");
  });
  it("rejects empty teaching, orphan lessons and ambiguous matches", () => {
    expect(teachingFor(python, [{ ...record, lessons: [] }])).toBeUndefined();
    expect(teachingFor(python, [{ ...record, modules: [] }])).toBeUndefined();
    expect(teachingFor(python, [{ ...record, lessons: [{ ...record.lessons[0], module_id: "other" }] }])).toBeUndefined();
    expect(teachingFor(python, [record, { ...record, id: "duplicate" }])).toBeUndefined();
  });
  it("never maps AIML-101 to the Python syllabus or live course", () => {
    const ml = getCourseByKey("AIML-101");
    if (!ml) throw new Error("AIML-101 missing");
    expect(ml.key).toBe("aiml-101");
    expect(ml.writtenCourse).toBeUndefined();
    expect(availabilityFor(ml, [record])).toBe("planned");
    expect(studyPath(ml, [record])).toBeUndefined();
  });
  it("uses an exact slug only for uncoded records, never a conflicting code", () => {
    expect(studyPath(python, [{ ...record, catalog_code: null }])).toBe("/portal/courses/verified-course-id");
    expect(studyPath(python, [{ ...record, catalog_code: "AIML-101" }])).toBeUndefined();
  });
  it("preserves all 185 catalog records with unique public keys and no nonexistent study links", () => {
    expect(allCourses).toHaveLength(185);
    expect(new Set(allCourses.map((c) => c.key)).size).toBe(185);
    for (const course of allCourses) {
      expect(getCourseByKey(course.key)?.code).toBe(course.code);
      const path = studyPath(course, [record]);
      if (course.code !== "AI-101") expect(path).toBeUndefined();
    }
  });
});