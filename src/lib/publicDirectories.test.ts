import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { inquiryAreasBySchool, groupPublicLectures, filterLectureGroups } from "./publicDirectories";
import { allSchools, departments } from "@/data/catalog";

const read = (p: string) => readFileSync(resolve(__dirname, "../..", p), "utf8");

describe("research areas come only from the real department catalog", () => {
  it("groups every themed department under its school, nothing extra", () => {
    const areas = inquiryAreasBySchool(allSchools, departments);
    const listed = areas.flatMap((a) => a.departments.map((d) => d.slug)).sort();
    const expected = departments.filter((d) => d.themes.length > 0).map((d) => d.slug).sort();
    expect(listed).toEqual(expected);
    for (const a of areas) for (const d of a.departments) {
      expect(departments.find((x) => x.slug === d.slug)?.schoolSlug).toBe(a.schoolSlug);
    }
  });
});

describe("public lecture library", () => {
  const courses = [{ id: "c1", title: "Python", subject: "CS" }, { id: "c2", title: "Empty", subject: null }];
  const lessons = [
    { id: "l2", course_id: "c1", module_id: "m1", title: "Second", objective: null, estimated_minutes: 30, order_index: 2 },
    { id: "l1", course_id: "c1", module_id: null, title: "First", objective: "Loops", estimated_minutes: 20, order_index: 1 },
    { id: "lx", course_id: "unpublished", module_id: null, title: "Hidden", objective: null, estimated_minutes: 10, order_index: 1 },
  ];
  const groups = groupPublicLectures(courses, lessons, [{ id: "m1", title: "Module 1" }]);
  it("orders lessons, totals minutes, drops empty and unpublished courses", () => {
    expect(groups).toHaveLength(1);
    expect(groups[0].lectures.map((l) => l.id)).toEqual(["l1", "l2"]);
    expect(groups[0].totalMinutes).toBe(50);
    expect(groups[0].lectures[1].moduleTitle).toBe("Module 1");
    expect(JSON.stringify(groups)).not.toContain("Hidden");
  });
  it("filters by lecture text or course title", () => {
    expect(filterLectureGroups(groups, "loops")[0].lectures.map((l) => l.id)).toEqual(["l1"]);
    expect(filterLectureGroups(groups, "python")[0].lectures).toHaveLength(2);
    expect(filterLectureGroups(groups, "zzz")).toEqual([]);
  });
});

describe("new public routes are wired and honest", () => {
  const app = read("src/App.tsx");
  const sitemap = read("scripts/generate-sitemap.ts");
  it.each(["/research", "/community", "/lectures"])("%s is routed and in the sitemap", (p) => {
    expect(app).toContain(`path="${p}"`);
    expect(sitemap).toContain(`path: "${p}"`);
  });
  it("keeps the portal lecture route unchanged", () => {
    expect(app).toContain('path="/portal/lectures"');
  });
  it("pages make no unsupported claims", () => {
    const banned = /\b(accredited|ranked|partnered with|award-winning|\d[\d,]*\+?\s+(students|members|researchers|publications))\b/i;
    for (const f of ["src/pages/ResearchPage.tsx", "src/pages/CommunityPage.tsx", "src/pages/PublicLecturesPage.tsx"]) {
      expect(read(f)).not.toMatch(banned);
    }
    expect(read("src/pages/ResearchPage.tsx")).toContain("no published research papers");
    expect(read("src/pages/CommunityPage.tsx")).toContain("no community events");
  });
  it("public lectures never fetch lesson bodies", () => {
    expect(read("src/hooks/usePublicLectures.ts")).not.toMatch(/content|transcript/);
  });
});
