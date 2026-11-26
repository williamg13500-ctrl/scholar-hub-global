import { topicFor } from "@/lib/topicArt";
import { Link, Navigate, useParams } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import NotFound from "@/pages/NotFound";
import { organizationRef } from "@/lib/seoSchema";
import { useAuth } from "@/hooks/useAuth";
import {
  getCourseByKey,
  getSchoolBySlug,
  coursesByCodes,
  allPrograms,
  interdisciplinaryAsPrograms,
} from "@/data/catalog";
import { getDepartment } from "@/data/university";
import { facultyForCourse, FACULTY_NOTICE } from "@/data/faculty";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CourseCatalogDetailPage = () => {
  const { courseKey = "" } = useParams();
  const { user } = useAuth();

  // Legacy student-portal links used the database course id.
  if (UUID.test(courseKey)) return <Navigate to={`/portal/courses/${courseKey}`} replace />;

  const course = getCourseByKey(courseKey);
  if (!course) return <NotFound />;

  const school = getSchoolBySlug(course.schoolSlug);
  const dept = course.departmentSlug ? getDepartment(course.departmentSlug) : undefined;
  const written = course.writtenCourse;
  const prereqs = coursesByCodes(course.prerequisites);
  const relatedPrograms = allPrograms.filter((p) => p.courses.includes(course.code));
  const relatedPathways = interdisciplinaryAsPrograms.filter(
    (p) => p.courses.includes(course.code) || course.tags.includes(p.slug),
  );
  const scholars = facultyForCourse(course.key);

  return (
    <PageLayout>
      <Seo
        title={`${course.title} (${course.code}) — Scholars University`}
        description={course.summary}
        path={`/courses/${course.key}`}
        breadcrumbs={[
          { label: "Courses", to: "/courses" },
          ...(dept ? [{ label: dept.name, to: `/departments/${dept.slug}` }] : []),
          { label: course.code },
        ]}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Course",
          name: course.title,
          courseCode: course.code,
          description: course.summary,
          provider: organizationRef,
        }}
      />
      <PageHeader
        art={topicFor(course.title, course.summary)}
        eyebrow={`${course.code} • ${dept?.name ?? school?.name ?? "Course"}`}
        title={course.title}
        intro={course.summary}
        crumbs={[
          { label: "Courses", to: "/courses" },
          ...(dept ? [{ label: dept.name, to: `/departments/${dept.slug}` }] : []),
          { label: course.code },
        ]}
        stats={[
          { label: "Level", value: course.level },
          ...(course.credits ? [{ label: "Credits", value: String(course.credits) }] : []),
          { label: "Study hours", value: String(course.hours) },
        ]}
      >
        {course.written ? (
          <Link to={user ? "/portal/courses" : "/auth"} className="btn-primary !px-4 !py-2 !text-sm">
            {user ? "Open in student portal" : "Sign in to study"}
          </Link>
        ) : (
          <Link to="/admissions" className="btn-primary !px-4 !py-2 !text-sm">Enquire about this course</Link>
        )}
        {school && (
          <Link to={`/schools/${school.slug}`} className="btn-ghost !px-4 !py-2 !text-sm">{school.name}</Link>
        )}
      </PageHeader>

      <section className="py-8 sm:py-10">
        <div className="container mx-auto grid gap-8 px-5 sm:px-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-8">
            {written && (
              <div>
                <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                  Learning outcomes
                </h2>
                <ul className="mt-3 space-y-2">
                  {written.outcomes.map((o) => (
                    <li key={o} className="font-body text-sm leading-relaxed text-muted-foreground">• {o}</li>
                  ))}
                </ul>
              </div>
            )}

            {written ? (
              <div>
                <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                  Modules & lessons
                </h2>
                <div className="mt-3 space-y-4">
                  {written.modules.map((m) => (
                    <details key={m.title} className="rounded-2xl border border-border/50 bg-card/40 p-5">
                      <summary className="cursor-pointer font-heading text-sm text-foreground">{m.title}</summary>
                      <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">{m.summary}</p>
                      <ul className="mt-3 space-y-1.5">
                        {m.lessons.map((l) => (
                          <li key={l} className="font-body text-sm text-muted-foreground">— {l}</li>
                        ))}
                      </ul>
                    </details>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-border/50 bg-card/40 p-5">
                <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                  Course status
                </h2>
                <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">
                  This course is published in the university catalog. Its full module and lesson breakdown is
                  being written; enquire through admissions to be placed in the next cohort.
                </p>
              </div>
            )}

            {written && (
              <div>
                <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                  Assessment & project
                </h2>
                <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">{written.project}</p>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: "Lessons", value: written.assessment.lessons },
                    { label: "Quizzes", value: written.assessment.quizzes },
                    { label: "Assignment", value: written.assessment.assignment },
                    { label: "Project", value: written.assessment.project },
                  ].map((a) => (
                    <div key={a.label} className="rounded-xl border border-border/50 bg-card/40 p-3 text-center">
                      <p className="font-display text-lg font-bold text-foreground">{a.value}%</p>
                      <p className="font-body text-[11px] text-muted-foreground">{a.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {scholars.length > 0 && (
              <div>
                <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                  Lead scholar / lecture series
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {scholars.map((f) => (
                    <Link
                      key={f.slug}
                      to={`/faculty/${f.slug}`}
                      className="rounded-2xl border border-border/50 bg-card/40 p-4 transition-colors hover:border-primary/40"
                    >
                      <p className="font-heading text-sm text-foreground">{f.name}</p>
                      <p className="mt-1 font-body text-xs text-muted-foreground">{f.title}</p>
                      <p className="mt-2 font-heading text-[10px] uppercase tracking-[0.18em] text-primary">
                        {f.relationshipStatus}
                      </p>
                    </Link>
                  ))}
                </div>
                <p className="mt-3 font-body text-[11px] leading-relaxed text-muted-foreground">{FACULTY_NOTICE}</p>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-border/50 bg-card/40 p-5">
              <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">Skills</h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {course.skills.map((s) => (
                  <span key={s} className="rounded-full bg-primary/10 px-2.5 py-1 font-body text-xs text-primary">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-border/50 bg-card/40 p-5">
              <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                Prerequisites
              </h2>
              {prereqs.length === 0 ? (
                <p className="mt-3 font-body text-sm text-muted-foreground">None — this course can be taken directly.</p>
              ) : (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {prereqs.map((p) => (
                    <Link
                      key={p.code}
                      to={`/courses/${p.key}`}
                      className="rounded-full border border-border/60 px-3 py-1.5 font-body text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      {p.code} · {p.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {(relatedPrograms.length > 0 || relatedPathways.length > 0) && (
              <div className="rounded-2xl border border-border/50 bg-card/40 p-5">
                <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                  Part of these programs
                </h2>
                <div className="mt-3 flex flex-col gap-2">
                  {relatedPrograms.map((p) => (
                    <Link
                      key={p.slug}
                      to={`/programs/${p.slug}`}
                      className="font-body text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {p.name}
                    </Link>
                  ))}
                  {relatedPathways.map((p) => (
                    <Link
                      key={p.slug}
                      to={`/interdisciplinary/${p.slug}`}
                      className="font-body text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {p.name} (interdisciplinary)
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>
    </PageLayout>
  );
};

export default CourseCatalogDetailPage;
