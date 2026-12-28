import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { PublishedTeaching } from "@/lib/courseAvailability";

/** Public metadata only: lesson COUNTS and minutes, never lesson titles, bodies, quiz answers or submissions. */
export const usePublishedTeaching = () => useQuery({
  queryKey: ["published-teaching"],
  staleTime: 60_000,
  queryFn: async (): Promise<PublishedTeaching[]> => {
    const [courses, modules, summary, assignments] = await Promise.all([
      supabase.from("courses").select("id,slug,catalog_code,title").eq("published", true).eq("status", "published"),
      supabase.from("modules").select("id,course_id,title").order("order_index"),
      supabase.rpc("course_teaching_summary"),
      supabase.from("assignments").select("id,course_id,title,max_points").eq("published", true).order("order_index"),
    ]);
    const failed = [courses, modules, summary, assignments].find((result) => result.error);
    if (failed?.error) throw new Error("Course availability could not be verified. Please try again.");
    const counts = new Map((summary.data ?? []).map((s) => [s.course_id, s]));
    return (courses.data ?? []).map((course) => ({
      ...course,
      modules: (modules.data ?? []).filter((m) => m.course_id === course.id),
      lessonCount: counts.get(course.id)?.lesson_count ?? 0,
      totalMinutes: counts.get(course.id)?.total_minutes ?? 0,
      assignments: (assignments.data ?? []).filter((a) => a.course_id === course.id),
    }));
  },
});

/** Lesson titles for one course. Signed-in only; once the learning RLS is applied the database returns them to enrolled students and admins only. */
export const useCourseLessonTitles = (courseId: string | undefined, enabled: boolean) => useQuery({
  queryKey: ["course-lesson-titles", courseId],
  enabled: enabled && !!courseId,
  queryFn: async () => {
    const { data, error } = await supabase
      .from("lessons")
      .select("id,module_id,title")
      .eq("course_id", courseId as string)
      .eq("is_published", true)
      .order("order_index");
    if (error) throw error;
    return data ?? [];
  },
});
