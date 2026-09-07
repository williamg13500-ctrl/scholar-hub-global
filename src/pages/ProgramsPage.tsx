import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import { programs, schools, levels, coursesByProgram, Level } from "@/data/academy";

const ProgramsPage = () => {
  const [school, setSchool] = useState<string>("all");
  const [level, setLevel] = useState<string>("all");

  const filtered = useMemo(
    () =>
      programs.filter(
        (p) =>
          (school === "all" || p.schoolSlug === school) &&
          (level === "all" || p.level === (level as Level)),
      ),
    [school, level],
  );

  return (
    <PageLayout>
      <Seo
        title="Programs — Structured Pathways | Scholars University"
        description="Structured technology programs across artificial intelligence, software engineering, web, mobile, robotics, data, cybersecurity and digital business, each with defined levels, courses and outcomes."
        path="/programs"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: programs.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: p.name,
            description: p.summary,
            url: `https://aischolarhub.online/programs/${p.slug}`,
          })),
        }}
      />
      <PageHero
        eyebrow="Programs"
        title="Structured pathways, level by level."
        intro="Every program lists its stages, the courses inside each stage and what you should be able to build at the end. Programs conclude with a certificate of completion."
      >
        <Link to="/admissions" className="btn-primary">Apply / Enquire</Link>
        <Link to="/catalog" className="btn-ghost">Browse the course catalog</Link>
      </PageHero>

      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-5 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <label className="flex-1">
              <span className="mb-1 block font-heading text-xs uppercase tracking-wider text-muted-foreground">
                School
              </span>
              <select
                aria-label="Filter programs by school"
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
            <label className="flex-1">
              <span className="mb-1 block font-heading text-xs uppercase tracking-wider text-muted-foreground">
                Level
              </span>
              <select
                aria-label="Filter programs by level"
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
            Showing {filtered.length} of {programs.length} programs.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((p) => {
              const school = schools.find((s) => s.slug === p.schoolSlug);
              const courseCount = coursesByProgram(p.slug).length;
              return (
                <article
                  key={p.slug}
                  className="flex flex-col rounded-2xl border border-border/50 bg-card/40 p-6 transition-colors hover:border-primary/40"
                >
                  <p className="font-heading text-[11px] uppercase tracking-[0.2em] text-primary">
                    {school?.name}
                  </p>
                  <h2 className="mt-2 font-heading text-lg font-semibold text-foreground">{p.name}</h2>
                  <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">{p.summary}</p>
                  <dl className="mt-4 space-y-1 font-body text-xs text-muted-foreground">
                    <div><dt className="inline font-heading text-foreground">Level: </dt><dd className="inline">{p.level}</dd></div>
                    <div><dt className="inline font-heading text-foreground">Duration: </dt><dd className="inline">{p.duration}</dd></div>
                    <div><dt className="inline font-heading text-foreground">Delivery: </dt><dd className="inline">{p.delivery}</dd></div>
                    <div><dt className="inline font-heading text-foreground">Courses: </dt><dd className="inline">{courseCount}</dd></div>
                  </dl>
                  <Link
                    to={`/programs/${p.slug}`}
                    className="btn-ghost mt-5 justify-center !py-2 !text-sm"
                  >
                    View pathway
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default ProgramsPage;
