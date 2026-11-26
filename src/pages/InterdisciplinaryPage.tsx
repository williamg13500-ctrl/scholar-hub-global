import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import { SearchInput, EmptyState, ResultCount } from "@/components/DirectoryControls";
import { interdisciplinaryAsPrograms } from "@/data/catalog";

const InterdisciplinaryPage = () => {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return interdisciplinaryAsPrograms;
    return interdisciplinaryAsPrograms.filter((p) =>
      [p.name, p.summary, ...p.outcomes].join(" ").toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <PageLayout>
      <Seo
        title="Interdisciplinary Programs — Scholars University"
        description="Cross-school pathways at Scholars University: AI and medicine, robotics and agriculture, computer science and business, AI and psychology, engineering and climate technology, and more."
        path="/interdisciplinary"
        breadcrumbs={[{ label: "Interdisciplinary" }]}
      />
      <PageHeader
        art="ai"
        eyebrow="Directory"
        title="Interdisciplinary programs"
        intro="Pathways that deliberately cross school boundaries. Prerequisites still apply — rigour does not drop when disciplines meet."
        crumbs={[{ label: "Interdisciplinary" }]}
        stats={[{ label: "Pathways", value: String(interdisciplinaryAsPrograms.length) }]}
      />

      <section className="py-8 sm:py-10">
        <div className="container mx-auto px-5 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SearchInput
              value={query}
              onChange={setQuery}
              label="Search interdisciplinary programs"
              placeholder="Search pathways"
            />
            <ResultCount count={results.length} noun="pathway" />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((p) => (
              <Link
                key={p.slug}
                to={`/interdisciplinary/${p.slug}`}
                className="group flex flex-col rounded-2xl border border-border/50 bg-card/40 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40"
              >
                <span className="font-heading text-[10px] uppercase tracking-[0.2em] text-primary">{p.level}</span>
                <h2 className="mt-1.5 font-heading text-base font-semibold text-foreground">{p.name}</h2>
                <p className="mt-1.5 flex-1 font-body text-sm leading-relaxed text-muted-foreground">{p.summary}</p>
                <p className="mt-3 font-body text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  {p.duration} • {p.departments?.length ?? 0} departments • {p.courses.length} courses
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 font-heading text-xs text-primary">
                  View pathway
                  <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>

          {results.length === 0 && (
            <div className="mt-6">
              <EmptyState message="No interdisciplinary pathway matches that search." />
            </div>
          )}
        </div>
      </section>
    </PageLayout>
  );
};

export default InterdisciplinaryPage;
