import { topicFor } from "@/lib/topicArt";
import { lazy, Suspense } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import NotFound from "@/pages/NotFound";
import { organizationRef } from "@/lib/seoSchema";
import CourseAvailabilityLabel from "@/components/CourseAvailabilityLabel";
import { usePublishedTeaching, useCourseLessonTitles } from "@/hooks/usePublishedTeaching";
import { studyPath, teachingFor } from "@/lib/courseAvailability";
import { Button } from "@/components/ui/button";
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
const CurriculumReview = lazy(() => import("@/components/academic/CurriculumReview"));

const CourseCatalogDetailPage = () => {
  const { courseKey = "" } = useParams();
  const teachingQuery = usePublishedTeaching();
  // Lesson lists and lesson content are shown to signed-in users only.
  const { user } = useAuth();
  // Hooks must run before the early returns below, so find the course's published record first.
  const earlyCourse = getCourseByKey(courseKey);
  const earlyTeaching = earlyCourse && !teachingQuery.isError ? teachingFor(earlyCourse, teachingQuery.data ?? []) : undefined;
  const lessonTitles = useCourseLessonTitles(earlyTeaching?.id, !!user);

  // Legacy student-portal links used the database course id.
  if (UUID.test(courseKey)) return <Navigate to={`/portal/courses/${courseKey}`} replace />;

  const course = getCourseByKey(courseKey);
  if (!course) return <NotFound />;

  const school = getSchoolBySlug(course.schoolSlug);
  const dept = course.departmentSlug ? getDepartment(course.departmentSlug) : undefined;
  const written = course.writtenCourse;
  const teaching = teachingQuery.isError ? undefined : teachingFor(course, teachingQuery.data ?? []);
  const destination = teachingQuery.isError ? undefined : studyPath(course, teachingQuery.data ?? []);
  const prereqs = coursesByCodes(course.prerequisites);
  const relatedPrograms = allPrograms.filter((p) => p.courses.includes(course.code));
  const relatedPathways = interdisciplinaryAsPrograms.filter(
    (p) => p.courses.includes(course.code) || course.tags.includes(p.slug),
  );
  const scholars = facultyForCourse(course.key);

  return (
    <PageLayout>
      <Seo
        title={`${course.title} (${course.code}) — Syllabus & Overview | Scholars University`}
        description={`${course.summary} ${course.level} course in ${dept?.name ?? school?.name ?? "Scholars University"}.`}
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
          { label: "Syllabus estimate (hours)", value: String(course.hours) },
        ]}
      >
        <CourseAvailabilityLabel course={course} />
        {destination ? (
          <Button asChild><Link to={destination}>View available teaching</Link></Button>
        ) : (
          <Button asChild variant="outline"><Link to="/admissions">Enquire about availability</Link></Button>
        )}
        {school && (
          <Link to={`/schools/${school.slug}`} className="btn-ghost !px-4 !py-2 !text-sm">{school.name}</Link>
        )}
      </PageHeader>

      <section className="py-8 sm:py-10">
        <div className="container mx-auto grid gap-8 px-5 sm:px-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-8">
            {user && ["AI-101", "AI-110", "AI-201"].includes(course.code) && <Suspense fallback={<p role="status" className="text-sm text-muted-foreground">Loading academic review content…</p>}><CurriculumReview courseKey={course.key} /></Suspense>}
            <div className="space-y-3 text-sm text-muted-foreground">
              {teachingQuery.isPending ? <p role="status">Checking published teaching…</p> : teachingQuery.isError ? <p role="alert">Teaching availability could not be verified. No study link is offered. <Button variant="outline" size="sm" onClick={() => teachingQuery.refetch()}>Retry</Button></p> : teaching ? <>
                <h2 className="font-heading text-base text-foreground">Currently delivered: {teaching.title}</h2>
                <p>{teaching.modules.length} modules · {teaching.lessonCount} published lessons · {teaching.assignments.length} published assignments · {teaching.totalMinutes} estimated lesson minutes, excluding practice and assignments.</p>
                <p>The syllabus below describes the intended scope, not a guarantee that every topic is delivered. Syllabus hours are planning estimates, not verified total workload.</p>
                {user ? <details><summary className="cursor-pointer text-foreground">Published modules and lessons</summary><ul className="mt-2 space-y-3">{teaching.modules.map((m) => <li key={m.id}>{m.title}<ul className="ml-4 mt-1 list-disc">{(lessonTitles.data ?? []).filter((l) => l.module_id === m.id).map((l) => <li key={l.id}>{l.title}</li>)}</ul></li>)}</ul>{lessonTitles.isSuccess && lessonTitles.data.length === 0 && <p className="mt-2">Enrol in this course to see its lesson list.</p>}</details> : <p><Link to="/auth" className="text-primary underline underline-offset-4">Sign in</Link> to see the lesson list for this course.</p>}
                <h3 className="font-heading text-foreground">Assessment currently available</h3>
                <ul className="list-disc pl-5">{teaching.assignments.map((a) => <li key={a.id}>{a.title} · {a.max_points} points</li>)}</ul>
                <p>Completion certificates require completion of published lessons and passing their required quizzes. Assignment grades are recorded separately; no weighted course grade or separately weighted project is promised.</p>
              </> : <p>{written ? "The syllabus is available, but teaching is not yet available. Enrollment is not offered for this catalog entry." : "This is a planned catalog course. Teaching and enrollment are not yet available."}</p>}
            </div>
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
                  {user ? "Syllabus: intended modules & lessons" : "Syllabus: intended modules"}
                </h2>
                <div className="mt-3 space-y-4">
                  {written.modules.map((m) => (
                    <details key={m.title} className="rounded-2xl border border-border/50 bg-card/40 p-5">
                      <summary className="cursor-pointer font-heading text-sm text-foreground">{m.title}</summary>
                      <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">{m.summary}</p>
                      {user && (
                        <ul className="mt-3 space-y-1.5">
                          {m.lessons.map((l) => (
                            <li key={l} className="font-body text-sm text-muted-foreground">— {l}</li>
                          ))}
                        </ul>
                      )}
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
                  This is a planned catalog entry. A full syllabus and teaching are not yet available; no cohort date is confirmed.
                </p>
              </div>
            )}

            {written && (
              <div>
                <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                  Proposed practice project
                </h2>
                <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">{written.project}</p>
                <p className="mt-3 text-sm text-muted-foreground">A syllabus project idea, not a separately graded assessment unless explicitly listed in the available course.</p>
              </div>
            )}

            {scholars.length > 0 && (
              <div>
                <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                  Reference scholars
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
                <p className="mt-3 font-body text-sm text-muted-foreground">No catalog prerequisites listed. Teaching availability is shown above.</p>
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
