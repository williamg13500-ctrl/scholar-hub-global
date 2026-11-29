import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { PublishedTeaching } from "@/lib/courseAvailability";

/** Public metadata only: no lesson bodies, quiz answers, submissions or private fields. */
export const usePublishedTeaching = () => useQuery({
  queryKey: ["published-teaching"],
  staleTime: 60_000,
  queryFn: async (): Promise<PublishedTeaching[]> => {
    const [courses, modules, lessons, assignments] = await Promise.all([
      supabase.from("courses").select("id,slug,catalog_code,title").eq("published", true).eq("status", "published"),
      supabase.from("modules").select("id,course_id,title").order("order_index"),
      supabase.from("lessons").select("id,course_id,module_id,title,estimated_minutes").eq("is_published", true).order("order_index"),
      supabase.from("assignments").select("id,course_id,title,max_points").eq("published", true).order("order_index"),
    ]);
    const failed = [courses, modules, lessons, assignments].find((result) => result.error);
    if (failed?.error) throw new Error("Course availability could not be verified. Please try again.");
    return (courses.data ?? []).map((course) => ({
      ...course,
      modules: (modules.data ?? []).filter((m) => m.course_id === course.id),
      lessons: (lessons.data ?? []).filter((l) => l.course_id === course.id),
      assignments: (assignments.data ?? []).filter((a) => a.course_id === course.id),
    }));
  },
});