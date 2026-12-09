import { topicFor } from "@/lib/topicArt";
import { lazy, Suspense } from "react";
import CourseAvailabilityLabel from "@/components/CourseAvailabilityLabel";
import { Link, Navigate, useParams } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import NotFound from "@/pages/NotFound";
import { useAuth } from "@/hooks/useAuth";
import { organizationRef } from "@/lib/seoSchema";
import {
  getProgramBySlug,
  getSchoolBySlug,
  coursesByCodes,
  allCourses,
  interdisciplinaryAsPrograms,
} from "@/data/catalog";
import { getDepartment } from "@/data/university";
import { requiredPriorLearning } from "@/lib/curriculum";

const CurriculumReview = lazy(() => import("@/components/academic/CurriculumReview"));

const AI_FOUNDATIONS_QA = [
  {
    q: "Why is Python used for artificial intelligence?",
    a: "Python lets you move cleanly from basic data types and loops to numerical arrays (NumPy), tabular data (pandas), and machine learning pipelines without fighting low-level syntax. In AI-101, every concept is taught with worked synthetic examples inside the platform.",
  },
  {
    q: "How should a beginner learn Python for AI?",
    a: "Start with variables, functions, and data structures, then practice array shapes, slicing, and data cleaning before touching model training. You can inspect the AI-101 syllabus below or try our beginner interactive lesson on how the web works first.",
  },
  {
    q: "What mathematics is required for machine learning?",
    a: "Four core areas carry most applied ML: vectors and matrices (linear algebra), derivatives and the chain rule (calculus for backpropagation), probability distributions and standard error (statistics), and optimization. AI-110 sequences all four with interactive diagrams.",
  },
  {
    q: "How do I know if I am ready to start AI Foundations?",
    a: "AI-101 starts from programming fundamentals. Before moving into AI-110 mathematics and AI-201 applied machine learning, check each course's prerequisite notes and availability label, then submit an application when you are ready to study.",
  },
];

const CourseRow = ({ code }: { code: string }) => {
  const [course] = coursesByCodes([code]);
  if (!course) return null;
  return (
    <li>
      <Link
        to={`/courses/${course.key}`}
        className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-5 py-3.5 transition-colors hover:bg-primary/5"
      >
        <span className="font-heading text-xs text-primary">{course.code}</span>
        <span className="font-heading text-sm text-foreground">{course.title}</span>
        <span className="font-body text-xs text-muted-foreground">{course.level}</span>
        <CourseAvailabilityLabel course={course} />
      </Link>
    </li>
  );
};

