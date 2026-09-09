import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import { schools as coreSchools, programsBySchool, coursesBySchool } from "@/data/academy";
import {
  extraSchools,
  departmentsBySchool,
  courseCountBySchool,
  programCountBySchool,
  universityStats,
} from "@/data/university";

const allSchools = [...coreSchools, ...extraSchools];

const SchoolsPage = () => (
  <PageLayout>
    <Seo
      title="Schools & Departments — Scholars University"
      description={`${universityStats.schools} schools and ${universityStats.departments} departments at Scholars University: artificial intelligence, computer science, engineering, sciences, health and life sciences, business, design, and humanities.`}
      path="/schools"
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: allSchools.map((s, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: s.name,
          description: s.description,
        })),
      }}
    />
    <PageHero
      eyebrow="Schools & Departments"
      title={`${universityStats.schools} schools. ${universityStats.departments} departments. One standard.`}
      intro="Each school holds a family of departments; each department holds programs, specializations and courses. Learn, build, prove, research, innovate — you advance by demonstrating mastery, not by collecting a certificate."
    >
      <Link to="/departments" className="btn-primary">Browse departments</Link>
      <Link to="/interdisciplinary" className="btn-ghost">Interdisciplinary programs</Link>
    </PageHero>

    <section className="py-14 sm:py-20">
      <div className="container mx-auto space-y-16 px-5 sm:px-6">
        {allSchools.map((school) => {
          const depts = departmentsBySchool(school.slug);
          const legacyPrograms = programsBySchool(school.slug);
          const writtenCourses = coursesBySchool(school.slug).length;
          return (
            <div key={school.slug} id={school.slug} className="scroll-mt-28">
              <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">{school.name}</h2>
              <p className="mt-1 font-heading text-sm text-primary">{school.tagline}</p>
              <p className="mt-3 max-w-3xl font-body text-sm leading-relaxed text-muted-foreground">
                {school.description}
              </p>
              <p className="mt-3 font-body text-xs uppercase tracking-[0.18em] text-muted-foreground">
                {depts.length} departments • {programCountBySchool(school.slug) + legacyPrograms.length} programs •{" "}
                {courseCountBySchool(school.slug) + writtenCourses} courses
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {school.focus.map((f) => (
                  <span key={f} className="rounded-full bg-primary/10 px-2.5 py-1 font-body text-xs text-primary">
                    {f}
                  </span>
                ))}
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {depts.map((d) => (
                  <article
                    key={d.slug}
                    className="flex flex-col rounded-2xl border border-border/50 bg-card/40 p-6 transition-colors hover:border-primary/40"
                  >
                    <h3 className="font-heading text-base font-semibold text-foreground">{d.name}</h3>
                    <p className="mt-2 flex-1 font-body text-sm leading-relaxed text-muted-foreground">{d.tagline}</p>
                    <p className="mt-4 font-body text-xs text-muted-foreground">
                      {d.programs.length} programs • {d.courses.length} courses
                    </p>
                    <Link to={`/departments/${d.slug}`} className="btn-ghost mt-5 justify-center !py-2 !text-sm">
                      View department
                    </Link>
                  </article>
                ))}
              </div>

              {legacyPrograms.length > 0 && (
                <>
                  <h3 className="mt-8 font-heading text-xs uppercase tracking-wider text-muted-foreground">
                    Fully written programs with published syllabi
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {legacyPrograms.map((p) => (
                      <Link
                        key={p.slug}
                        to={`/programs/${p.slug}`}
                        className="rounded-full border border-border/60 px-3 py-1.5 font-body text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                      >
                        {p.name}
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  </PageLayout>
);

export default SchoolsPage;
