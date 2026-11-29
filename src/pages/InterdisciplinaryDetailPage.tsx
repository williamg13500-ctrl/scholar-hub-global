import { Link, useParams } from "react-router-dom";
import CourseAvailabilityLabel from "@/components/CourseAvailabilityLabel";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import NotFound from "@/pages/NotFound";
import { organizationRef } from "@/lib/seoSchema";
import { allCourses, coursesByCodes } from "@/data/catalog";
import { requiredPriorLearning } from "@/lib/curriculum";
import { getInterdisciplinary, getDepartment } from "@/data/university";

const InterdisciplinaryDetailPage = () => {
  const { programSlug = "" } = useParams();
  const program = getInterdisciplinary(programSlug);

  if (!program) return <NotFound />;

  const courses = coursesByCodes(program.courses);
  const depts = program.departments.map(getDepartment).filter((d): d is NonNullable<typeof d> => Boolean(d));
  const prerequisites = requiredPriorLearning(program.courses, allCourses);

  return (
    <PageLayout>
      <Seo
        title={`${program.name} — Interdisciplinary Program — Scholars University`}
        description={program.summary}
        path={`/interdisciplinary/${program.slug}`}
        breadcrumbs={[{ label: "Interdisciplinary", to: "/interdisciplinary" }, { label: program.name }]}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "EducationalOccupationalProgram",
          name: program.name,
          description: program.summary,
          timeToComplete: program.duration,
          provider: organizationRef,
        }}
      />
      <PageHeader
        eyebrow="Interdisciplinary program"
        title={program.name}
        intro={program.summary}
        crumbs={[{ label: "Interdisciplinary", to: "/interdisciplinary" }, { label: program.name }]}
        stats={[
          { label: "Level", value: program.level },
          { label: "Duration", value: program.duration },
          { label: "Courses", value: String(courses.length) },
        ]}
      >
        <Link to="/admissions" className="btn-primary !px-4 !py-2 !text-sm">Apply / enquire</Link>
      </PageHeader>

      <section className="py-8 sm:py-10">
        <div className="container mx-auto grid gap-8 px-5 sm:px-6 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
              Course sequence
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">Intended sequence; not all teaching is available. Duration is a planning estimate.</p>
            <ul className="mt-3 divide-y divide-border/40 rounded-2xl border border-border/50 bg-card/30">
              {courses.map((c) => (
                <li key={c.code}>
                  <Link
                    to={`/courses/${c.key}`}
                    className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-5 py-3.5 transition-colors hover:bg-primary/5"
                  >
                    <span className="font-heading text-xs text-primary">{c.code}</span>
                    <span className="font-heading text-sm text-foreground">{c.title}</span>
                    <span className="font-body text-xs text-muted-foreground">{c.level}</span>
                    <CourseAvailabilityLabel course={c} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <aside className="space-y-6">
            {prerequisites.length > 0 && <section className="space-y-2">
              <h2 className="font-heading text-sm text-foreground">Required prior learning outside this sequence</h2>
              <p className="text-xs text-muted-foreground">These prerequisite chains are not included teaching or approved equivalence. Check course availability and readiness.</p>
              <ul className="space-y-1 text-sm">{coursesByCodes(prerequisites).map((c) => <li key={c.code}><Link to={`/courses/${c.key}`} className="text-primary underline underline-offset-4">{c.code} · {c.title}</Link></li>)}</ul>
            </section>}
            <div className="rounded-2xl border border-border/50 bg-card/40 p-5">
              <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">Outcomes</h2>
              <ul className="mt-3 space-y-2">
                {program.outcomes.map((o) => (
                  <li key={o} className="font-body text-sm leading-relaxed text-muted-foreground">• {o}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-border/50 bg-card/40 p-5">
              <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                Contributing departments
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {depts.map((d) => (
                  <Link
                    key={d.slug}
                    to={`/departments/${d.slug}`}
                    className="rounded-full border border-border/60 px-3 py-1.5 font-body text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                  >
                    {d.name}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </PageLayout>
  );
};

export default InterdisciplinaryDetailPage;
