import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_my_assignments",
  title: "List my assignments",
  description: "List published assignments in the signed-in student's courses with their own submission status and grade.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_args, ctx) => {
    if (!ctx.isAuthenticated()) throw new ToolError("Not authenticated");
    const db = supabaseForUser(ctx);
    const uid = ctx.getUserId()!;
    const { data: enr, error: e1 } = await db.from("enrollments").select("course_id").eq("user_id", uid);
    if (e1) throw new ToolError("Could not load your assignments.");
    const ids = (enr ?? []).map((r: any) => r.course_id);
    if (ids.length === 0) return { content: [{ type: "text", text: "No assignments — you are not enrolled in any courses." }], structuredContent: { assignments: [] } };
    const [{ data: asg, error: e2 }, { data: subs, error: e3 }] = await Promise.all([
      db.from("assignments").select("id, title, due_date, max_points, course_id, courses(title)").in("course_id", ids).eq("published", true).order("due_date").limit(200),
      db.from("submissions").select("assignment_id, status, grade, submitted_at").eq("user_id", uid),
    ]);
    if (e2 || e3) throw new ToolError("Could not load your assignments.");
    const byId = new Map((subs ?? []).map((s: any) => [s.assignment_id, s]));
    const assignments = (asg ?? []).map((a: any) => {
      const s: any = byId.get(a.id);
      return {
        assignment_id: String(a.id),
        title: String(a.title),
        course: String(a.courses?.title ?? ""),
        due_date: a.due_date ? String(a.due_date) : null,
        max_points: Number(a.max_points),
        status: s ? String(s.status) : "not started",
        grade: s?.grade ?? null,
      };
    });
    const text = assignments.length
      ? assignments.map((a) => `${a.title} (${a.course}) — ${a.status}${a.grade !== null ? `, ${a.grade}/${a.max_points}` : ""}${a.due_date ? `, due ${a.due_date.slice(0, 10)}` : ""}`).join("\n")
      : "No published assignments in your courses.";
    return { content: [{ type: "text", text }], structuredContent: { assignments } };
  },
});
