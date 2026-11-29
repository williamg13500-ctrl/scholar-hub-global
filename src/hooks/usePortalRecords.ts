import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { Tables } from "@/integrations/supabase/types";

const db = supabase;

/** Throws the first backend error so failures surface as errors, not as empty records. */
export function unwrapAll<T extends { data: unknown; error: unknown }[]>(results: T): T {
  const failed = results.find((r) => r.error);
  if (failed) throw failed.error;
  return results;
}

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
  quizzesPassed: number;
  totalQuizzes: number;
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
      const rows = (enrollments ?? []) as Tables<"enrollments">[];
      if (!rows.length) return [];

      const courseIds = rows.map((r) => r.course_id);
      const [coursesRes, assignmentsRes, submissionsRes, lessonsRes, attemptsRes] = await Promise.all([
        db.from("courses").select("*").in("id", courseIds),
        db.from("assignments").select("id, course_id, max_points").in("course_id", courseIds),
        db.from("submissions").select("assignment_id, grade").eq("user_id", user!.id),
        db.from("lessons").select("id, course_id").in("course_id", courseIds).eq("is_published", true),
        db.from("quiz_attempts").select("lesson_id, passed").eq("user_id", user!.id),
      ]);
      unwrapAll([coursesRes, assignmentsRes, submissionsRes, lessonsRes, attemptsRes]);

      const courses = (coursesRes.data ?? []) as Tables<"courses">[];
      const assignments = (assignmentsRes.data ?? []) as Tables<"assignments">[];
      const submissions = (submissionsRes.data ?? []) as Tables<"submissions">[];
      const lessons = (lessonsRes.data ?? []) as Pick<Tables<"lessons">, "id" | "course_id">[];
      const attempts = (attemptsRes.data ?? []) as Pick<Tables<"quiz_attempts">, "lesson_id" | "passed">[];

      const lessonIds = lessons.map((l) => l.id);
      const quizzesRes = lessonIds.length
        ? await db.from("quizzes").select("lesson_id").in("lesson_id", lessonIds)
        : { data: [], error: null };
      if (quizzesRes.error) throw quizzesRes.error;
      const quizLessonIds = new Set((quizzesRes.data ?? []).map((q) => q.lesson_id));
      const passedLessonIds = new Set(attempts.filter((a) => a.passed).map((a) => a.lesson_id));

      const courseById = new Map(courses.map((c) => [c.id, c] as const));
      const gradeByAssignment = new Map(
        submissions
          .filter((s) => s.grade !== null && s.grade !== undefined)
          .map((s) => [s.assignment_id, Number(s.grade)] as const),
      );

      return rows.map((e) => {
        const course = courseById.get(e.course_id);
        const courseAssignments = assignments.filter(
          (a) => a.course_id === e.course_id && gradeByAssignment.has(a.id),
        );
        const graded = courseAssignments.reduce(
          (sum, a) => sum + (gradeByAssignment.get(a.id) ?? 0),
          0,
        );
        const possible = courseAssignments.reduce((sum, a) => sum + (a.max_points ?? 0), 0);
        const courseQuizLessons = lessons.filter(
          (l) => l.course_id === e.course_id && quizLessonIds.has(l.id),
        );
        const quizzesPassed = courseQuizLessons.filter((l) => passedLessonIds.has(l.id)).length;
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
          quizzesPassed,
          totalQuizzes: courseQuizLessons.length,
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
      const certs = (data ?? []) as Array<
        Tables<"certificates"> & {
          type?: string | null;
          status?: string | null;
          title?: string | null;
          program_slug?: string | null;
          completed_at?: string | null;
          recipient_name?: string | null;
        }
      >;
      if (!certs.length) return [];
      const courseIds = certs
        .map((c) => c.course_id)
        .filter((id): id is string => typeof id === "string" && id.length > 0);
      const byId = new Map<string, string>();
      if (courseIds.length > 0) {
        const { data: courseData, error: courseError } = await db
          .from("courses")
          .select("id, title")
          .in("id", courseIds);
        if (courseError) throw courseError;
        const courses = (courseData ?? []) as Tables<"courses">[];
        for (const course of courses) byId.set(course.id, course.title);
      }
      return certs.map((c) => {
        const certificateType: "course" | "program" = c.type === "program" ? "program" : "course";
        const certificateStatus: "active" | "revoked" = c.status === "revoked" ? "revoked" : "active";
        return {
          ...c,
          certificateType,
          certificateStatus,
          courseTitle:
            c.title ??
            (c.course_id ? byId.get(c.course_id) : undefined) ??
            (certificateType === "program" ? c.program_slug ?? "Program" : "Course"),
        };
      });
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
      const { data: enrollments, error: enrollError } = await db
        .from("enrollments")
        .select("course_id")
        .eq("user_id", user!.id);
      if (enrollError) throw enrollError;
      const courseIds = ((enrollments ?? []) as Tables<"enrollments">[]).map((e) => e.course_id);
      if (!courseIds.length) return [];

      const [assignmentsRes, coursesRes, submissionsRes] = await Promise.all([
        db
          .from("assignments")
          .select("*")
          .in("course_id", courseIds)
          .eq("published", true)
          .order("order_index"),
        db.from("courses").select("id, title").in("id", courseIds),
        db.from("submissions").select("*").eq("user_id", user!.id),
      ]);
      unwrapAll([assignmentsRes, coursesRes, submissionsRes]);

      const assignments = (assignmentsRes.data ?? []) as Tables<"assignments">[];
      const courses = (coursesRes.data ?? []) as Tables<"courses">[];
      const submissions = (submissionsRes.data ?? []) as Tables<"submissions">[];

      const titleById = new Map(courses.map((c) => [c.id, c.title] as const));
      const subByAssignment = new Map(
        submissions.map((s) => [s.assignment_id, s] as const),
      );

      return assignments.map((a) => {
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
          dueAt: a.due_date ?? null,
          maxPoints: a.max_points ?? null,
          status,
          grade: sub?.grade ?? null,
        };
      });
    },
  });
};

