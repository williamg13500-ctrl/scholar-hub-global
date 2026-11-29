import { topicFor } from "@/lib/topicArt";
import CourseAvailabilityLabel from "@/components/CourseAvailabilityLabel";
import ProgramTeachingSummary from "@/components/ProgramTeachingSummary";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import SectionTabs from "@/components/SectionTabs";
import NotFound from "@/pages/NotFound";
import { organizationRef } from "@/lib/seoSchema";
import {
  getSchoolBySlug,
  coursesForSchool,
  programsForSchool,
} from "@/data/catalog";
import { departmentsBySchool } from "@/data/university";
import { facultyBySchool } from "@/data/faculty";
import SchoolFigure from "@/components/academic/SchoolFigure";

type Tab = "overview" | "departments" | "programs" | "courses" | "faculty";

const SchoolDetailPage = () => {
  const { schoolSlug = "" } = useParams();
  const school = getSchoolBySlug(schoolSlug);
  const [tab, setTab] = useState<Tab>("overview");

  if (!school) return <NotFound />;

  const depts = departmentsBySchool(school.slug);
  const programs = programsForSchool(school.slug);
  const courses = coursesForSchool(school.slug);
  const scholars = facultyBySchool(school.slug);

  return (
    <PageLayout>
      <Seo
        title={`${school.name} — Programs & Courses | Scholars University`}
        description={`Explore ${school.name} at Scholars University: ${programs.length} programs, ${courses.length} catalog courses, and interactive teaching diagrams. ${school.description}`}
        path={`/schools/${school.slug}`}
        breadcrumbs={[{ label: "Schools", to: "/schools" }, { label: school.name }]}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "EducationalOrganization",
          name: school.name,
          description: school.description,
          parentOrganization: organizationRef,
        }}
      />
      <PageHeader
        art={topicFor(school.name, school.tagline)}
        eyebrow="School"
        title={school.name}
        intro={school.tagline}
        crumbs={[{ label: "Schools", to: "/schools" }, { label: school.name }]}
        stats={[
          { label: "Departments", value: String(depts.length) },
          { label: "Programs", value: String(programs.length) },
          { label: "Courses", value: String(courses.length) },
        ]}
      >
        <Link to="/admissions" className="btn-primary !px-4 !py-2 !text-sm">Apply / enquire</Link>
        <Link to="/courses" className="btn-ghost !px-4 !py-2 !text-sm">Course catalog</Link>
      </PageHeader>

      <section className="py-7 sm:py-9">
        <div className="container mx-auto px-5 sm:px-6">
          <SectionTabs<Tab>
            active={tab}
            onChange={setTab}
            tabs={[
              { id: "overview", label: "Overview" },
              { id: "departments", label: "Departments", count: depts.length },
              { id: "programs", label: "Programs", count: programs.length },
              { id: "courses", label: "Courses", count: courses.length },
              { id: "faculty", label: "Scholars", count: scholars.length },
            ]}
          />

          <div className="mt-7">
            {tab === "overview" && (
              <div className="max-w-3xl">
                <p className="font-body text-sm leading-relaxed text-muted-foreground">{school.description}</p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {school.focus.map((f) => (
                    <span key={f} className="rounded-full bg-primary/10 px-2.5 py-1 font-body text-xs text-primary">
                      {f}
                    </span>
                  ))}
                </div>
                <SchoolFigure schoolSlug={school.slug} />
              </div>
            )}

            {tab === "departments" && (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {depts.map((d) => (
                  <Link
                    key={d.slug}
                    to={`/departments/${d.slug}`}
                    className="flex flex-col rounded-2xl border border-border/50 bg-card/40 p-5 transition-colors hover:border-primary/40"
                  >
                    <h2 className="font-heading text-base font-semibold text-foreground">{d.name}</h2>
                    <p className="mt-1.5 flex-1 font-body text-sm leading-relaxed text-muted-foreground">
                      {d.tagline}
                    </p>
                    <p className="mt-3 font-body text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                      {d.programs.length} programs • {d.courses.length} courses
                    </p>
                  </Link>
                ))}
              </div>
            )}

            {tab === "programs" && (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {programs.map((p) => (
                  <Link
                    key={p.slug}
                    to={`/programs/${p.slug}`}
                    className="flex flex-col rounded-2xl border border-border/50 bg-card/40 p-5 transition-colors hover:border-primary/40"
                  >
                    <span className="font-heading text-[10px] uppercase tracking-[0.2em] text-primary">
                      {p.level}
                    </span>
                    <h2 className="mt-1.5 font-heading text-base font-semibold text-foreground">{p.name}</h2>
                    <ProgramTeachingSummary codes={p.courses} />
                    <p className="mt-1.5 flex-1 font-body text-sm leading-relaxed text-muted-foreground">
                      {p.summary}
                    </p>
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
                    <Link to={`/courses/${c.key}`} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-5 py-3.5 transition-colors hover:bg-primary/5">
                      <span className="font-heading text-xs text-primary">{c.code}</span>
                      <span className="font-heading text-sm text-foreground">{c.title}</span>
                      <span className="font-body text-xs text-muted-foreground">{c.level}</span>
                      <CourseAvailabilityLabel course={c} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {tab === "faculty" && (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {scholars.length === 0 && (
                  <p className="font-body text-sm text-muted-foreground">
                    No reference scholars are currently listed for this school.
                  </p>
                )}
                {scholars.map((f) => (
                  <Link
                    key={f.slug}
                    to={`/faculty/${f.slug}`}
                    className="rounded-2xl border border-border/50 bg-card/40 p-5 transition-colors hover:border-primary/40"
                  >
                    <h2 className="font-heading text-base font-semibold text-foreground">{f.name}</h2>
                    <p className="mt-1 font-body text-sm text-muted-foreground">{f.title}</p>
                    <p className="mt-3 font-heading text-[10px] uppercase tracking-[0.18em] text-primary">
                      {f.relationshipStatus}
                    </p>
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

export default SchoolDetailPage;
