import TopicArt from "@/components/visuals/TopicArt";
import { topicFor } from "@/lib/topicArt";
import ProgramTeachingSummary from "@/components/ProgramTeachingSummary";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import { SearchInput, FilterChips, EmptyState, ResultCount } from "@/components/DirectoryControls";
import {
  allPrograms,
  interdisciplinaryAsPrograms,
  allSchools,
  levels,
  catalogStats,
  type Level,
} from "@/data/catalog";

const PAGE_SIZE = 24;
type Kind = "written" | "department" | "interdisciplinary";

const kindLabel: Record<Kind, string> = {
  written: "Structured syllabus",
  department: "Department",
  interdisciplinary: "Interdisciplinary",
};

const everyProgram = [...allPrograms, ...interdisciplinaryAsPrograms];

const ProgramsPage = () => {
  const [query, setQuery] = useState("");
  const [school, setSchool] = useState<string>("all");
  const [level, setLevel] = useState<Level | "all">("all");
  const [kind, setKind] = useState<Kind | "all">("all");
  const [page, setPage] = useState(1);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return everyProgram.filter((p) => {
      if (school !== "all" && p.schoolSlug !== school) return false;
      if (level !== "all" && p.level !== level) return false;
      if (kind !== "all" && p.kind !== kind) return false;
      if (!q) return true;
      return [p.name, p.summary, ...p.outcomes].join(" ").toLowerCase().includes(q);
    });
  }, [query, school, level, kind]);

  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = results.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const onQuery = (v: string) => { setQuery(v); setPage(1); };
  const onSchool = (v: string) => { setSchool(v); setPage(1); };
  const onLevel = (v: Level | "all") => { setLevel(v); setPage(1); };
  const onKind = (v: Kind | "all") => { setKind(v); setPage(1); };

  return (
    <PageLayout>
      <Seo
        title="Programs Directory — Scholars University"
        description={`Browse ${catalogStats.programs} programs at Scholars University across ${catalogStats.schools} schools — foundation to professional level, including interdisciplinary pathways.`}
        path="/programs"
        breadcrumbs={[{ label: "Programs" }]}
      />
      <PageHeader
        eyebrow="Directory"
        title="Programs"
        intro="Intended pathways through a department or across several. Teaching availability varies by course; durations are planning estimates."
        crumbs={[{ label: "Programs" }]}
        stats={[
          { label: "Programs", value: String(everyProgram.length) },
          { label: "Schools", value: String(catalogStats.schools) },
        ]}
      />

      <section className="py-8 sm:py-10">
        <div className="container mx-auto px-5 sm:px-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <SearchInput
                value={query}
                onChange={onQuery}
                label="Search programs"
                placeholder="Search programs and outcomes"
              />
              <ResultCount count={results.length} noun="program" />
            </div>
            <FilterChips
              label="School"
              value={school}
              onChange={onSchool}
              options={allSchools.map((s) => ({ value: s.slug, label: s.name.replace("School of ", "") }))}
            />
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              <FilterChips
                label="Level"
                value={level}
                onChange={onLevel}
                options={levels.map((l) => ({ value: l, label: l }))}
              />
              <FilterChips
                label="Type"
                value={kind}
                onChange={onKind}
                options={(Object.keys(kindLabel) as Kind[]).map((k) => ({ value: k, label: kindLabel[k] }))}
              />
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((p) => (
              <Link
                key={`${p.kind}-${p.slug}`}
                to={p.kind === "interdisciplinary" ? `/interdisciplinary/${p.slug}` : `/programs/${p.slug}`}
                className="flex flex-col rounded-2xl border border-border/50 bg-card/40 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40"
              >
                <div className="-mx-5 -mt-5 mb-4 overflow-hidden rounded-t-2xl border-b border-border/50 bg-secondary/30"><TopicArt kind={topicFor(p.name, p.summary)} className="max-h-32" /></div>
                <div className="flex items-center gap-2">
                  <span className="font-heading text-[10px] uppercase tracking-[0.2em] text-primary">{p.level}</span>
                  <span className="rounded-full bg-secondary/60 px-2 py-0.5 font-body text-[10px] text-muted-foreground">
                    {kindLabel[p.kind]}
                  </span>
                </div>
                <h2 className="mt-2 font-heading text-base font-semibold text-foreground">{p.name}</h2>
                <ProgramTeachingSummary codes={p.courses} />
                <p className="mt-1.5 flex-1 font-body text-sm leading-relaxed text-muted-foreground">{p.summary}</p>
                <p className="mt-3 font-body text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  {p.duration} • {p.courses.length} courses
                </p>
              </Link>
            ))}
          </div>

          {results.length === 0 && (
            <div className="mt-6">
              <EmptyState message="No program matches those filters. Try clearing one of them." />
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

export default ProgramsPage;
