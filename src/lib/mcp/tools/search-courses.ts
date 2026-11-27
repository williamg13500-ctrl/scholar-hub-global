import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

interface CourseSearchRow {
  id: string;
  title: string;
  catalog_code: string | null;
  level: string | null;
  subject: string | null;
  description: string | null;
}

export default defineTool({
  name: "search_courses",
  title: "Search courses",
  description: "Search published Scholars University courses by title or subject.",
  inputSchema: {
    query: z.string().trim().min(1).max(100).describe("Words to match in the course title or subject."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ query }, ctx) => {
    if (!ctx.isAuthenticated()) throw new ToolError("Not authenticated");
    const db = supabaseForUser(ctx);
    const q = query.replace(/[%_,()]/g, " ");
    const { data, error } = await db
      .from("courses")
      .select("id, title, catalog_code, level, subject, description")
      .eq("published", true)
      .or(`title.ilike.%${q}%,subject.ilike.%${q}%`)
      .order("title")
      .limit(25);
    if (error) throw new ToolError("Could not search courses.");
    const courses = ((data ?? []) as CourseSearchRow[]).map((c) => ({
      course_id: String(c.id),
      title: String(c.title),
      code: c.catalog_code ? String(c.catalog_code) : null,
      level: c.level ? String(c.level) : null,
      subject: c.subject ? String(c.subject) : null,
      description: c.description ? String(c.description).slice(0, 300) : null,
    }));
    const text = courses.length ? courses.map((c) => `${c.title}${c.code ? ` (${c.code})` : ""}${c.level ? ` — ${c.level}` : ""}`).join("\n") : "No published courses match that search.";
    return { content: [{ type: "text", text }], structuredContent: { courses } };
  },
});
