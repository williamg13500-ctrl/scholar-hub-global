import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { unwrapAll } from "@/hooks/usePortalRecords";
import type { Tables } from "@/integrations/supabase/types";

const db = supabase;

export interface AcademyCourse {
  id: string;
  slug: string | null;
  title: string;
  description: string | null;
  subject: string | null;
  category: string;
  level: string | null;
  icon: string;
  skills: string[];
  objectives: string[];
  duration: string | null;
  estimated_minutes: number;
  instructor_name: string;
  content_source: string;
  license: string | null;
  source_url: string | null;
  status: string;
  created_at: string;
}

export interface AcademyModule {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  order_index: number;
}

export interface AcademyLesson {
  id: string;
  course_id: string;
  module_id: string | null;
  title: string;
  slug: string | null;
  description: string | null;
  objective: string | null;
  content: string | null;
  video_url: string | null;
  transcript?: string | null;
  video_caption_note?: string | null;
  reading_url: string | null;
  estimated_minutes: number;
  order_index: number;
  is_published: boolean;
}

export interface LessonResource {
  id: string;
  lesson_id: string;
  title: string;
  resource_type: string;
  url: string;
  source: string | null;
  license: string | null;
  attribution: string | null;
}

export interface QuizQuestion {
  id: string;
  quiz_id: string;
  question: string;
  question_type: string;
  options: string[];
  correct_answer?: number;
  explanation?: string | null;
  order_index: number;
}

export interface LessonQuiz {
  id: string;
  lesson_id: string;
  title: string;
  passing_score: number;
  questions: QuizQuestion[];
}

/** Published catalog with real lesson counts. */
export const useCatalog = () =>
  useQuery({
    queryKey: ["academy", "catalog"],
    queryFn: async () => {
      const [{ data: courses, error }, { data: summary, error: summaryError }] = await Promise.all([
        db.from("courses").select("*").eq("status", "published").order("subject").order("order_index"),
        db.rpc("course_teaching_summary"),
      ]);
      if (error) throw error;
      if (summaryError) throw summaryError;
      const byCourse = new Map((summary ?? []).map((row) => [row.course_id, row]));
      return ((courses ?? []) as AcademyCourse[])
        .map((course) => {
          const aggregate = byCourse.get(course.id);
          return {
            ...course,
            lessonCount: aggregate?.lesson_count ?? 0,
            totalMinutes: aggregate?.total_minutes ?? course.estimated_minutes ?? 0,
          };
        })
        .filter((course) => course.lessonCount > 0);
    },
    staleTime: 60 * 1000,
  });

