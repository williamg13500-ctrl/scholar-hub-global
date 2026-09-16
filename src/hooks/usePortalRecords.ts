import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const db = supabase as any;

export interface RecordRow {
  courseId: string;
  title: string;
  catalogCode: string | null;
  slug: string | null;
  level: string | null;
  subject: string | null;
  progress: number;
  completed: boolean;
  enrolledAt: string | null;
  completedAt: string | null;
  gradedPoints: number | null;
  possiblePoints: number | null;
}


/** Transcript-style rows built only from real enrolment, progress and grade records. */
export const useAcademicRecord = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["portal", "record", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<RecordRow[]> => {
      const { data: enrollments, error } = await db
        .from("enrollments")
        .select("*")
        .eq("user_id", user!.id)
        .order("enrolled_at", { ascending: false });
      if (error) throw error;
      const rows = (enrollments ?? []) as any[];
      if (!rows.length) return [];

      const courseIds = rows.map((r) => r.course_id);
      const [{ data: courses }, { data: assignments }, { data: submissions }] = await Promise.all([
        db.from("courses").select("*").in("id", courseIds),
        db.from("assignments").select("id, course_id, max_points").in("course_id", courseIds),
        db.from("submissions").select("assignment_id, grade").eq("user_id", user!.id),
      ]);

      const courseById = new Map(((courses ?? []) as any[]).map((c) => [c.id, c]));
      const gradeByAssignment = new Map(
        ((submissions ?? []) as any[])
          .filter((s) => s.grade !== null && s.grade !== undefined)
          .map((s) => [s.assignment_id, Number(s.grade)]),
      );

      return rows.map((e) => {
        const course = courseById.get(e.course_id);
        const courseAssignments = ((assignments ?? []) as any[]).filter(
          (a) => a.course_id === e.course_id && gradeByAssignment.has(a.id),
        );
        const graded = courseAssignments.reduce(
          (sum, a) => sum + (gradeByAssignment.get(a.id) ?? 0),
          0,
        );
        const possible = courseAssignments.reduce((sum, a) => sum + (a.max_points ?? 0), 0);
        return {
          courseId: e.course_id,
          title: course?.title ?? "Course",
          catalogCode: course?.catalog_code ?? null,
          slug: course?.slug ?? null,
          level: course?.level ?? null,


          subject: course?.subject ?? course?.category ?? null,
          progress: e.progress ?? 0,
          completed: (e.progress ?? 0) >= 100,
          enrolledAt: e.enrolled_at ?? null,
          completedAt: e.completed_at ?? null,
          gradedPoints: courseAssignments.length ? graded : null,
          possiblePoints: courseAssignments.length ? possible : null,
        };
      });
    },
  });
};

/** Certificates already issued to the signed-in student. */
export const useMyCredentials = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["portal", "credentials", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await db
        .from("certificates")
        .select("*")
        .eq("user_id", user!.id)
        .order("issued_at", { ascending: false });
      if (error) throw error;
      const certs = (data ?? []) as any[];
      if (!certs.length) return [];
      const { data: courses } = await db
        .from("courses")
        .select("id, title")
        .in("id", certs.map((c) => c.course_id));
      const byId = new Map(((courses ?? []) as any[]).map((c) => [c.id, c.title]));
      return certs.map((c) => ({ ...c, courseTitle: byId.get(c.course_id) ?? "Course" }));
    },
  });
};

export interface AssignmentRow {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  dueAt: string | null;
  maxPoints: number | null;
  status: "not_started" | "draft" | "submitted" | "graded";
  grade: number | null;
}

/** Every published assignment across the student's enrolled courses, with submission status. */
export const useMyAssignments = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["portal", "assignments", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<AssignmentRow[]> => {
      const { data: enrollments } = await db
        .from("enrollments")
        .select("course_id")
        .eq("user_id", user!.id);
      const courseIds = ((enrollments ?? []) as any[]).map((e) => e.course_id);
      if (!courseIds.length) return [];

      const [{ data: assignments }, { data: courses }, { data: submissions }] = await Promise.all([
        db
          .from("assignments")
          .select("*")
          .in("course_id", courseIds)
          .eq("published", true)
          .order("order_index"),
        db.from("courses").select("id, title").in("id", courseIds),
        db.from("submissions").select("*").eq("user_id", user!.id),
      ]);

      const titleById = new Map(((courses ?? []) as any[]).map((c) => [c.id, c.title]));
      const subByAssignment = new Map(
        ((submissions ?? []) as any[]).map((s) => [s.assignment_id, s]),
      );

      return ((assignments ?? []) as any[]).map((a) => {
        const sub = subByAssignment.get(a.id);
        const status: AssignmentRow["status"] = !sub
          ? "not_started"
          : sub.grade !== null && sub.grade !== undefined
            ? "graded"
            : sub.submitted_at
              ? "submitted"
              : "draft";
        return {
          id: a.id,
          courseId: a.course_id,
          courseTitle: titleById.get(a.course_id) ?? "Course",
          title: a.title,
          dueAt: a.due_at ?? null,
          maxPoints: a.max_points ?? null,
          status,
          grade: sub?.grade ?? null,
        };
      });
    },
  });
};
