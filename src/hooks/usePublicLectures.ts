import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { groupPublicLectures, type LectureGroup } from "@/lib/publicDirectories";

/** Published courses and lessons that visitors may already read; lesson bodies are never fetched here. */
export const usePublicLectures = () =>
  useQuery({
    queryKey: ["public-lectures"],
    queryFn: async (): Promise<LectureGroup[]> => {
      const [courses, lessons, modules] = await Promise.all([
        supabase.from("courses").select("id, title, subject").eq("status", "published").order("subject").order("order_index"),
        supabase
          .from("lessons")
          .select("id, course_id, module_id, title, objective, estimated_minutes, order_index")
          .eq("is_published", true),
        supabase.from("modules").select("id, title"),
      ]);
      const failed = [courses, lessons, modules].find((r) => r.error);
      if (failed?.error) throw failed.error;
      return groupPublicLectures(courses.data ?? [], lessons.data ?? [], modules.data ?? []);
    },
  });
