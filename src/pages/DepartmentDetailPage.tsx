import { topicFor } from "@/lib/topicArt";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import SectionTabs from "@/components/SectionTabs";
import NotFound from "@/pages/NotFound";
import { organizationRef, SITE_URL } from "@/lib/seoSchema";
import { getSchoolBySlug, coursesForDepartment } from "@/data/catalog";
import { getDepartment, interdisciplinaryForDepartment } from "@/data/university";

type Tab = "overview" | "programs" | "courses" | "interdisciplinary";

const DepartmentDetailPage = () => {
  const { departmentSlug = "" } = useParams();
  const dept = getDepartment(departmentSlug);
  const [tab, setTab] = useState<Tab>("overview");

  if (!dept) return <NotFound />;

  const school = getSchoolBySlug(dept.schoolSlug);
  const courses = coursesForDepartment(dept.slug);
  const crossovers = interdisciplinaryForDepartment(dept.slug);
  const specializations = dept.programs.flatMap((p) => p.specializations ?? []);

  return (
    <PageLayout>
      <Seo
        title={`${dept.name} — Scholars University`}
        description={dept.description}
        path={`/departments/${dept.slug}`}
        breadcrumbs={[
          { label: "Schools", to: "/schools" },
          ...(school ? [{ label: school.name, to: `/schools/${school.slug}` }] : []),
          { label: dept.name },
        ]}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "EducationalOrganization",
          name: dept.name,
          description: dept.description,
          parentOrganization: school
            ? {
                "@type": "EducationalOrganization",
                name: school.name,
                url: `${SITE_URL}/schools/${school.slug}`,
                parentOrganization: organizationRef,
              }
            : organizationRef,
        }}
      />
      <PageHeader
        art={topicFor(dept.name, dept.tagline)}
        eyebrow={school?.name ?? "Department"}
        title={dept.name}
        intro={dept.tagline}
        crumbs={[
          { label: "Schools", to: "/schools" },
          ...(school ? [{ label: school.name, to: `/schools/${school.slug}` }] : []),
          { label: dept.name },
        ]}
        stats={[
          { label: "Programs", value: String(dept.programs.length) },
          { label: "Courses", value: String(courses.length) },
          { label: "Specializations", value: String(specializations.length) },
        ]}
      >
        <Link to="/admissions" className="btn-primary !px-4 !py-2 !text-sm">Apply / enquire</Link>
      </PageHeader>

      <section className="py-7 sm:py-9">
        <div className="container mx-auto px-5 sm:px-6">
          <SectionTabs<Tab>
            active={tab}
            onChange={setTab}
            tabs={[
              { id: "overview", label: "Overview" },
              { id: "programs", label: "Programs", count: dept.programs.length },
              { id: "courses", label: "Courses", count: courses.length },
              { id: "interdisciplinary", label: "Interdisciplinary", count: crossovers.length },
            ]}
          />

          <div className="mt-7">
            {tab === "overview" && (
              <div className="max-w-3xl">
                <p className="font-body text-sm leading-relaxed text-muted-foreground">{dept.description}</p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {dept.themes.map((t) => (
                    <span key={t} className="rounded-full bg-primary/10 px-2.5 py-1 font-body text-xs text-primary">
                      {t}
                    </span>
                  ))}
                </div>
                {specializations.length > 0 && (
                  <>
                    <h2 className="mt-8 font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                      Specializations
                    </h2>
                    <ul className="mt-3 space-y-2">
                      {specializations.map((s) => (
                        <li key={s.name} className="rounded-xl border border-border/50 bg-card/40 p-4">
                          <p className="font-heading text-sm text-foreground">{s.name}</p>
                          <p className="mt-1 font-body text-sm text-muted-foreground">{s.summary}</p>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}

            {tab === "programs" && (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {dept.programs.map((p) => (
                  <Link
                    key={p.slug}
                    to={`/programs/${p.slug}`}
                    className="flex flex-col rounded-2xl border border-border/50 bg-card/40 p-5 transition-colors hover:border-primary/40"
                  >
                    <span className="font-heading text-[10px] uppercase tracking-[0.2em] text-primary">{p.level}</span>
                    <h2 className="mt-1.5 font-heading text-base font-semibold text-foreground">{p.name}</h2>
                    <p className="mt-1.5 flex-1 font-body text-sm leading-relaxed text-muted-foreground">{p.summary}</p>
                    <p className="mt-3 font-body text-xs text-muted-foreground">
                      {p.duration} • {p.courses.length} courses
                    </p>
                  </Link>
                ))}
              </div>
            )}

            {tab === "courses" && (
              <ul className="divide-y divide-border/40 rounded-2xl border border-border/50 bg-card/30">
                {courses.map((c) => (
                  <li key={c.code}>
                    <Link
                      to={`/courses/${c.key}`}
                      className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-5 py-3.5 transition-colors hover:bg-primary/5"
                    >
                      <span className="font-heading text-xs text-primary">{c.code}</span>
                      <span className="font-heading text-sm text-foreground">{c.title}</span>
                      <span className="font-body text-xs text-muted-foreground">
                        {c.level}
                        {c.credits ? ` • ${c.credits} credits` : ""}
                      </span>
                      {c.written && (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 font-body text-[10px] text-primary">
                          Full syllabus
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {tab === "interdisciplinary" && (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {crossovers.length === 0 && (
                  <p className="font-body text-sm text-muted-foreground">
                    This department does not currently sit inside an interdisciplinary pathway.
                  </p>
                )}
                {crossovers.map((x) => (
                  <Link
                    key={x.slug}
                    to={`/interdisciplinary/${x.slug}`}
                    className="flex flex-col rounded-2xl border border-border/50 bg-card/40 p-5 transition-colors hover:border-primary/40"
                  >
                    <h2 className="font-heading text-base font-semibold text-foreground">{x.name}</h2>
                    <p className="mt-1.5 font-body text-sm leading-relaxed text-muted-foreground">{x.summary}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default DepartmentDetailPage;
