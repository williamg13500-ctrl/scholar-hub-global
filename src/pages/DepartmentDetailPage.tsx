import { Link, useParams } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import LearningLayers from "@/components/LearningLayers";
import { schools as coreSchools, getCourse } from "@/data/academy";
import {
  extraSchools,
  getDepartment,
  getUniCourse,
  interdisciplinaryForDepartment,
} from "@/data/university";

const allSchools = [...coreSchools, ...extraSchools];

const DepartmentDetailPage = () => {
  const { departmentSlug } = useParams();
  const dept = departmentSlug ? getDepartment(departmentSlug) : undefined;

  if (!dept) {
    return (
      <PageLayout>
        <Seo
          title="Department not found — Scholars University"
          description="This department page could not be found."
          path="/departments"
          noIndex
        />
        <section className="py-24">
          <div className="container mx-auto px-5 text-center sm:px-6">
            <h1 className="font-display text-2xl font-bold text-foreground">Department not found</h1>
            <p className="mt-3 font-body text-sm text-muted-foreground">
              That department does not exist in the current catalog.
            </p>
            <Link to="/departments" className="btn-primary mt-6 inline-flex">Browse all departments</Link>
          </div>
        </section>
      </PageLayout>
    );
  }

  const school = allSchools.find((s) => s.slug === dept.schoolSlug);
  const cross = interdisciplinaryForDepartment(dept.slug);
  const totalCredits = dept.courses.reduce((n, c) => n + c.credits, 0);

  return (
    <PageLayout>
      <Seo
        title={`${dept.name} — Scholars University`}
        description={`${dept.tagline} ${dept.programs.length} programs and ${dept.courses.length} courses at Scholars University.`}
        path={`/departments/${dept.slug}`}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "CollegeOrUniversity",
          name: "Scholars University",
          department: { "@type": "EducationalOrganization", name: dept.name, description: dept.description },
        }}
      />
      <PageHero eyebrow={school?.name ?? "Scholars University"} title={dept.name} intro={dept.description}>
        <Link to="/admissions" className="btn-primary">Apply / Enquire</Link>
        <Link to="/departments" className="btn-ghost">All departments</Link>
      </PageHero>

      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-5 sm:px-6">
          <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Programs", String(dept.programs.length)],
              ["Courses", String(dept.courses.length)],
              ["Total credits", String(totalCredits)],
              ["Interdisciplinary", String(cross.length)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-border/50 bg-card/40 p-5">
                <dt className="font-heading text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-foreground">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-wrap gap-1.5">
            {dept.themes.map((t) => (
              <span key={t} className="rounded-full bg-primary/10 px-2.5 py-1 font-body text-xs text-primary">
                {t}
              </span>
            ))}
          </div>

          {/* Programs */}
          <h2 className="mt-14 font-display text-2xl font-bold text-foreground sm:text-3xl">Programs</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {dept.programs.map((prog) => (
              <article key={prog.slug} className="rounded-2xl border border-border/50 bg-card/40 p-6">
                <h3 className="font-heading text-lg font-semibold text-foreground">{prog.name}</h3>
                <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">{prog.summary}</p>
                <dl className="mt-4 space-y-1 font-body text-xs text-muted-foreground">
                  <div><dt className="inline font-heading text-foreground">Level: </dt><dd className="inline">{prog.level}</dd></div>
                  <div><dt className="inline font-heading text-foreground">Duration: </dt><dd className="inline">{prog.duration}</dd></div>
                </dl>
                <h4 className="mt-4 font-heading text-xs uppercase tracking-wider text-muted-foreground">Outcomes</h4>
                <ul className="mt-2 space-y-1 font-body text-sm text-muted-foreground">
                  {prog.outcomes.map((o) => (
                    <li key={o} className="flex gap-2"><span aria-hidden className="text-primary">→</span>{o}</li>
                  ))}
                </ul>
                <h4 className="mt-4 font-heading text-xs uppercase tracking-wider text-muted-foreground">Course sequence</h4>
                <p className="mt-2 font-body text-sm text-muted-foreground">
                  {prog.courses.map((code) => getUniCourse(code)?.title ?? code).join(" · ")}
                </p>
                {prog.specializations && (
                  <>
                    <h4 className="mt-4 font-heading text-xs uppercase tracking-wider text-muted-foreground">Specializations</h4>
                    <ul className="mt-2 space-y-2">
                      {prog.specializations.map((s) => (
                        <li key={s.name} className="font-body text-sm text-muted-foreground">
                          <span className="font-heading text-foreground">{s.name}: </span>{s.summary}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </article>
            ))}
          </div>

          {/* Courses */}
          <h2 className="mt-14 font-display text-2xl font-bold text-foreground sm:text-3xl">Courses</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {dept.courses.map((course) => {
              const written = course.catalogSlug ? getCourse(course.catalogSlug) : undefined;
              return (
                <article key={course.code} className="flex flex-col rounded-2xl border border-border/50 bg-card/40 p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-primary">{course.code}</span>
                    <span className="rounded-full border border-border/60 px-2 py-0.5 font-heading text-[10px] uppercase tracking-wider text-muted-foreground">
                      {course.level}
                    </span>
                  </div>
                  <h3 className="mt-2 font-heading text-base font-semibold text-foreground">{course.title}</h3>
                  <p className="mt-2 flex-1 font-body text-sm leading-relaxed text-muted-foreground">{course.summary}</p>
                  <p className="mt-4 font-body text-xs text-muted-foreground">
                    {course.credits} credits • {course.hours} hours
                    {course.prerequisites.length > 0 && ` • Prerequisite: ${course.prerequisites.join(", ")}`}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {course.skills.map((s) => (
                      <span key={s} className="rounded-full bg-primary/10 px-2 py-0.5 font-body text-[11px] text-primary">{s}</span>
                    ))}
                  </div>
                  {course.tags.length > 0 && (
                    <p className="mt-3 font-body text-[11px] text-muted-foreground">
                      Also serves:{" "}
                      {course.tags.map((t, i) => (
                        <span key={t}>
                          {i > 0 && ", "}
                          <Link to={`/interdisciplinary#${t}`} className="text-primary underline-offset-2 hover:underline">{t.replace(/-/g, " ")}</Link>
                        </span>
                      ))}
                    </p>
                  )}
                  {written && (
                    <Link to={`/catalog/${written.slug}`} className="btn-ghost mt-5 justify-center !py-2 !text-sm">
                      Full syllabus
                    </Link>
                  )}
                </article>
              );
            })}
          </div>

          {cross.length > 0 && (
            <>
              <h2 className="mt-14 font-display text-2xl font-bold text-foreground sm:text-3xl">
                Interdisciplinary programs using this department
              </h2>
              <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {cross.map((x) => (
                  <Link
                    key={x.slug}
                    to={`/interdisciplinary#${x.slug}`}
                    className="rounded-2xl border border-border/50 bg-card/40 p-5 transition-colors hover:border-primary/40"
                  >
                    <h3 className="font-heading text-base font-semibold text-foreground">{x.name}</h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">{x.summary}</p>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <LearningLayers compact />
    </PageLayout>
  );
};

export default DepartmentDetailPage;
