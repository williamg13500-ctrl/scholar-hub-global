/**
 * Idempotent teardown script for isolated staging test data.
 * Deletes ONLY rows tagged under STAGING_EMAIL_DOMAIN / STAGING_COURSE_SLUGS.
 * Refuses to execute if STAGING_BACKEND_URL matches the production ref.
 */
import { createClient } from "@supabase/supabase-js";
import { assertIsolatedStagingTarget } from "../../src/lib/envGuard";
import { STAGING_COURSE_SLUGS, STAGING_EMAIL_DOMAIN } from "./seed";

async function main() {
  const appEnv = process.env["APP_ENV"] ?? process.env["VITE_APP_ENV"];
  const backendUrl = process.env["STAGING_BACKEND_URL"];
  const serviceKey = process.env["STAGING_SERVICE_ROLE_KEY"];
  const appUrl = process.env["STAGING_APP_URL"];

  assertIsolatedStagingTarget({ appEnv, backendUrl, appUrl });
  if (!serviceKey) {
    throw new Error("STAGING_SERVICE_ROLE_KEY is required for isolated staging reset.");
  }

  const admin = createClient(backendUrl!, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: courses } = await admin.from("courses").select("id").in("slug", [...STAGING_COURSE_SLUGS]);
  const courseIds = (courses ?? []).map((c) => c.id);

  if (courseIds.length > 0) {
    const { data: lessons } = await admin.from("lessons").select("id").in("course_id", courseIds);
    const lessonIds = (lessons ?? []).map((l) => l.id);
    if (lessonIds.length > 0) {
      await admin.from("quiz_attempts").delete().in("lesson_id", lessonIds);
      await admin.from("quiz_questions").delete().in("lesson_id", lessonIds);
      await admin.from("quizzes").delete().in("lesson_id", lessonIds);
      await admin.from("lesson_progress").delete().in("lesson_id", lessonIds);
      await admin.from("lesson_resources").delete().in("lesson_id", lessonIds);
    }
    await admin.from("certificates").delete().in("course_id", courseIds);
    await admin.from("enrollments").delete().in("course_id", courseIds);
    await admin.from("assignments").delete().in("course_id", courseIds);
    await admin.from("lessons").delete().in("course_id", courseIds);
    await admin.from("courses").delete().in("id", courseIds);
  }

  await admin.from("departments").delete().eq("name", "Staging AI Department");

  const { data: users } = await admin.auth.admin.listUsers({ perPage: 200 });
  for (const user of users?.users ?? []) {
    if (user.email?.toLowerCase().endsWith(`@${STAGING_EMAIL_DOMAIN}`)) {
      await admin.auth.admin.deleteUser(user.id);
    }
  }

  console.log(JSON.stringify({ status: "reset", removedCourses: courseIds.length }));
}

if (import.meta.main) {
  main().catch((err) => {
    console.error("Staging reset failed:", err);
    process.exit(1);
  });
}