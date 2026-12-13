import { describe, it, expect } from "vitest";
import { classifyLink, isStudentLearningLink, findExternalUrls } from "./learningLinks";
import review from "../../supabase/functions/curriculum-review/ai-foundations-review.json";
import { allCourses } from "@/data/catalog";
import { getVisual } from "@/components/lesson/visuals";
import { denseParameterCount, normalPdf, standardError } from "@/components/lesson/visuals/logic";

describe("link classification", () => {
  it("classifies video, university, docs, tools and internal links", () => {
    expect(classifyLink("https://www.youtube.com/watch?v=x")).toBe("video");
    expect(classifyLink("https://youtu.be/x")).toBe("video");
    expect(classifyLink("https://ocw.mit.edu/courses/18-06")).toBe("university");
    expect(classifyLink("https://openstax.org/details/books/x")).toBe("university");
    expect(classifyLink("https://www.up.ac.za/people")).toBe("university");
    expect(classifyLink("https://docs.python.org/3/")).toBe("documentation");
    expect(classifyLink("https://github.com/x")).toBe("tool");
    expect(classifyLink("/courses/ai-201")).toBe("internal");
    expect(classifyLink("//evil.example")).toBe("invalid");
    expect(classifyLink("javascript:alert(1)")).toBe("invalid");
  });
  it("only internal routes are student learning destinations", () => {
    expect(isStudentLearningLink("/programs/ai-foundations")).toBe(true);
    expect(isStudentLearningLink("https://www.youtube.com/watch?v=x")).toBe(false);
    expect(isStudentLearningLink("https://ocw.mit.edu/")).toBe(false);
  });
});

describe("in-platform learning policy for the review curriculum", () => {
  const text = JSON.stringify(review);
  it("contains no external URLs at all in the student-facing edition", () => {
    expect(findExternalUrls(text)).toEqual([]);
  });
  it("never names YouTube or another university as where to learn", () => {
    expect(text).not.toMatch(/youtube|youtu\.be/i);
    expect(text).not.toMatch(/\bMIT\b|OpenCourseWare|OpenStax/);
  });
  it("keeps staff citations out of the student edition", () => {
    expect(review.readings).toEqual([]);
  });
  it("every embedded diagram resolves to a registered visual", () => {
    const ids = [...text.matchAll(/```visual\\n([a-z-]+)\\n```/g)].map((m) => m[1]);
    expect(ids).toEqual(expect.arrayContaining(["neural-network", "processor-cycle", "normal-distribution"]));
    for (const id of ids) expect(getVisual(id)).toBeDefined();
  });
  it("internal next-course links in the curriculum resolve to catalog courses", () => {
    const codes = new Set(allCourses.map((c) => c.code));
    for (const c of review.courses) for (const n of c.nextCourses as string[]) expect(codes.has(n)).toBe(true);
  });
});

describe("diagram mathematics", () => {
  it("2–3–1 dense network has 13 parameters", () => expect(denseParameterCount([2, 3, 1])).toBe(13));
  it("standard normal peak is 1/√(2π)", () => expect(normalPdf(0)).toBeCloseTo(0.398942, 6));
  it("standard error halves when n quadruples", () => expect(standardError(10, 16)).toBe(standardError(10, 4) / 2));
  it("rejects invalid sample sizes", () => expect(() => standardError(1, 0)).toThrow());
});

import { SCHOOL_FIGURES } from "@/lib/schoolFigures";
import { allSchools } from "@/data/catalog";
describe("school figures", () => {
  it("map only to real schools and registered diagrams", () => {
    const slugs = new Set(allSchools.map((s) => s.slug));
    for (const [slug, f] of Object.entries(SCHOOL_FIGURES)) {
      expect(slugs.has(slug)).toBe(true);
      expect(getVisual(f.id)).toBeDefined();
    }
  });
});
