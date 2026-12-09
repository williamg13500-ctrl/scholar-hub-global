import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { faculty as staticFaculty } from "@/data/faculty";
import { mergeFaculty, type FacultyInput, type FacultyRow, type LectureInput } from "@/lib/facultyAdmin";

export interface LectureRow extends LectureInput {
  id: string;
  updated_at: string;
}

const FACULTY_COLS =
  "id, slug, name, title, affiliation, region, country, expertise, bio, profile_url, relationship_status, school_slugs, published";
const LECTURE_COLS =
  "id, slug, title, summary, topic, faculty_id, course_id, video_url, source_url, license, duration_minutes, published, updated_at";

export const useLectureCourseOptions = () =>
  useQuery({
    queryKey: ["lecture-course-options"],
    queryFn: async () => {
      const { data, error } = await supabase.from("courses").select("id, title").order("title");
      if (error) throw error;
      return data ?? [];
    },
    staleTime: 60_000,
  });

/** Rows visible to the current user. RLS returns only published rows unless the user is an admin. */
export const useFacultyRows = (opts: { onlyPublished?: boolean } = {}) =>
  useQuery({
    queryKey: ["faculty-members", opts.onlyPublished ?? false],
    queryFn: async () => {
      let q = supabase.from("faculty_members").select(FACULTY_COLS).order("name");
      if (opts.onlyPublished) q = q.eq("published", true);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as FacultyRow[];
    },
  });

export const useLectureRows = (opts: { onlyPublished?: boolean } = {}) =>
  useQuery({
    queryKey: ["faculty-lectures", opts.onlyPublished ?? false],
    queryFn: async () => {
      let q = supabase.from("faculty_lectures").select(LECTURE_COLS).order("title");
      if (opts.onlyPublished) q = q.eq("published", true);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as LectureRow[];
    },
  });

/** Public directory: verified static references merged with published database profiles. */
export const usePublicFaculty = () => {
  const q = useFacultyRows({ onlyPublished: true });
  return { ...q, faculty: mergeFaculty(staticFaculty, q.data ?? []) };
};

type Table = "faculty_members" | "faculty_lectures";

export const useSaveRecord = (table: Table) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, values }: { id?: string; values: FacultyInput | LectureInput }) => {
      const query = id
        ? supabase.from(table).update(values as never).eq("id", id).select("id")
        : supabase.from(table).insert(values as never).select("id");
      const { data, error } = await query;
      if (error) throw error;
      if (!data || data.length === 0) throw { code: "42501" };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [table.replace("_", "-")] }),
  });
};

export const useDeleteRecord = (table: Table) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.from(table).delete().eq("id", id).select("id");
      if (error) throw error;
      if (!data || data.length === 0) throw { code: "42501" };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [table.replace("_", "-")] }),
  });
};
