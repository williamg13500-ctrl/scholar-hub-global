import { Link, useParams } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import { getCourse, getSchool, getProgram, getCourseByCode, lessonCount } from "@/data/academy";

const CatalogCoursePage = () => {
  const { courseSlug = "" } = useParams();
  const course = getCourse(courseSlug);

  if (!course) {
    return (
      <PageLayout>
        <Seo
          title="Course not found — Scholars University"
          description="This course could not be found."
          path={`/catalog/${courseSlug}`}
          noIndex
        />
        <PageHero
          eyebrow="Course Catalog"
          title="We couldn't find that course."
          intro="It may have been renamed. Browse the full catalog to find what you need."
        >
          <Link to="/catalog" className="btn-primary">Browse the catalog</Link>
        </PageHero>
      </PageLayout>
    );
  }

  const school = getSchool(course.schoolSlug);
  const program = getProgram(course.programSlug);

  return (
    <PageLayout>
      <Seo
        title={`${course.title} (${course.code}) — Scholars University`}
        description={course.summary}
        path={`/catalog/${course.slug}`}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Course",
          name: course.title,
          courseCode: course.code,
          description: course.summary,
          educationalLevel: course.level,
          teaches: course.skills,
          provider: { "@type": "EducationalOrganization", name: "Scholars University" },
          hasCourseInstance: {
            "@type": "CourseInstance",
            courseMode: "online",
            courseWorkload: `PT${course.hours}H`,
          },
        }}
      />
      <PageHero eyebrow={`${school?.name || "Course"} • ${course.code}`} title={course.title} intro={course.summary}>
        <Link to="/auth" className="btn-primary">Start with a student account</Link>
        {program && (
          <Link to={`/programs/${program.slug}`} className="btn-ghost">
            Part of {program.name}
          </Link>
        )}
      </PageHero>

      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-5 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Level", value: course.level },
              { label: "Length", value: `${course.weeks} weeks` },
              { label: "Study time", value: `${course.hours} hours` },
              { label: "Lessons", value: `${lessonCount(course)}` },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-border/50 bg-card/40 p-5">
                <div className="font-heading text-[11px] uppercase tracking-[0.2em] text-primary">{s.label}</div>
                <div className="mt-1 font-body text-sm text-foreground">{s.value}</div>
              </div>
            ))}
          </div>

          <div className="mt-14 grid gap-10 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <h2 className="font-display text-2xl font-bold text-foreground">Learning outcomes</h2>
              <ul className="mt-4 space-y-3">
                {course.outcomes.map((o) => (
                  <li
                    key={o}
                    className="rounded-xl border border-border/50 bg-card/30 p-4 font-body text-sm text-muted-foreground"
                  >
                    {o}
                  </li>
                ))}
              </ul>

              <h2 className="mt-12 font-display text-2xl font-bold text-foreground">Course structure</h2>
              <div className="mt-4 space-y-5">
                {course.modules.map((m, i) => (
                  <div key={m.title} className="rounded-2xl border border-border/50 bg-card/40 p-6">
                    <div className="font-heading text-[11px] uppercase tracking-[0.2em] text-primary">
                      Module {i + 1}
                    </div>
                    <h3 className="mt-1 font-heading text-lg font-semibold text-foreground">{m.title}</h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">{m.summary}</p>
                    <ul className="mt-4 space-y-1.5">
                      {m.lessons.map((l) => (
                        <li key={l} className="font-body text-sm text-muted-foreground">
                          <span className="mr-2 text-primary">—</span>
                          {l}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <h2 className="mt-12 font-display text-2xl font-bold text-foreground">Final project</h2>
              <p className="mt-3 rounded-2xl border border-primary/30 bg-card/40 p-6 font-body text-sm leading-relaxed text-muted-foreground">
                {course.project}
              </p>
            </div>

            <aside className="space-y-6">
              <div className="rounded-2xl border border-border/50 bg-card/40 p-6">
                <h2 className="font-heading text-base font-semibold text-foreground">Skills covered</h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {course.skills.map((s) => (
                    <span key={s} className="rounded-full bg-primary/10 px-2.5 py-1 font-body text-xs text-primary">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-border/50 bg-card/40 p-6">
                <h2 className="font-heading text-base font-semibold text-foreground">Prerequisites</h2>
                {course.prerequisites.length === 0 ? (
                  <p className="mt-2 font-body text-sm text-muted-foreground">
                    None — this course is open to complete beginners.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {course.prerequisites.map((code) => {
                      const pre = getCourseByCode(code);
                      return (
                        <li key={code}>
                          {pre ? (
                            <Link
                              to={`/catalog/${pre.slug}`}
                              className="font-body text-sm text-primary hover:underline"
                            >
                              {pre.code} — {pre.title}
                            </Link>
                          ) : (
                            <span className="font-body text-sm text-muted-foreground">{code}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="rounded-2xl border border-border/50 bg-card/40 p-6">
                <h2 className="font-heading text-base font-semibold text-foreground">Assessment</h2>
                <dl className="mt-3 space-y-1 font-body text-sm text-muted-foreground">
                  <div><dt className="inline text-foreground">Lessons: </dt><dd className="inline">{course.assessment.lessons}%</dd></div>
                  <div><dt className="inline text-foreground">Quizzes: </dt><dd className="inline">{course.assessment.quizzes}%</dd></div>
                  <div><dt className="inline text-foreground">Assignment: </dt><dd className="inline">{course.assessment.assignment}%</dd></div>
                  <div><dt className="inline text-foreground">Project: </dt><dd className="inline">{course.assessment.project}%</dd></div>
                </dl>
                <p className="mt-3 font-body text-xs text-muted-foreground">
                  Completing a course earns a certificate of completion, not an accredited degree.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default CatalogCoursePage;