const ProgramDetailPage = () => {
  const { programSlug = "" } = useParams();
  // The review curriculum contains lesson content, so it is shown to signed-in users only.
  const { user } = useAuth();

  if (interdisciplinaryAsPrograms.some((p) => p.slug === programSlug)) {
    return <Navigate to={`/interdisciplinary/${programSlug}`} replace />;
  }

  const program = getProgramBySlug(programSlug);
  if (!program) return <NotFound />;

  const school = program.schoolSlug ? getSchoolBySlug(program.schoolSlug) : undefined;
  const dept = program.departmentSlug ? getDepartment(program.departmentSlug) : undefined;
  const prerequisites = requiredPriorLearning(program.courses, allCourses);

  return (
    <PageLayout>
      <Seo
        title={`${program.name} (${program.level}) — Scholars University`}
        description={`${program.summary} ${program.level} pathway with ${program.courses.length} catalog courses at Scholars University.`}
        path={`/programs/${program.slug}`}
        breadcrumbs={[
          { label: "Programs", to: "/programs" },
          ...(dept ? [{ label: dept.name, to: `/departments/${dept.slug}` }] : []),
          { label: program.name },
        ]}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "EducationalOccupationalProgram",
          name: program.name,
          description: program.summary,
          timeToComplete: program.duration,
          educationalProgramMode: program.written?.delivery ?? "Online",
          provider: organizationRef,
        }}
      />
      <PageHeader
        art={topicFor(program.name, program.summary)}
        eyebrow={dept?.name ?? school?.name ?? "Program"}
        title={program.name}
        intro={program.summary}
        crumbs={[
          { label: "Programs", to: "/programs" },
          ...(dept ? [{ label: dept.name, to: `/departments/${dept.slug}` }] : []),
          { label: program.name },
        ]}
        stats={[
          { label: "Level", value: program.level },
          { label: "Duration", value: program.duration },
          { label: "Courses", value: String(program.courses.length) },
        ]}
      >
        <Link to="/admissions" className="btn-primary !px-4 !py-2 !text-sm">Apply / enquire</Link>
        {school && (
          <Link to={`/schools/${school.slug}`} className="btn-ghost !px-4 !py-2 !text-sm">
            {school.name}
          </Link>
        )}
      </PageHeader>

      <section className="py-8 sm:py-10">
        <div className="container mx-auto grid gap-8 px-5 sm:px-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-8">
            {user && program.slug === "ai-foundations" && <Suspense fallback={<p role="status" className="text-sm text-muted-foreground">Loading proposed curriculum…</p>}><CurriculumReview /></Suspense>}
            {program.slug === "ai-foundations" && (
              <section aria-labelledby="ai-foundations-qa" className="rounded border border-border bg-card/40 p-6">
                <h2 id="ai-foundations-qa" className="font-display text-xl font-semibold text-foreground">
                  Common questions before starting AI Foundations
                </h2>
                <dl className="mt-4 divide-y divide-border/60">
                  {AI_FOUNDATIONS_QA.map((item) => (
                    <div key={item.q} className="py-3.5 first:pt-0 last:pb-0">
                      <dt className="font-heading text-sm font-semibold text-foreground">{item.q}</dt>
                      <dd className="mt-1.5 font-body text-sm leading-relaxed text-muted-foreground">{item.a}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-5 flex flex-wrap gap-3 border-t border-border/60 pt-4 font-heading text-xs">
                  <Link to="/courses/ai-101" className="text-primary hover:underline">Explore AI-101 Python for AI →</Link>
                  <Link to="/courses/ai-110" className="text-primary hover:underline">Explore AI-110 ML Mathematics →</Link>
                  <Link to="/experience" className="text-primary hover:underline">Try a sample interactive lesson →</Link>
                </div>
              </section>
            )}
            <div>
              <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                Existing catalog sequence
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">An intended course sequence, not a promise that every course is available. Check teaching availability for each course; duration is a planning estimate.</p>
              {program.written ? (
                <div className="mt-3 space-y-5">
                  {program.written.pathway.map((stage) => (
                    <div key={stage.label}>
                      <p className="font-heading text-xs uppercase tracking-[0.18em] text-primary">{stage.label}</p>
                      <ul className="mt-2 divide-y divide-border/40 rounded-2xl border border-border/50 bg-card/30">
                        {stage.courses.map((code) => (
                          <CourseRow key={code} code={code} />
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="mt-3 divide-y divide-border/40 rounded-2xl border border-border/50 bg-card/30">
                  {program.courses.map((code) => (
                    <CourseRow key={code} code={code} />
                  ))}
                </ul>
              )}
            </div>

            {program.specializations && program.specializations.length > 0 && (
              <div>
                <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                  Specializations
                </h2>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  {program.specializations.map((s) => (
                    <div key={s.name} className="rounded-2xl border border-border/50 bg-card/40 p-5">
                      <p className="font-heading text-sm text-foreground">{s.name}</p>
                      <p className="mt-1.5 font-body text-sm leading-relaxed text-muted-foreground">{s.summary}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {s.courses.map((code) => (
                          <span
                            key={code}
                            className="rounded-full bg-primary/10 px-2 py-0.5 font-body text-[11px] text-primary"
                          >
                            {code}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-6">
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
                Entry & prerequisites
              </h2>
              {prerequisites.length === 0 ? (
                <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">
                  No external catalog prerequisite codes are specified. This does not establish beginner readiness; check each course's required knowledge and the proposed diagnostic where provided.
                </p>
              ) : (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {prerequisites.map((code) => (
                    <Link to={`/courses/${coursesByCodes([code])[0]?.key ?? code.toLowerCase()}`} key={code} className="rounded-full bg-primary/10 px-2.5 py-1 font-body text-xs text-primary">
                      {code}
                    </Link>
                  ))}
                </div>
              )}
              {prerequisites.length > 0 && <p className="mt-3 text-xs text-muted-foreground">These prerequisite chains are outside the displayed sequence, not included teaching or an approved equivalence. Availability and readiness must be checked before progression.</p>}
              {program.written && (
                <p className="mt-4 font-body text-xs text-muted-foreground">
                  Delivery: {program.written.delivery}
                </p>
              )}
            </div>

            <Link to="/admissions" className="btn-primary w-full justify-center">Apply / enquire</Link>
          </aside>
        </div>
      </section>
    </PageLayout>
  );
};

export default ProgramDetailPage;
