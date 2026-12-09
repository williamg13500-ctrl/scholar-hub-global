import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { supabaseForUser } from "../supabase";

interface EnrolledCourseRow {
  course_id: string;
  progress: number | null;
  status: string;
  enrolled_at: string;
  completed_at: string | null;
  courses: { title?: string; catalog_code?: string | null; level?: string | null } | { title?: string; catalog_code?: string | null; level?: string | null }[] | null;
}

export default defineTool({
  name: "list_my_courses",
  title: "List my courses",
  description: "List the signed-in student's enrolled courses with progress and completion date.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_args, ctx) => {
    if (!ctx.isAuthenticated()) throw new ToolError("Not authenticated");
    const db = supabaseForUser(ctx);
    const { data, error } = await db
      .from("enrollments")
      .select("course_id, progress, enrolled_at, completed_at, status, courses(title, catalog_code, level)")
      .eq("user_id", ctx.getUserId()!)
      .order("enrolled_at", { ascending: false })
      .limit(100);
    if (error) throw new ToolError("Could not load your courses.");
    const courses = ((data ?? []) as EnrolledCourseRow[]).map((e) => {
      const course = Array.isArray(e.courses) ? e.courses[0] : e.courses;
      return {
        course_id: String(e.course_id),
        title: String(course?.title ?? "Untitled course"),
        code: course?.catalog_code ? String(course.catalog_code) : null,
        level: course?.level ? String(course.level) : null,
        status: String(e.status ?? "unknown"),
        progress_percent: e.status === "active" ? Number(e.progress ?? 0) : 0,
        enrolled_at: String(e.enrolled_at),
        completed_at: e.completed_at ? String(e.completed_at) : null,
      };
    });
    const text = courses.length
      ? courses.map((c) => `${c.title}${c.code ? ` (${c.code})` : ""}: ${c.status === "active" ? `${c.progress_percent}%${c.completed_at ? " — completed" : ""}` : c.status === "pending" ? "awaiting administrator approval — lectures are locked" : c.status}`).join("\n")
      : "You have no course enrollment requests yet.";
    return { content: [{ type: "text", text }], structuredContent: { courses } };
  },
});
