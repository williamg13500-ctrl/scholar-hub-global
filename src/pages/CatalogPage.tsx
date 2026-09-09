import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import { courses, schools, levels, lessonCount, Level } from "@/data/academy";

const CatalogPage = () => {
  const [query, setQuery] = useState("");
  const [school, setSchool] = useState("all");
  const [level, setLevel] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q));
      return (
        matchesQuery &&
        (school === "all" || c.schoolSlug === school) &&
        (level === "all" || c.level === (level as Level))
      );
    });
  }, [query, school, level]);

  return (
    <PageLayout>
      <Seo
        title="Course Catalog — Scholars University"
        description="Browse the full Scholars University course catalog: artificial intelligence, software engineering, web and product, mobile, robotics, data, cybersecurity and digital business courses with levels, hours, outcomes and modules."
        path="/catalog"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: courses.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.title,
            url: `https://aischolarhub.online/catalog/${c.slug}`,
          })),
        }}
      />
      <PageHero
        eyebrow="Course Catalog"
        title={`${courses.length} courses with published syllabi.`}
        intro="These courses have full module and lesson breakdowns. The wider university catalog — 30 departments and every listed course — lives under Departments."
      >
        <Link to="/auth" className="btn-primary">Create a student account</Link>
        <Link to="/departments" className="btn-ghost">Full university catalog</Link>
      </PageHero>

      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-5 sm:px-6">
          <div className="grid gap-4 md:grid-cols-3">
            <label className="md:col-span-1">
              <span className="mb-1 block font-heading text-xs uppercase tracking-wider text-muted-foreground">
                Search
              </span>
              <input
                type="search"
                aria-label="Search courses"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Python, security, React…"
                className="w-full rounded-lg border border-border/60 bg-card/50 px-3 py-2.5 font-body text-sm text-foreground placeholder:text-muted-foreground"
              />
            </label>
            <label>
              <span className="mb-1 block font-heading text-xs uppercase tracking-wider text-muted-foreground">
                School
              </span>
              <select
                aria-label="Filter courses by school"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full rounded-lg border border-border/60 bg-card/50 px-3 py-2.5 font-body text-sm text-foreground"
              >
                <option value="all">All schools</option>
                {schools.map((s) => (
                  <option key={s.slug} value={s.slug}>{s.name}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="mb-1 block font-heading text-xs uppercase tracking-wider text-muted-foreground">
                Level
              </span>
              <select
                aria-label="Filter courses by level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full rounded-lg border border-border/60 bg-card/50 px-3 py-2.5 font-body text-sm text-foreground"
              >
                <option value="all">All levels</option>
                {levels.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </label>
          </div>

          <p className="mt-6 font-body text-sm text-muted-foreground">
            Showing {filtered.length} of {courses.length} courses.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((c) => (
              <article
                key={c.slug}
                className="flex flex-col rounded-2xl border border-border/50 bg-card/40 p-6 transition-colors hover:border-primary/40"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-primary">{c.code}</span>
                  <span className="rounded-full border border-border/60 px-2 py-0.5 font-heading text-[10px] uppercase tracking-wider text-muted-foreground">
                    {c.level}
                  </span>
                </div>
                <h2 className="mt-2 font-heading text-lg font-semibold text-foreground">{c.title}</h2>
                <p className="mt-2 flex-1 font-body text-sm leading-relaxed text-muted-foreground">{c.summary}</p>
                <p className="mt-4 font-body text-xs text-muted-foreground">
                  {c.weeks} weeks • {c.hours} hours • {lessonCount(c)} lessons
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.skills.slice(0, 4).map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-primary/10 px-2 py-0.5 font-body text-[11px] text-primary"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <Link to={`/catalog/${c.slug}`} className="btn-ghost mt-5 justify-center !py-2 !text-sm">
                  Course details
                </Link>
              </article>
            ))}
          </div>

          {filtered.length === 0 && (
            <p className="mt-10 rounded-2xl border border-border/50 bg-card/30 p-8 text-center font-body text-sm text-muted-foreground">
              No courses match those filters yet. Try a broader search.
            </p>
          )}
        </div>
      </section>
    </PageLayout>
  );
};

export default CatalogPage;