/** Full course: modules, published lessons, quizzes, and the signed-in student's real progress. */
export const useCourseDetail = (slugOrId?: string) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["academy", "course", slugOrId, user?.id],
    enabled: !!slugOrId,
    queryFn: async () => {
      const isUuid = /^[0-9a-f-]{36}$/i.test(slugOrId!);
      const { data: course, error } = await db
        .from("courses")
        .select("*")
        .eq(isUuid ? "id" : "slug", slugOrId)
        .maybeSingle();
      if (error) throw error;
      if (!course) return null;

      const [modulesRes, lessonsRes] = await Promise.all([
        db.from("modules").select("*").eq("course_id", course.id).order("order_index"),
        db
          .from("lessons")
          .select("*")
          .eq("course_id", course.id)
          .eq("is_published", true)
          .order("order_index"),
      ]);
      unwrapAll([modulesRes, lessonsRes]);
      const modules = modulesRes.data;
      const lessons = lessonsRes.data;

      const lessonIds = ((lessons ?? []) as AcademyLesson[]).map((l) => l.id);
      const quizzesRes = lessonIds.length
        ? await db.from("quizzes").select("id, lesson_id, title, passing_score").in("lesson_id", lessonIds)
        : { data: [] as QuizSummary[], error: null };
      if (quizzesRes.error) throw quizzesRes.error;
      const quizzes = quizzesRes.data;

      let enrollment: Tables<"enrollments"> | null = null;
      let progress: Tables<"lesson_progress">[] = [];
      let attempts: Tables<"quiz_attempts">[] = [];
      if (user) {
        const [enrRes, progRes, attRes] = await Promise.all([
          db.from("enrollments").select("*").eq("user_id", user.id).eq("course_id", course.id).maybeSingle(),
          lessonIds.length
            ? db.from("lesson_progress").select("*").eq("user_id", user.id).in("lesson_id", lessonIds)
            : Promise.resolve({ data: [], error: null }),
          lessonIds.length
            ? db.from("quiz_attempts").select("*").eq("user_id", user.id).in("lesson_id", lessonIds)
            : Promise.resolve({ data: [], error: null }),
        ]);
        unwrapAll([enrRes, progRes, attRes]);
        enrollment = enrRes.data;
        progress = progRes.data ?? [];
        attempts = attRes.data ?? [];
      }

      type QuizSummary = Pick<Tables<"quizzes">, "id" | "lesson_id" | "title" | "passing_score">;
      const quizByLesson = new Map<string, QuizSummary>();
      for (const q of (quizzes ?? [])) quizByLesson.set(q.lesson_id, q);
      const completedIds = new Set(progress.filter((p) => p.completed).map((p) => p.lesson_id));
      const passedLessonIds = new Set(attempts.filter((a) => a.passed).map((a) => a.lesson_id));
      const attemptsByLesson = new Map<string, Tables<"quiz_attempts">[]>();
      for (const a of attempts) {
        const list = attemptsByLesson.get(a.lesson_id) ?? [];
        list.push(a);
        attemptsByLesson.set(a.lesson_id, list);
      }

      const decorated = ((lessons ?? []) as AcademyLesson[]).map((l) => {
        const quiz = quizByLesson.get(l.id);
        const quizPassed = !quiz || passedLessonIds.has(l.id);
        const lessonAttempts = attemptsByLesson.get(l.id) ?? [];
        const bestQuizPercent = lessonAttempts.length
          ? lessonAttempts.reduce((m, a) => Math.max(m, a.percent ?? 0), 0)
          : null;
        return {
          ...l,
          quiz: quiz ?? null,
          quizPassed,
          bestQuizPercent,
          quizAttemptsCount: lessonAttempts.length,
          markedComplete: completedIds.has(l.id),
          requirementsMet: completedIds.has(l.id) && quizPassed,
        };
      });

      const done = decorated.filter((l) => l.requirementsMet).length;
      const progressPct = decorated.length ? Math.round((done / decorated.length) * 100) : 0;
      const nextLesson = decorated.find((l) => !l.requirementsMet) ?? decorated[decorated.length - 1] ?? null;

      return {
        course: course as AcademyCourse,
        modules: ((modules ?? []) as AcademyModule[]).map((m) => ({
          ...m,
          lessons: decorated.filter((l) => l.module_id === m.id),
        })),
        lessons: decorated,
        enrollment,
        progressPct,
        completedCount: done,
        nextLesson,
      };
    },
  });
};

/** One lesson with its resources, quiz, questions and the student's attempts. */
export const useLessonDetail = (lessonId?: string) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["academy", "lesson", lessonId, user?.id],
    enabled: !!lessonId,
    queryFn: async () => {
      const { data: lesson, error } = await db.from("lessons").select("*").eq("id", lessonId).maybeSingle();
      if (error) throw error;
      if (!lesson) return null;

      const [resourcesRes, quizRes, moduleRes] = await Promise.all([
        db.from("lesson_resources").select("*").eq("lesson_id", lessonId).order("order_index"),
        db.from("quizzes").select("*").eq("lesson_id", lessonId).maybeSingle(),
        lesson.module_id
          ? db.from("modules").select("*").eq("id", lesson.module_id).maybeSingle()
          : Promise.resolve({ data: null, error: null }),
      ]);
      unwrapAll([resourcesRes, quizRes, moduleRes]);
      const resources = resourcesRes.data;
      const quiz = quizRes.data;
      const module_ = moduleRes.data;

      let questions: QuizQuestion[] = [];
      if (quiz) {
        const { data, error: qError } = await db
          .from("quiz_questions_public")
          .select("id, quiz_id, lesson_id, question, question_type, options, order_index")
          .eq("quiz_id", quiz.id)
          .order("order_index");
        if (qError) throw qError;
        questions = ((data ?? [])).map((q) => ({
          ...q,
          options: Array.isArray(q.options)
            ? q.options
            : typeof q.options === "string"
              ? JSON.parse(q.options)
              : [],
        }));
      }

      let attempts: Tables<"quiz_attempts">[] = [];
      let progress: Tables<"lesson_progress"> | null = null;
      if (user) {
        const [attRes, progRes] = await Promise.all([
          db
            .from("quiz_attempts")
            .select("*")
            .eq("user_id", user.id)
            .eq("lesson_id", lessonId)
            .order("created_at", { ascending: false })
            .limit(10),
          db.from("lesson_progress").select("*").eq("user_id", user.id).eq("lesson_id", lessonId).maybeSingle(),
        ]);
        unwrapAll([attRes, progRes]);
        attempts = attRes.data ?? [];
        progress = progRes.data;
      }

      return {
        lesson: lesson as AcademyLesson,
        module: module_ as AcademyModule | null,
        resources: (resources ?? []) as LessonResource[],
        quiz: quiz ? ({ ...quiz, questions } as LessonQuiz) : null,
        attempts,
        progress,
        completed: !!progress?.completed,
        quizPassed: attempts.some((a) => a.passed),
      };
    },
  });
};

