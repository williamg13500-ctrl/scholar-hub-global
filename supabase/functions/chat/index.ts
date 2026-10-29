import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: claims, error: authError } = token ? await supabase.auth.getClaims(token) : { data: null, error: true };
    if (authError || !claims?.claims?.sub) {
      return new Response(JSON.stringify({ error: "Please sign in to use the AI Tutor." }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const lessonContext = body?.lessonContext;
    // Only user/assistant turns with plain text are accepted; the system prompt is server-owned.
    const rawMessages: unknown[] = Array.isArray(body?.messages) ? body.messages.slice(-30) : [];
    const messages = rawMessages
      .filter((m): m is { role: string; content: string } =>
        !!m && typeof m === "object" &&
        ((m as { role?: unknown }).role === "user" || (m as { role?: unknown }).role === "assistant") &&
        typeof (m as { content?: unknown }).content === "string")
      .map((m) => ({ role: m.role, content: m.content.slice(0, 8000) }));
    if (messages.length === 0) {
      return new Response(JSON.stringify({ error: "Send a message to start." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const basePrompt = `You are the Scholars University AI Tutor — a helpful, friendly AI tutor for Scholars University students.
Never claim accreditation, rankings, partnerships or faculty that the university has not stated.
You help students with:
- Questions about courses, enrollment and study planning
- Academic guidance and course recommendations
- Technical questions related to AI, coding, data, business and science
- Study tips and career advice

Keep answers clear, encouraging, and concise. Use markdown formatting.`;

    const lessonPrompt = lessonContext
      ? `

You are tutoring INSIDE a specific lesson. Ground every answer in this lesson; do not answer as a generic chatbot.

Course: ${lessonContext.courseTitle ?? "Unknown"}
Module: ${lessonContext.moduleTitle ?? "n/a"}
Lesson: ${lessonContext.lessonTitle ?? "Unknown"}
Learning objective: ${lessonContext.objective ?? "n/a"}
Previously covered lessons: ${(lessonContext.previousLessons ?? []).join("; ") || "none"}

LESSON CONTENT (authoritative source):
"""
${(lessonContext.lessonContent ?? "").slice(0, 8000)}
"""

Rules:
- Explain, simplify and give new examples based on this lesson's material.
- If asked to "quiz me", generate questions from this lesson and reveal answers only after the student replies.
- Never hand over complete solutions to graded assignments — give hints and guide the reasoning.
- If a question is outside this lesson, answer briefly and connect it back to the lesson.`
      : "";

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: basePrompt + lessonPrompt },
            ...messages,
          ],

          stream: true,
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please try again later." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(
        JSON.stringify({ error: "AI service unavailable" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(
      JSON.stringify({ error: "Something went wrong. Please try again." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
