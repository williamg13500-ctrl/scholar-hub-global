import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Only signed-in admins may generate and store quiz questions (writes use the service role).
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: userData } = token ? await supabaseAdmin.auth.getUser(token) : { data: { user: null } };
    const caller = userData?.user;
    if (!caller) {
      return new Response(JSON.stringify({ error: "Sign in required" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data: adminRole } = await supabaseAdmin
      .from("user_roles").select("role").eq("user_id", caller.id).eq("role", "admin").maybeSingle();
    if (!adminRole) {
      return new Response(JSON.stringify({ error: "Admins only" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { lessonId, lessonTitle, lessonContent } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const prompt = `Generate 5 multiple-choice quiz questions based on this lesson.

Lesson Title: ${lessonTitle}
Lesson Content: ${lessonContent || "No content provided - generate general questions about the topic based on the title."}

Return ONLY a valid JSON array. Each object must have:
- "question": string
- "options": array of exactly 4 strings
- "correct_answer": integer index (0-3) of the correct option
- "explanation": string explaining why the correct answer is right

Example:
[{"question":"What is X?","options":["A","B","C","D"],"correct_answer":0,"explanation":"A is correct because..."}]`;

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: "You are a quiz generator. Return ONLY valid JSON arrays. No markdown, no code blocks, just the JSON array." },
            { role: "user", content: prompt },
          ],
        }),
      }
    );

    if (!response.ok) {
      const t = await response.text();
      console.error("AI error:", response.status, t);
      throw new Error("AI service error");
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content || "[]";
    
    // Clean up response - remove markdown code blocks if present
    content = content.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
    
    let questions;
    try {
      questions = JSON.parse(content);
    } catch {
      console.error("Failed to parse AI response:", content);
      questions = [];
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return new Response(
        JSON.stringify({ questions: [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Save questions to database
    const rows = (questions as Array<{
      question: string;
      options: string[];
      correct_answer: number;
      explanation?: string | null;
    }>).map((q) => ({
      lesson_id: lessonId,
      question: q.question,
      options: q.options,
      correct_answer: q.correct_answer,
      explanation: q.explanation || null,
    }));

    const { error } = await supabaseAdmin.from("quiz_questions").insert(rows);
    if (error) {
      console.error("DB insert error:", error);
    }

    // Return questions with generated IDs
    const { data: saved } = await supabaseAdmin
      .from("quiz_questions")
      .select("*")
      .eq("lesson_id", lessonId);

    return new Response(
      JSON.stringify({ questions: saved || questions }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("generate-quiz error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