export interface LectureRow {
  id: string;
  courseId: string;
  courseTitle: string;
  moduleTitle: string | null;
  title: string;
  objective: string | null;
  minutes: number;
  completed: boolean;
  lastOpenedAt: string | null;
}

/** The lecture library: every published lesson across the student's enrolled courses. */
export const useMyLectures = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["portal", "lectures", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<LectureRow[]> => {
      const { data: enrollments, error } = await db
        .from("enrollments")
        .select("course_id")
        .eq("user_id", user!.id);
      if (error) throw error;
      const courseIds = ((enrollments ?? []) as Tables<"enrollments">[]).map((e) => e.course_id);
      if (!courseIds.length) return [];

      const [lessonsRes, coursesRes, modulesRes, progressRes] = await Promise.all([
        db
          .from("lessons")
          .select("*")
          .in("course_id", courseIds)
          .eq("is_published", true)
          .order("order_index"),
        db.from("courses").select("id, title").in("id", courseIds),
        db.from("modules").select("id, title").in("course_id", courseIds),
        db.from("lesson_progress").select("*").eq("user_id", user!.id),
      ]);
      unwrapAll([lessonsRes, coursesRes, modulesRes, progressRes]);

      const lessons = (lessonsRes.data ?? []) as Tables<"lessons">[];
      const courses = (coursesRes.data ?? []) as Tables<"courses">[];
      const modules = (modulesRes.data ?? []) as Tables<"modules">[];
      const progress = (progressRes.data ?? []) as Tables<"lesson_progress">[];

      const courseTitle = new Map(courses.map((c) => [c.id, c.title] as const));
      const moduleTitle = new Map(modules.map((m) => [m.id, m.title] as const));
      const progressByLesson = new Map(progress.map((p) => [p.lesson_id, p] as const));

      return lessons.map((l) => {
        const p = progressByLesson.get(l.id);
        return {
          id: l.id,
          courseId: l.course_id,
          courseTitle: courseTitle.get(l.course_id) ?? "Course",
          moduleTitle: l.module_id ? (moduleTitle.get(l.module_id) ?? null) : null,
          title: l.title,
          objective: l.objective ?? null,
          minutes: l.estimated_minutes ?? 0,
          completed: !!p?.completed,
          lastOpenedAt: p?.last_opened_at ?? null,
        };
      });
    },
  });
};
