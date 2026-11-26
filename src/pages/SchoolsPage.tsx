import TopicArt from "@/components/visuals/TopicArt";
import { topicFor } from "@/lib/topicArt";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import { SearchInput, EmptyState, ResultCount } from "@/components/DirectoryControls";
import { allSchools, catalogStats } from "@/data/catalog";
import { departmentsBySchool, courseCountBySchool, programCountBySchool } from "@/data/university";

const SchoolsPage = () => {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allSchools;
    return allSchools.filter((s) =>
      [s.name, s.tagline, s.description, ...s.focus].join(" ").toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <PageLayout>
      <Seo
        title="Schools Directory — Scholars University"
        description={`Browse the ${catalogStats.schools} schools of Scholars University: artificial intelligence, computer science, software, engineering, sciences, life and health sciences, business, design and humanities.`}
        path="/schools"
        breadcrumbs={[{ label: "Schools" }]}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: allSchools.map((s, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: s.name,
            url: `https://aischolarhub.online/schools/${s.slug}`,
          })),
        }}
      />
      <PageHeader
        eyebrow="Directory"
        title="Schools"
        intro="Each school holds departments, programs and courses. Open a school to see what it teaches."
        crumbs={[{ label: "Schools" }]}
        stats={[
          { label: "Schools", value: String(catalogStats.schools) },
          { label: "Departments", value: String(catalogStats.departments) },
          { label: "Programs", value: String(catalogStats.programs) },
          { label: "Courses", value: String(catalogStats.courses) },
        ]}
      />

      <section className="py-8 sm:py-10">
        <div className="container mx-auto px-5 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SearchInput
              value={query}
              onChange={setQuery}
              label="Search schools"
              placeholder="Search schools and focus areas"
            />
            <ResultCount count={results.length} noun="school" />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((s) => (
              <Link
                key={s.slug}
                to={`/schools/${s.slug}`}
                className="group flex flex-col rounded-2xl border border-border/50 bg-card/40 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40"
              >
                <div className="-mx-5 -mt-5 mb-4 overflow-hidden rounded-t-2xl border-b border-border/50 bg-secondary/30"><TopicArt kind={topicFor(s.name, s.tagline)} className="max-h-36" /></div>
                <h2 className="font-heading text-base font-semibold text-foreground">{s.name}</h2>
                <p className="mt-1.5 font-body text-sm leading-relaxed text-muted-foreground">{s.tagline}</p>
                <p className="mt-4 font-body text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  {departmentsBySchool(s.slug).length} departments • {programCountBySchool(s.slug)} programs •{" "}
                  {courseCountBySchool(s.slug)} courses
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 font-heading text-xs text-primary">
                  View school
                  <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>

          {results.length === 0 && (
            <div className="mt-6">
              <EmptyState message="No school matches that search. Try a broader term such as “engineering” or “data”." />
            </div>
          )}
        </div>
      </section>
    </PageLayout>
  );
};

export default SchoolsPage;
