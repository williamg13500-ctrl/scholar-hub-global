import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import type { CurriculumPackage } from "@/lib/curriculum";
import LessonMarkdown from "@/components/lesson/LessonMarkdown";
import CourseAvailabilityLabel from "@/components/CourseAvailabilityLabel";
import { getCourseByKey, getSchoolBySlug } from "@/data/catalog";
import { getDepartment } from "@/data/university";
import { Button } from "@/components/ui/button";

/** Review data is retrieved only through the authenticated server boundary. */
export default function CurriculumReview({ courseKey }: { courseKey?: string }) {
  const { user } = useAuth();
  const review = useQuery({
    queryKey: ["curriculum-review", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke<CurriculumPackage>("curriculum-review");
      if (error || !data) throw new Error("Academic review material is unavailable.");
      return data;
    },
  });
  if (!user) return <p>Please sign in to read academic review material.</p>;
  if (review.isPending) return <p role="status">Loading academic review material…</p>;
  if (review.isError || !review.data) return <p role="alert">Academic review material is unavailable. Please try again later.</p>;
  return <ReviewContent key={user.id} curriculum={review.data} courseKey={courseKey} />;
}

function ReviewContent({ curriculum, courseKey }: { curriculum: CurriculumPackage; courseKey?: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const courses = curriculum.courses.filter((c) => !courseKey || c.key === courseKey);
  const lesson = courses.flatMap((c) => c.modules.flatMap((m) => m.lessons)).find((l) => l.id === selected);
  const owner = getDepartment(curriculum.program.ownerDepartment);
  const school = getSchoolBySlug(curriculum.program.schoolSlug);
  return <section className="min-w-0 space-y-5" aria-labelledby="curriculum-review-title">
    <h2 id="curriculum-review-title" className="font-heading text-xl text-foreground">Proposed academic curriculum · review edition</h2>
    <p className="text-sm text-muted-foreground">Source-authored teaching for academic review, not a promise of current delivery. Faculty assignment is unassigned. No degree, credit or new credential is offered by this proposal.</p>
    <p className="text-sm text-muted-foreground">Scholars University → {school?.name} → {owner?.name} → AI Foundations → sequenced courses, modules, lessons and assessments.</p>
    {!courseKey && <>
      <p className="text-sm text-muted-foreground">{curriculum.program.rationale}</p>
      <p className="text-sm text-muted-foreground">{curriculum.program.scheduleNote}</p>
      <ol className="list-decimal space-y-2 pl-5 text-sm text-foreground">{curriculum.program.stages.map((stage) => <li key={stage.id}>{stage.level}, instructional block {stage.semester} · {stage.weeks} proposed weeks · {stage.codes.join(", ")}</li>)}</ol>
      <p className="text-sm text-muted-foreground">Supporting disciplines: {curriculum.program.supportingDepartments.map((slug) => getDepartment(slug)?.name).join("; ")}. These are proposed responsibilities, not faculty appointments.</p>
    </>}
    {courses.map((course) => {
      const catalog = getCourseByKey(course.key);
      const hours = (course.workload.guidedMinutes + course.workload.practiceMinutes + course.workload.assessmentMinutes) / 60;
      return <div key={course.code} className="space-y-3 border-t border-border pt-5">
        <h3 className="font-heading text-lg text-foreground"><Link to={`/courses/${course.key}`} className="underline underline-offset-4">{course.code} · {course.title}</Link></h3>
        {catalog && <CourseAvailabilityLabel course={catalog} />}
        <p className="text-sm text-muted-foreground">Review edition: {course.modules.length} modules, {course.modules.reduce((sum, m) => sum + m.lessons.length, 0)} authored lessons · provisional {hours.toFixed(1)} hours ({course.workload.guidedMinutes} guided minutes, {course.workload.practiceMinutes} practice minutes, {course.workload.assessmentMinutes} assessment minutes). Not a verified workload or credit value.</p>
        <p className="text-sm text-muted-foreground">Proposed prerequisites: {course.prerequisites.join(", ") || "readiness diagnostic"}. {course.readiness.join(" ")}</p>
        <h4 className="font-heading text-sm text-foreground">Measurable learning outcomes</h4>
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{course.outcomes.map((o) => <li key={o.id}>{o.text}</li>)}</ul>
        {course.modules.map((module) => <details key={module.id} className="border-b border-border pb-3">
          <summary className="cursor-pointer font-heading text-sm text-foreground">{module.sequence}. {module.title}</summary>
          <ul className="mt-3 space-y-2">{module.lessons.map((l) => <li key={l.id} className="space-y-1">
            <Button variant="ghost" className="h-auto w-full justify-start whitespace-normal text-left" onClick={() => setSelected(l.id)} aria-pressed={selected === l.id}>Week {l.week}: {l.title}</Button>
            <p className="text-xs text-muted-foreground">{l.objective || l.outcome} · {l.minutes} guided minutes + {l.practiceMinutes} proposed practice minutes</p>
          </li>)}</ul>
        </details>)}
        <h4 className="font-heading text-sm text-foreground">Proposed practical assessments and rubrics</h4>
        {course.assessments.map((a) => <details key={a.id} className="border-b border-border pb-3">
          <summary className="cursor-pointer text-sm text-foreground">{a.title} · proposed {a.maxPoints}-point rubric, not official marks</summary>
          <p className="mt-3 text-sm text-muted-foreground">{a.instructions}</p>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-muted-foreground">{a.rubric.map((r) => <li key={r.id}>{r.label} · proposed {r.points} points<p className="mt-1 text-xs">{r.descriptors.strong} Developing: {r.descriptors.developing} Insufficient: {r.descriptors.insufficient}</p></li>)}</ul>
          <p className="mt-3 text-xs text-muted-foreground">{a.feedback}</p>
        </details>)}
      </div>;
    })}
    {lesson && <div className="space-y-3 border-t border-border pt-5" role="region" aria-label="Selected review lesson" aria-live="polite">
      <h3 className="font-heading text-lg text-foreground">{lesson.title}</h3>
      <p className="text-sm text-muted-foreground">{lesson.objective || lesson.outcome} · Academic review edition. Reading here does not save progress or affect official assessment.</p>
      <div className="prose prose-sm prose-invert max-w-none"><LessonMarkdown content={lesson.content} /></div>
      <p className="border-t border-border pt-3 text-xs text-muted-foreground">Everything you need for this lesson is on this page. Sources our authors consulted are kept in the staff edition for academic verification; they are not required reading.</p>
    </div>}
    <details><summary className="cursor-pointer text-sm text-foreground">Review and progression requirements</summary><p className="mt-3 text-sm text-muted-foreground">{curriculum.program.progressionPolicy}</p><ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-muted-foreground">{curriculum.reviewRequired.map((r) => <li key={r}>{r}</li>)}</ul></details>
  </section>;
}