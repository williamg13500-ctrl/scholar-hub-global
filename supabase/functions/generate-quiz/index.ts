import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createCompletion, getCorsHeaders, errorResponse } from "../_shared/scholars-ai/engine.ts";

type GeneratedQuestion = {
  question: string;
  options: string[];
  correct_answer: number;
  explanation?: string | null;
};

function isGeneratedQuestion(value: unknown): value is GeneratedQuestion {
  if (!value || typeof value !== "object") return false;
  const q = value as Record<string, unknown>;
  return typeof q.question === "string" && q.question.trim().length > 0 &&
    Array.isArray(q.options) && q.options.length === 4 &&
    q.options.every((option) => typeof option === "string" && option.trim().length > 0) &&
    Number.isInteger(q.correct_answer) && (q.correct_answer as number) >= 0 &&
    (q.correct_answer as number) <= 3 &&
    (q.explanation === undefined || q.explanation === null || typeof q.explanation === "string");
}

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\\s+/i, "");
    const { data: userData } = token
      ? await supabaseAdmin.auth.getUser(token)
      : { data: { user: null } };
    const caller = userData?.user;
    if (!caller) {
      return new Response(JSON.stringify({ error: "Sign in required" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: adminRole } = await supabaseAdmin.from("user_roles")
      .select("role").eq("user_id", caller.id).eq("role", "admin").maybeSingle();
    if (!adminRole) {
      return new Response(JSON.stringify({ error: "Admins only" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const lessonId = typeof body?.lessonId === "string" ? body.lessonId : "";
    const lessonTitle = typeof body?.lessonTitle === "string" ? body.lessonTitle.slice(0, 300) : "";
    const lessonContent = typeof body?.lessonContent === "string" ? body.lessonContent.slice(0, 12000) : "";
    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRe.test(lessonId) || !lessonTitle.trim()) {
      return new Response(JSON.stringify({ error: "A valid lesson and title are required." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const prompt = `Generate 5 multiple-choice quiz questions based on this lesson.
Lesson Title: ${lessonTitle}
Lesson Content: ${lessonContent || "No content provided - generate general questions about the topic based on the title."}
Return ONLY a valid JSON array. Each object must have "question" (string), "options" (exactly 4 strings), "correct_answer" (integer 0-3), and "explanation" (string).`;

    const response = await createCompletion({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: "You are a quiz generator. Return ONLY valid JSON arrays. No markdown, no code blocks." },
        { role: "user", content: prompt },
      ],
    });
    const data = await response.json();
    let content = data.choices?.[0]?.message?.content;
    if (typeof content !== "string") throw new Error("AI returned no quiz content");
    content = content.replace(/^```(?:json)?\\s*/i, "").replace(/\\s*```$/, "").trim();
    const parsed: unknown = JSON.parse(content);
    if (!Array.isArray(parsed) || parsed.length !== 5 || !parsed.every(isGeneratedQuestion)) {
      return new Response(JSON.stringify({ error: "The AI returned an invalid quiz. Please generate it again." }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const rows = (parsed as GeneratedQuestion[]).map((q) => ({
      lesson_id: lessonId,
      question: q.question.trim(),
      options: q.options,
      correct_answer: q.correct_answer,
      explanation: q.explanation || null,
    }));
    const { data: saved, error: insertError } = await supabaseAdmin
      .from("quiz_questions").insert(rows).select("*");
    if (insertError || !saved) {
      console.error("Quiz question insert failed:", insertError);
      throw new Error("Unable to save generated quiz questions");
    }
    return new Response(JSON.stringify({ questions: saved }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return errorResponse(error, corsHeaders);
  }
});