export const useEnrollInCourse = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (courseId: string) => {
      if (!user) throw new Error("Sign in to enroll");

      const readExisting = () => db.from("enrollments")
        .select("status")
        .eq("user_id", user.id)
        .eq("course_id", courseId)
        .maybeSingle();
      const { data: existing, error: lookupError } = await readExisting();
      if (lookupError) throw lookupError;

      if (existing) {
        if (existing.status === "pending" || existing.status === "active") {
          return { status: existing.status, alreadyRequested: true };
        }
        throw new Error(`Your existing enrollment is ${existing.status}. Contact an administrator if you need it reviewed again.`);
      }

      const { error } = await db.from("enrollments")
        .insert({ user_id: user.id, course_id: courseId });
      if (error?.code === "23505") {
        // A second tab may have submitted between the lookup and insert.
        const { data: duplicate, error: duplicateError } = await readExisting();
        if (duplicateError) throw duplicateError;
        if (duplicate && (duplicate.status === "pending" || duplicate.status === "active")) {
          return { status: duplicate.status, alreadyRequested: true };
        }
      }
      if (error) throw error;
      return { status: "pending", alreadyRequested: false };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["academy"] });
      qc.invalidateQueries({ queryKey: ["enrollments"] });
      qc.invalidateQueries({ queryKey: ["portal"] });
    },
  });
};

/** Records that the student opened a lesson (used by Continue Learning). */
export const useTouchLesson = () => {
  const { user } = useAuth();
  return useMutation({
    mutationFn: async ({ lessonId, courseId }: { lessonId: string; courseId: string }) => {
      void courseId; // Retained for existing callers; enrollment rows are no longer mutated here.
      if (!user) return;
      const { error: progressErr } = await db.from("lesson_progress").upsert(
        { user_id: user.id, lesson_id: lessonId, last_opened_at: new Date().toISOString() },
        { onConflict: "user_id,lesson_id", ignoreDuplicates: false },
      );
      if (progressErr) throw progressErr;
      // Enrollment rows are administrator-controlled approval records.
      // Keep student activity in lesson_progress; never mutate enrollment state here.
    },
  });
};

export const useMarkLessonComplete = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ lessonId }: { lessonId: string; courseId: string }) => {
      if (!user) throw new Error("Not signed in");
      const { error } = await db.from("lesson_progress").upsert(
        {
          user_id: user.id,
          lesson_id: lessonId,
          completed: true,
          progress_percent: 100,
          completed_at: new Date().toISOString(),
          last_opened_at: new Date().toISOString(),
        },
        { onConflict: "user_id,lesson_id" },
      );
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["academy"] });
      qc.invalidateQueries({ queryKey: ["portal"] });
    },
  });
};

export const useSubmitQuizAttempt = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      quiz,
      lessonId,
      answers,
    }: {
      quiz: LessonQuiz;
      lessonId: string;
      answers: (number | null)[];
    }) => {
      if (!user) throw new Error("Not signed in");
      const { data, error } = await db.rpc("grade_quiz", {
        _lesson_id: lessonId,
        _answers: answers,
        _quiz_id: quiz.id,
      });
      if (error) throw error;
      const r = data as {
        score: number;
        total: number;
        percent: number;
        passed: boolean;
        answers_revealed?: boolean;
        attempts_remaining?: number;
        questions: { id: string; correct_answer: number | null; explanation: string | null; is_correct: boolean }[];
      };
      return r;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["academy"] });
      qc.invalidateQueries({ queryKey: ["portal"] });
    },
  });
};

