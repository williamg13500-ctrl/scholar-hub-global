import TopicArt from "@/components/visuals/TopicArt";
import { topicFor } from "@/lib/topicArt";
import CourseAvailabilityLabel from "@/components/CourseAvailabilityLabel";
import { usePublishedTeaching } from "@/hooks/usePublishedTeaching";
import { availabilityFor, teachingFor, type CourseAvailability } from "@/lib/courseAvailability";
import { Button } from "@/components/ui/button";
import { useMemo, useState } from "react";
import { useWebMCP } from "use-webmcp-tool";
import { runWebMCPTool } from "@/lib/webmcp-telemetry";
import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import { SearchInput, FilterChips, EmptyState, ResultCount } from "@/components/DirectoryControls";
import {
  allCourses,
  allSchools,
  departments,
  levels,
  interdisciplinaryAsPrograms,
  catalogStats,
  type Level,
} from "@/data/catalog";

const PAGE_SIZE = 30;
type CreditBand = "1-5" | "6-10" | "11+";

const inBand = (credits: number | undefined, band: CreditBand) => {
  if (!credits) return false;
  if (band === "1-5") return credits <= 5;
  if (band === "6-10") return credits > 5 && credits <= 10;
  return credits > 10;
};

const CoursesCatalogPage = () => {
  const [query, setQuery] = useState("");
  const [school, setSchool] = useState<string>("all");
  const [dept, setDept] = useState<string>("all");
  const [level, setLevel] = useState<Level | "all">("all");
  const [band, setBand] = useState<CreditBand | "all">("all");
  const [tag, setTag] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [availability, setAvailability] = useState<CourseAvailability | "all">("all");
  const teaching = usePublishedTeaching();

  const deptOptions = useMemo(
    () =>
      departments
        .filter((d) => school === "all" || d.schoolSlug === school)
        .map((d) => ({ value: d.slug, label: d.name })),
    [school],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allCourses.filter((c) => {
      if (availability !== "all" && (teaching.isPending || teaching.isError || availabilityFor(c, teaching.data ?? []) !== availability)) return false;
      if (school !== "all" && c.schoolSlug !== school) return false;
      if (dept !== "all" && c.departmentSlug !== dept) return false;
      if (level !== "all" && c.level !== level) return false;
      if (band !== "all" && !inBand(c.credits, band)) return false;
      if (tag !== "all" && !c.tags.includes(tag)) return false;
      if (!q) return true;
      return [c.code, c.title, c.summary, ...c.skills].join(" ").toLowerCase().includes(q);
    });
  }, [query, school, dept, level, band, tag, availability, teaching.data, teaching.isPending, teaching.isError]);

  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = results.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const onQuery = (v: string) => { setQuery(v); setPage(1); };

  useWebMCP({
    name: "list_visible_courses",
    description: "List the catalog courses currently shown on this page, respecting the active search and filters.",
    annotations: { readOnlyHint: true },
    execute: () =>
      runWebMCPTool("list_visible_courses", () =>
        visible.length === 0
          ? "No courses shown."
          : `Page ${current} of ${pages}, ${results.length} matching courses:\n` +
            visible.map((c) => `${c.code}: ${c.title} (${c.level})`).join("\n"),
      ),
  });

  useWebMCP({
    name: "search_catalog",
    description: "Change the course catalog search text on this page. Use an empty string to clear the search.",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string", description: "Words to match in course code, title, summary or skills." } },
      required: ["query"],
    },
    execute: ({ query: next }: { query: string }) =>
      runWebMCPTool("search_catalog", () => {
        if (typeof next !== "string" || next.length > 200) throw new Error("Query must be text of at most 200 characters.");
        onQuery(next);
        return next ? `Searching the catalog for "${next}".` : "Cleared the catalog search.";
      }),
  });
  const onSchool = (v: string) => { setSchool(v); setDept("all"); setPage(1); };
  const onDept = (v: string) => { setDept(v); setPage(1); };
  const onLevel = (v: Level | "all") => { setLevel(v); setPage(1); };
  const onBand = (v: CreditBand | "all") => { setBand(v); setPage(1); };
  const onTag = (v: string) => { setTag(v); setPage(1); };

  return (
    <PageLayout>
      <Seo
        title="Course Catalog — Scholars University"
        description={`Search ${catalogStats.courses} courses at Scholars University by school, department, level, credits and skills — from foundation programming to advanced AI, robotics, climate and health technology.`}
        path="/courses"
        breadcrumbs={[{ label: "Courses" }]}
      />
      <PageHeader
        eyebrow="University catalog"
        title="Courses"
        intro="Explore available teaching, syllabus-only courses and planned courses. A catalog entry does not guarantee teaching availability."
        crumbs={[{ label: "Courses" }]}
        stats={[
          { label: "Courses", value: String(catalogStats.courses) },
          { label: "Departments", value: String(catalogStats.departments) },
        ]}
      />

      <section className="py-8 sm:py-10">
        <div className="container mx-auto px-5 sm:px-6">
          <div className="flex flex-col gap-4">
            <FilterChips label="Teaching availability" value={availability} onChange={(v: CourseAvailability | "all") => { setAvailability(v); setPage(1); }} options={[
              { value: "available", label: "Available teaching" },
              { value: "syllabus", label: "Syllabus only" },
              { value: "planned", label: "Planned" },
            ]} />
            {teaching.isError && <p role="alert" className="text-sm text-muted-foreground">Teaching availability could not be verified. Study links are withheld. <Button variant="outline" size="sm" onClick={() => teaching.refetch()}>Retry</Button></p>}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <SearchInput
                value={query}
                onChange={onQuery}
                label="Search courses"
                placeholder="Search by course, topic or skill"
              />
              <ResultCount count={results.length} noun="course" />
            </div>
            <FilterChips
              label="School"
              value={school}
              onChange={onSchool}
              options={allSchools.map((s) => ({ value: s.slug, label: s.name.replace("School of ", "") }))}
            />
            <FilterChips label="Department" value={dept} onChange={onDept} options={deptOptions} />
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              <FilterChips
                label="Level"
                value={level}
                onChange={onLevel}
                options={levels.map((l) => ({ value: l, label: l }))}
              />
              <FilterChips
                label="Credits"
                value={band}
                onChange={onBand}
                options={[
                  { value: "1-5" as CreditBand, label: "1–5" },
                  { value: "6-10" as CreditBand, label: "6–10" },
                  { value: "11+" as CreditBand, label: "11+" },
                ]}
              />
            </div>
            <FilterChips
              label="Interdisciplinary"
              value={tag}
              onChange={onTag}
              options={interdisciplinaryAsPrograms.map((p) => ({ value: p.slug, label: p.name }))}
            />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((c) => (
              <Link
                key={c.code}
                to={`/courses/${c.key}`}
                className="flex flex-col rounded-2xl border border-border/50 bg-card/40 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40"
              >
                <div className="-mx-5 -mt-5 mb-4 overflow-hidden rounded-t-2xl border-b border-border/50 bg-secondary/30"><TopicArt kind={topicFor(c.title, c.summary)} className="max-h-28" /></div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-heading text-[11px] text-primary">{c.code}</span>
                  <span className="font-body text-[11px] text-muted-foreground">{c.level}</span>
                  <CourseAvailabilityLabel course={c} />
                </div>
                <h2 className="mt-2 font-heading text-[0.95rem] font-semibold text-foreground">{c.title}</h2>
                <p className="mt-1.5 flex-1 font-body text-sm leading-relaxed text-muted-foreground">{c.summary}</p>
                <p className="mt-3 font-body text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  Syllabus estimate: {c.hours} hours · not delivered lesson time
                </p>
              </Link>
            ))}
          </div>

          {!teaching.isError && teaching.data && query === "" && school === "all" && dept === "all" && level === "all" && band === "all" && tag === "all" && (availability === "all" || availability === "available") && (
            <section className="mt-8" aria-labelledby="additional-teaching">
              <h2 id="additional-teaching" className="font-heading text-lg text-foreground">Additional available teaching</h2>
              <p className="mt-2 text-sm text-muted-foreground">Published courses without a verified catalog equivalent. Their scope is shown in the student portal.</p>
              <ul className="mt-3 space-y-2">
                {teaching.data.filter((r) => r.modules.length && r.lessons.length && !allCourses.some((c) => teachingFor(c, teaching.data ?? [])?.id === r.id)).map((r) => (
                  <li key={r.id}><Link to={`/portal/courses/${r.id}`} className="text-sm text-primary underline underline-offset-4">{r.title}</Link> <span className="text-xs text-muted-foreground">· {r.lessons.length} published lessons</span></li>
                ))}
              </ul>
            </section>
          )}

          {results.length === 0 && (
            <div className="mt-6">
              <EmptyState message="No course matches those filters. Try removing the department or credits filter." />
            </div>
          )}

          {pages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setPage(current - 1)}
                disabled={current === 1}
                className="btn-ghost !px-4 !py-2 !text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <span className="font-body text-xs text-muted-foreground">
                Page {current} of {pages}
              </span>
              <button
                type="button"
                onClick={() => setPage(current + 1)}
                disabled={current === pages}
                className="btn-ghost !px-4 !py-2 !text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </section>
    </PageLayout>
  );
};

export default CoursesCatalogPage;
