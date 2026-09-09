import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import { SearchInput, EmptyState } from "@/components/DirectoryControls";
import {
  allSchools,
  departments,
  allPrograms,
  interdisciplinaryAsPrograms,
  allCourses,
} from "@/data/catalog";
import { faculty } from "@/data/faculty";

interface Hit {
  group: string;
  label: string;
  sub: string;
  to: string;
}

const SearchPage = () => {
  const [query, setQuery] = useState("");

  const hits = useMemo<Hit[]>(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const match = (...parts: (string | undefined)[]) =>
      parts.filter(Boolean).join(" ").toLowerCase().includes(q);

    return [
      ...allSchools
        .filter((s) => match(s.name, s.tagline, ...s.focus))
        .map((s) => ({ group: "Schools", label: s.name, sub: s.tagline, to: `/schools/${s.slug}` })),
      ...departments
        .filter((d) => match(d.name, d.tagline, ...d.themes))
        .map((d) => ({ group: "Departments", label: d.name, sub: d.tagline, to: `/departments/${d.slug}` })),
      ...allPrograms
        .filter((p) => match(p.name, p.summary))
        .map((p) => ({ group: "Programs", label: p.name, sub: p.summary, to: `/programs/${p.slug}` })),
      ...interdisciplinaryAsPrograms
        .filter((p) => match(p.name, p.summary))
        .map((p) => ({
          group: "Interdisciplinary",
          label: p.name,
          sub: p.summary,
          to: `/interdisciplinary/${p.slug}`,
        })),
      ...allCourses
        .filter((c) => match(c.code, c.title, c.summary, ...c.skills))
        .map((c) => ({
          group: "Courses",
          label: `${c.code} · ${c.title}`,
          sub: c.summary,
          to: `/courses/${c.key}`,
        })),
      ...faculty
        .filter((f) => match(f.name, f.title, f.affiliation, ...f.expertise))
        .map((f) => ({ group: "Faculty", label: f.name, sub: f.title, to: `/faculty/${f.slug}` })),
    ];
  }, [query]);

  const groups = Array.from(new Set(hits.map((h) => h.group)));

  return (
    <PageLayout>
      <Seo
        title="Search — Scholars University"
        description="Search schools, departments, programs, interdisciplinary pathways, courses and scholars across Scholars University."
        path="/search"
        noIndex
      />
      <PageHeader
        eyebrow="Search"
        title="Search the university"
        intro="One search across schools, departments, programs, courses and scholars."
        crumbs={[{ label: "Search" }]}
      />

      <section className="py-8 sm:py-10">
        <div className="container mx-auto px-5 sm:px-6">
          <SearchInput
            value={query}
            onChange={setQuery}
            label="Search the university"
            placeholder="Try “machine learning”, “robotics” or “AI-101”"
          />

          {query.trim().length >= 2 && hits.length === 0 && (
            <div className="mt-6">
              <EmptyState message="Nothing matched that search yet. Try a shorter or broader term." />
            </div>
          )}

          <div className="mt-8 space-y-8">
            {groups.map((g) => (
              <div key={g}>
                <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                  {g} <span className="ml-1 font-body text-xs">{hits.filter((h) => h.group === g).length}</span>
                </h2>
                <ul className="mt-3 divide-y divide-border/40 rounded-2xl border border-border/50 bg-card/30">
                  {hits
                    .filter((h) => h.group === g)
                    .slice(0, 12)
                    .map((h) => (
                      <li key={h.to}>
                        <Link to={h.to} className="block px-5 py-3.5 transition-colors hover:bg-primary/5">
                          <p className="font-heading text-sm text-foreground">{h.label}</p>
                          <p className="mt-0.5 line-clamp-1 font-body text-xs text-muted-foreground">{h.sub}</p>
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default SearchPage;