/** The signed-in student's certificate for a course, if issued. */
export const useCourseCertificate = (courseId?: string) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["academy", "certificate", courseId, user?.id],
    enabled: !!courseId && !!user,
    queryFn: async () => {
      const { data, error } = await db
        .from("certificates")
        .select("*")
        .eq("user_id", user!.id)
        .eq("course_id", courseId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
};

/**
 * Issues the course certificate once the enrollment really is at 100%.
 * Safe to call repeatedly — returns the existing certificate if there is one.
 */
export const useIssueCertificate = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (courseId: string) => {
      if (!user) return null;
      // Issued by the server only after it recomputes course progress.
      const { data, error } = await db.rpc("issue_certificate", { _course_id: courseId });
      if (error) throw error;
      return data && (data as { id?: string }).id ? data : null;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["academy"] }),
  });
};


/** Everything the dashboard needs, computed from real records. */
export const useLearningOverview = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["academy", "overview", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: enrollments, error } = await db
        .from("enrollments")
        .select("*")
        .eq("user_id", user!.id)
        .order("enrolled_at", { ascending: false });
      if (error) throw error;
      const courseIds = ((enrollments ?? [])).map((e) => e.course_id);
      if (!courseIds.length) {
        return { courses: [], continueItem: null, lessonsCompleted: 0, quizzesPassed: 0, minutesStudied: 0 };
      }

      const [coursesRes, lessonsRes, progressRes, attemptsRes, modulesRes] =
        await Promise.all([
          db.from("courses").select("*").in("id", courseIds),
          db.from("lessons").select("*").in("course_id", courseIds).eq("is_published", true).order("order_index"),
          db.from("lesson_progress").select("*").eq("user_id", user!.id),
          db.from("quiz_attempts").select("*").eq("user_id", user!.id),
          db.from("modules").select("*").in("course_id", courseIds).order("order_index"),
        ]);
      unwrapAll([coursesRes, lessonsRes, progressRes, attemptsRes, modulesRes]);
      const courses = coursesRes.data;
      const lessons = lessonsRes.data;
      const progress = progressRes.data;
      const attempts = attemptsRes.data;
      const modules = modulesRes.data;

      const allLessons = (lessons ?? []) as AcademyLesson[];
      const progressRows = (progress ?? []);
      const attemptRows = (attempts ?? []);
      const completed = new Set(progressRows.filter((p) => p.completed).map((p) => p.lesson_id));
      const passedLessons = new Set(attemptRows.filter((a) => a.passed).map((a) => a.lesson_id));
      const moduleById = new Map(((modules ?? []) as AcademyModule[]).map((m) => [m.id, m]));

      const courseCards = ((courses ?? []) as AcademyCourse[]).map((c) => {
        const enrollment = (enrollments).find((e) => e.course_id === c.id);
        const courseLessons = allLessons.filter((l) => l.course_id === c.id);
        const doneLessons = courseLessons.filter(
          (l) => completed.has(l.id) && (!l.id || true),
        );
        const pct = enrollment?.progress ?? 0;
        const next =
          courseLessons.find((l) => !completed.has(l.id)) ??
          courseLessons.find((l) => !passedLessons.has(l.id)) ??
          null;
        const lastOpened = progressRows
          .filter((p) => courseLessons.some((l) => l.id === p.lesson_id))
          .sort((a, b) => new Date(b.last_opened_at ?? 0).getTime() - new Date(a.last_opened_at ?? 0).getTime())[0];
        const resumeLessonId = enrollment?.last_lesson_id ?? lastOpened?.lesson_id ?? next?.id ?? courseLessons[0]?.id;
        const resumeLesson = courseLessons.find((l) => l.id === resumeLessonId) ?? next;
        return {
          course: c,
          enrollment,
          progress: pct,
          completedLessons: doneLessons.length,
          totalLessons: courseLessons.length,
          resumeLesson,
          resumeModule: resumeLesson?.module_id ? moduleById.get(resumeLesson.module_id) ?? null : null,
          completedAt: enrollment?.completed_at ?? null,
          lastActivity: lastOpened?.last_opened_at ?? enrollment?.enrolled_at ?? null,
        };
      });

      const inProgress = courseCards
        .filter((c) => !c.completedAt && c.resumeLesson)
        .sort(
          (a, b) =>
            new Date(b.lastActivity ?? 0).getTime() - new Date(a.lastActivity ?? 0).getTime(),
        );

      const minutesStudied = allLessons
        .filter((l) => completed.has(l.id))
        .reduce((sum, l) => sum + (l.estimated_minutes ?? 0), 0);

      return {
        courses: courseCards,
        continueItem: inProgress[0] ?? null,
        lessonsCompleted: completed.size,
        quizzesPassed: new Set(attemptRows.filter((a) => a.passed).map((a) => a.quiz_id ?? a.lesson_id)).size,
        minutesStudied,
      };
    },
  });
};
