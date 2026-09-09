import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import { schools as coreSchools } from "@/data/academy";
import {
  departments,
  extraSchools,
  universityStats,
  interdisciplinaryPrograms,
} from "@/data/university";

const allSchools = [...coreSchools, ...extraSchools];

const DepartmentsPage = () => {
  const [query, setQuery] = useState("");
  const [school, setSchool] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return departments.filter((d) => {
      const matches =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q) ||
        d.themes.some((t) => t.toLowerCase().includes(q)) ||
        d.courses.some((c) => c.title.toLowerCase().includes(q) || c.code.toLowerCase().includes(q));
      return matches && (school === "all" || d.schoolSlug === school);
    });
  }, [query, school]);

  return (
    <PageLayout>
      <Seo
        title="Departments — Scholars University"
        description={`Browse ${universityStats.departments} academic departments across ${universityStats.schools} schools at Scholars University, covering artificial intelligence, engineering, sciences, health, business, design and society.`}
        path="/departments"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: departments.map((d, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: d.name,
            url: `https://aischolarhub.online/departments/${d.slug}`,
          })),
        }}
      />
      <PageHero
        eyebrow="Academic Departments"
        title={`${universityStats.departments} departments. ${universityStats.courses} courses.`}
        intro="Departments hold the academic standard for a discipline: their programs, specializations and courses. Every department also feeds cross-school interdisciplinary programs, so no student is trapped in one corridor."
      >
        <Link to="/interdisciplinary" className="btn-primary">Interdisciplinary programs</Link>
        <Link to="/schools" className="btn-ghost">See the schools</Link>
      </PageHero>

      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-5 sm:px-6">
          <div className="grid gap-4 md:grid-cols-3">
            <label className="md:col-span-2">
              <span className="mb-1 block font-heading text-xs uppercase tracking-wider text-muted-foreground">
                Search departments
              </span>
              <input
                type="search"
                aria-label="Search departments and courses"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Robotics, genomics, quantum, finance…"
                className="w-full rounded-lg border border-border/60 bg-card/50 px-3 py-2.5 font-body text-sm text-foreground placeholder:text-muted-foreground"
              />
            </label>
            <label>
              <span className="mb-1 block font-heading text-xs uppercase tracking-wider text-muted-foreground">
                School
              </span>
              <select
                aria-label="Filter departments by school"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full rounded-lg border border-border/60 bg-card/50 px-3 py-2.5 font-body text-sm text-foreground"
              >
                <option value="all">All schools</option>
                {allSchools.map((s) => (
                  <option key={s.slug} value={s.slug}>{s.name}</option>
                ))}
              </select>
            </label>
          </div>

          <p className="mt-6 font-body text-sm text-muted-foreground" role="status">
            Showing {filtered.length} of {departments.length} departments.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((d) => {
              const parent = allSchools.find((s) => s.slug === d.schoolSlug);
              const cross = interdisciplinaryPrograms.filter((x) => x.departments.includes(d.slug));
              return (
                <article
                  key={d.slug}
                  className="flex flex-col rounded-2xl border border-border/50 bg-card/40 p-6 transition-colors hover:border-primary/40"
                >
                  <span className="font-heading text-[11px] uppercase tracking-wider text-primary">
                    {parent?.name ?? "Scholars University"}
                  </span>
                  <h2 className="mt-2 font-heading text-lg font-semibold text-foreground">{d.name}</h2>
                  <p className="mt-2 flex-1 font-body text-sm leading-relaxed text-muted-foreground">
                    {d.tagline}
                  </p>
                  <p className="mt-4 font-body text-xs text-muted-foreground">
                    {d.programs.length} programs • {d.courses.length} courses
                    {cross.length > 0 && ` • ${cross.length} interdisciplinary`}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {d.themes.slice(0, 4).map((t) => (
                      <span key={t} className="rounded-full bg-primary/10 px-2 py-0.5 font-body text-[11px] text-primary">
                        {t}
                      </span>
                    ))}
                  </div>
                  <Link to={`/departments/${d.slug}`} className="btn-ghost mt-5 justify-center !py-2 !text-sm">
                    View department
                  </Link>
                </article>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <p className="mt-10 rounded-2xl border border-border/50 bg-card/30 p-8 text-center font-body text-sm text-muted-foreground">
              No departments match that search yet. Try a broader term such as “data”, “energy” or “design”.
            </p>
          )}
        </div>
      </section>
    </PageLayout>
  );
};

export default DepartmentsPage;
