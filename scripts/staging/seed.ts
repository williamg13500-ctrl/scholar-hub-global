/**
 * Idempotent staging seed script for isolated E2E and RLS verification.
 *
 * Usage (staging environment ONLY):
 *   APP_ENV=staging \
 *   STAGING_BACKEND_URL=https://<staging-ref>.supabase.co \
 *   STAGING_SERVICE_ROLE_KEY=<staging-key> \
 *   bun scripts/staging/seed.ts
 *
 * Refuses to execute if STAGING_BACKEND_URL matches the production ref.
 */
import { createClient } from "@supabase/supabase-js";
import { assertIsolatedStagingTarget } from "../../src/lib/envGuard";
import { requireStagingPassword } from "./password";

export const STAGING_EMAIL_DOMAIN = "staging.scholars.test";
export const STAGING_COURSE_SLUGS = ["staging-ai-101", "staging-ai-110"] as const;
export const STAGING_PROGRAM_SLUG = "staging-ai-foundations";

export const STAGING_USERS = [
  { key: "student_enrolled_a", email: `student.a@${STAGING_EMAIL_DOMAIN}`, name: "Staging Student A", role: "student" as const },
  { key: "student_enrolled_b", email: `student.b@${STAGING_EMAIL_DOMAIN}`, name: "Staging Student B", role: "student" as const },
  { key: "student_unenrolled", email: `student.c@${STAGING_EMAIL_DOMAIN}`, name: "Staging Unenrolled C", role: "student" as const },
  { key: "instructor", email: `instructor@${STAGING_EMAIL_DOMAIN}`, name: "Staging Instructor", role: "instructor" as const },
  { key: "admin", email: `admin@${STAGING_EMAIL_DOMAIN}`, name: "Staging Admin", role: "admin" as const },
] as const;

async function main() {
  const appEnv = process.env["APP_ENV"] ?? process.env["VITE_APP_ENV"];
  const backendUrl = process.env["STAGING_BACKEND_URL"];
  const serviceKey = process.env["STAGING_SERVICE_ROLE_KEY"];
  const appUrl = process.env["STAGING_APP_URL"];
  const testPassword = requireStagingPassword(process.env["STAGING_TEST_PASSWORD"]);

  assertIsolatedStagingTarget({ appEnv, backendUrl, appUrl });
  if (!serviceKey) {
    throw new Error("STAGING_SERVICE_ROLE_KEY is required for isolated staging seeding.");
  }

  const admin = createClient(backendUrl!, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: existingList, error: listError } = await admin.auth.admin.listUsers({ perPage: 200 });
  if (listError) throw listError;

  const userIds = new Map<string, string>();
  for (const spec of STAGING_USERS) {
    const found = existingList.users.find((u) => u.email?.toLowerCase() === spec.email);
    if (found) {
      userIds.set(spec.key, found.id);
      continue;
    }
    const { data, error } = await admin.auth.admin.createUser({
      email: spec.email,
      password: testPassword,
      email_confirm: true,
      user_metadata: { full_name: spec.name, staging_seed: true },
    });
    if (error || !data.user) throw error ?? new Error(`Failed to create ${spec.email}`);
    userIds.set(spec.key, data.user.id);
  }

  const adminUid = userIds.get("admin")!;
  await admin.from("user_roles").upsert(
    { user_id: adminUid, role: "admin" },
    { onConflict: "user_id,role" },
  );

  const { data: dept, error: deptErr } = await admin
    .from("departments")
    .select("id")
    .eq("name", "Staging AI Department")
    .maybeSingle();
  if (deptErr) throw deptErr;

  let departmentId = dept?.id;
  if (!departmentId) {
    const { data: insertedDept, error } = await admin
      .from("departments")
      .insert({ name: "Staging AI Department", description: "Isolated staging test department" })
      .select("id")
      .single();
    if (error) throw error;
    departmentId = insertedDept.id;
  }

  const courseIds: string[] = [];
  for (const [idx, slug] of STAGING_COURSE_SLUGS.entries()) {
    const { data: existing } = await admin.from("courses").select("id").eq("slug", slug).maybeSingle();
    let courseId = existing?.id;
    if (!courseId) {
      const { data: inserted, error } = await admin
        .from("courses")
        .insert({
          department_id: departmentId,
          slug,
          catalog_code: `STG-${101 + idx * 9}`,
          title: idx === 0 ? "Staging: Python for AI" : "Staging: Mathematics for ML",
          description: "Isolated staging course for automated verification.",
          category: "Artificial Intelligence",
          subject: "Artificial Intelligence",
          level: "Beginner",
          icon: "book",
          instructor_name: "Staging Instructor",
          content_source: "Scholars University Staging Seed",
          published: true,
          status: "published",
          order_index: idx + 1,
          estimated_minutes: 60,
          skills: ["Python", "Testing"],
          objectives: ["Verify enrolled-only lesson access and server-side quiz grading."],
        })
        .select("id")
        .single();
      if (error) throw error;
      courseId = inserted.id;
    }
    courseIds.push(courseId);

    const { data: existingLessons } = await admin.from("lessons").select("id").eq("course_id", courseId);
    if (!existingLessons || existingLessons.length === 0) {
      const { data: lesson, error: lessonErr } = await admin
        .from("lessons")
        .insert({
          course_id: courseId,
          slug: `${slug}-lesson-1`,
          title: "Protected Lesson 1",
          objective: "Confirm full lesson body is restricted to enrolled students.",
          content: "## Staging Lesson Body\n\nThis protected content must only be readable by enrolled learners and staff.",
          order_index: 1,
          estimated_minutes: 15,
          is_published: true,
          resources: [],
        })
        .select("id")
        .single();
      if (lessonErr) throw lessonErr;

      const { data: quiz, error: quizErr } = await admin
        .from("quizzes")
        .insert({
          lesson_id: lesson.id,
          title: "Staging Knowledge Check",
          passing_score: 70,
          questions: [],
        })
        .select("id")
        .single();
      if (quizErr) throw quizErr;

      const { error: qErr } = await admin.from("quiz_questions").insert({
        lesson_id: lesson.id,
        quiz_id: quiz.id,
        question: "Which mechanism grades official quiz attempts at Scholars University?",
        question_type: "multiple_choice",
        options: ["Client localStorage", "Server-side grade_quiz function", "Browser URL query", "Unverified form POST"],
        correct_answer: 1,
        explanation: "Official quiz attempts are graded exclusively server-side.",
        order_index: 1,
      });
      if (qErr) throw qErr;

      const { error: aErr } = await admin.from("assignments").insert({
        course_id: courseId,
        title: "Staging Applied Project",
        description: "Submit a short written reflection for lecturer grading.",
        max_points: 100,
        published: true,
        order_index: 1,
        requirements: ["Explain one concept from Lesson 1"],
        skills: ["Applied reasoning"],
      });
      if (aErr) throw aErr;
    }
  }

  for (const studentKey of ["student_enrolled_a", "student_enrolled_b"] as const) {
    const uid = userIds.get(studentKey)!;
    for (const courseId of courseIds) {
      await admin.from("enrollments").upsert(
        { user_id: uid, course_id: courseId },
        { onConflict: "user_id,course_id" },
      );
    }
  }

  console.log(
    JSON.stringify(
      {
        status: "seeded",
        users: Object.fromEntries(userIds.entries()),
        courses: courseIds,
      },
      null,
      2,
    ),
  );
}

if (import.meta.main) {
  main().catch((err) => {
    console.error("Staging seed failed:", err);
    process.exit(1);
  });
}