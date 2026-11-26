import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import { SearchInput, FilterChips, EmptyState, ResultCount } from "@/components/DirectoryControls";
import { allSchools, departments, catalogStats } from "@/data/catalog";

const DepartmentsPage = () => {
  const [query, setQuery] = useState("");
  const [school, setSchool] = useState<string>("all");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return departments.filter((d) => {
      if (school !== "all" && d.schoolSlug !== school) return false;
      if (!q) return true;
      return [d.name, d.tagline, d.description, ...d.themes].join(" ").toLowerCase().includes(q);
    });
  }, [query, school]);

  return (
    <PageLayout>
      <Seo
        title="Departments Directory — Scholars University"
        description={`All ${catalogStats.departments} departments at Scholars University, from artificial intelligence and software engineering to biomedical technology, climate systems and learning science.`}
        path="/departments"
        breadcrumbs={[{ label: "Departments" }]}
      />
      <PageHeader
        art="data"
        eyebrow="Directory"
        title="Departments"
        intro="Departments hold the programs, specializations and courses you actually study. Filter by school or search by subject."
        crumbs={[{ label: "Departments" }]}
        stats={[
          { label: "Departments", value: String(catalogStats.departments) },
          { label: "Courses", value: String(catalogStats.courses) },
        ]}
      />

      <section className="py-8 sm:py-10">
        <div className="container mx-auto px-5 sm:px-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <SearchInput
                value={query}
                onChange={setQuery}
                label="Search departments"
                placeholder="Search departments and themes"
              />
              <ResultCount count={results.length} noun="department" />
            </div>
            <FilterChips
              label="School"
              value={school}
              onChange={setSchool}
              options={allSchools.map((s) => ({ value: s.slug, label: s.name.replace("School of ", "") }))}
            />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((d) => (
              <Link
                key={d.slug}
                to={`/departments/${d.slug}`}
                className="group flex flex-col rounded-2xl border border-border/50 bg-card/40 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40"
              >
                <h2 className="font-heading text-base font-semibold text-foreground">{d.name}</h2>
                <p className="mt-1.5 flex-1 font-body text-sm leading-relaxed text-muted-foreground">{d.tagline}</p>
                <p className="mt-4 font-body text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  {d.programs.length} programs • {d.courses.length} courses
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 font-heading text-xs text-primary">
                  View department
                  <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>

          {results.length === 0 && (
            <div className="mt-6">
              <EmptyState message="No department matches those filters." />
            </div>
          )}
        </div>
      </section>
    </PageLayout>
  );
};

export default DepartmentsPage;
