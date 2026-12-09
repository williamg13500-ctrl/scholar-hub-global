import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { PublishedTeaching } from "@/lib/courseAvailability";

/** Public catalogue receives aggregate availability only; lesson/module/assignment records stay protected. */
export const usePublishedTeaching = () => useQuery({
  queryKey: ["published-teaching"],
  staleTime: 60_000,
  queryFn: async (): Promise<PublishedTeaching[]> => {
    const [courses, summary] = await Promise.all([
      supabase.from("courses")
        .select("id,slug,catalog_code,title")
        .eq("published", true)
        .eq("status", "published"),
      supabase.rpc("course_teaching_summary"),
    ]);
    if (courses.error || summary.error) {
      throw new Error("Course availability could not be verified. Please try again.");
    }
    const byCourse = new Map((summary.data ?? []).map((row) => [row.course_id, row]));
    return (courses.data ?? [])
      .map((course) => {
        const aggregate = byCourse.get(course.id);
        return {
          ...course,
          lesson_count: aggregate?.lesson_count ?? 0,
          total_minutes: aggregate?.total_minutes ?? 0,
        };
      })
      .filter((course) => course.lesson_count > 0);
  },
});
