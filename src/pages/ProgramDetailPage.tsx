import { Link, useParams } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import { getProgram, getSchool, getCourseByCode, coursesByProgram } from "@/data/academy";

const ProgramDetailPage = () => {
  const { programSlug = "" } = useParams();
  const program = getProgram(programSlug);

  if (!program) {
    return (
      <PageLayout>
        <Seo
          title="Program not found — Scholars University"
          description="This program could not be found."
          path={`/programs/${programSlug}`}
          noIndex
        />
        <PageHero
          eyebrow="Programs"
          title="We couldn't find that program."
          intro="The pathway you followed may have changed. Browse all programs to find the right one."
        >
          <Link to="/programs" className="btn-primary">All programs</Link>
        </PageHero>
      </PageLayout>
    );
  }

  const school = getSchool(program.schoolSlug);
  const allCourses = coursesByProgram(program.slug);

  return (
    <PageLayout>
      <Seo
        title={`${program.name} — ${program.level} Program | Scholars University`}
        description={program.summary}
        path={`/programs/${program.slug}`}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "EducationalOccupationalProgram",
          name: program.name,
          description: program.summary,
          timeToComplete: program.duration,
          educationalProgramMode: "online",
          provider: { "@type": "EducationalOrganization", name: "Scholars University" },
        }}
      />
      <PageHero eyebrow={school?.name || "Program"} title={program.name} intro={program.summary}>
        <Link to="/admissions" className="btn-primary">Apply / Enquire</Link>
        <Link to="/catalog" className="btn-ghost">Browse courses</Link>
      </PageHero>

      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-5 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Level", value: program.level },
              { label: "Duration", value: program.duration },
              { label: "Delivery", value: program.delivery },
              { label: "Courses", value: `${allCourses.length}` },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-border/50 bg-card/40 p-5">
                <div className="font-heading text-[11px] uppercase tracking-[0.2em] text-primary">{s.label}</div>
                <div className="mt-1 font-body text-sm text-foreground">{s.value}</div>
              </div>
            ))}
          </div>

          <h2 className="mt-14 font-display text-2xl font-bold text-foreground">What you will be able to do</h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {program.outcomes.map((o) => (
              <li
                key={o}
                className="rounded-xl border border-border/50 bg-card/30 p-4 font-body text-sm text-muted-foreground"
              >
                {o}
              </li>
            ))}
          </ul>

          <h2 className="mt-14 font-display text-2xl font-bold text-foreground">Pathway</h2>
          <div className="mt-6 space-y-8">
            {program.pathway.map((stage) => (
              <div key={stage.label}>
                <h3 className="font-heading text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                  {stage.label}
                </h3>
                <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {stage.courses.map((code) => {
                    const course = getCourseByCode(code);
                    if (!course) return null;
                    return (
                      <Link
                        key={code}
                        to={`/catalog/${course.slug}`}
                        className="flex flex-col rounded-2xl border border-border/50 bg-card/40 p-5 transition-colors hover:border-primary/40"
                      >
                        <span className="font-mono text-[11px] text-primary">{course.code}</span>
                        <span className="mt-1 font-heading text-base font-semibold text-foreground">
                          {course.title}
                        </span>
                        <span className="mt-2 font-body text-xs text-muted-foreground">
                          {course.level} • {course.weeks} weeks • {course.hours} hours
                        </span>
                        <span className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">
                          {course.summary}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-14 rounded-2xl border border-primary/30 bg-card/40 p-6">
            <h2 className="font-heading text-lg font-semibold text-foreground">Completion</h2>
            <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">
              Finishing every course in this pathway earns an Scholars University certificate of completion. Scholars University is
              not a degree-awarding or government-accredited university.
            </p>
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default ProgramDetailPage;
