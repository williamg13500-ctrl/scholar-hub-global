import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createCompletion, getCorsHeaders } from "../_shared/scholars-ai/engine.ts";

mport { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createCompletion, getCorsHeaders } from "../_shared/scholars-ai/engine.ts";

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

    const response = await createCompletion({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: "You are a quiz generator. Return ONLY valid JSON arrays. No markdown, no code blocks, just the JSON array." },
        { role: "user", content: prompt },
      ],
    });
