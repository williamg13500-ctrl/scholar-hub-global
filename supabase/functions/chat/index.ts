import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createCompletion, errorResponse, getCorsHeaders } from "../_shared/scholars-ai/engine.ts";

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: claims, error: authError } = token
      ? await supabase.auth.getClaims(token)
      : { data: null, error: true };
    if (authError || !claims?.claims?.sub) {
      return new Response(JSON.stringify({ error: "Please sign in to use the AI Tutor." }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const rawLessonId = typeof body?.lessonId === "string" ? body.lessonId.trim() : "";
    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const lessonId = uuidRe.test(rawLessonId) ? rawLessonId : null;
    const rawMessages: unknown[] = Array.isArray(body?.messages) ? body.messages.slice(-30) : [];
    const messages = rawMessages
      .filter((m): m is { role: "user" | "assistant"; content: string } =>
        !!m && typeof m === "object" &&
        (((m as { role?: unknown }).role === "user") || ((m as { role?: unknown }).role === "assistant")) &&
        typeof (m as { content?: unknown }).content === "string")
      .map((m) => ({ role: m.role, content: m.content.slice(0, 8000) }));
    if (!messages.length) {
      return new Response(JSON.stringify({ error: "Send a message to start." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const basePrompt = `You are the Scholars University AI Tutor — a helpful, friendly AI tutor for Scholars University students.
Never claim accreditation, rankings, partnerships or faculty that the university has not stated.
Keep all learning inside Scholars University: never link or direct students to YouTube, Vimeo, or external universities (such as MIT, Stanford, Harvard, Coursera, edX, or Khan Academy) as learning destinations. Teach concepts directly with original explanations and examples.
Your feedback is formative study guidance only — never present AI responses as official lecturer grades or academic decisions.
You help students with courses, enrollment, study planning, academic guidance, technical questions, study tips and career advice.
Keep answers clear, encouraging, and concise. Use markdown formatting.`;

    let lessonPrompt = "";
    if (lessonId) {
      // Resolve only the course linkage first. Do not fetch lesson content until
      // the caller's active enrollment has been verified.
      const { data: lessonRef } = await supabase.from("lessons")
        .select("id, course_id, is_published")
        .eq("id", lessonId).maybeSingle();
      if (lessonRef?.is_published && lessonRef.course_id) {
        // Preserve administrator access while requiring active enrollment for students.
        const { data: isAdmin, error: roleError } = await supabase.rpc("has_role", {
          _user_id: claims.claims.sub,
          _role: "admin",
        });
        if (roleError) throw roleError;

        if (!isAdmin) {
          const { data: enrollment, error: enrollmentError } = await supabase.from("enrollments")
            .select("id")
            .eq("user_id", claims.claims.sub)
            .eq("course_id", lessonRef.course_id)
            .eq("status", "active")
            .maybeSingle();
          if (enrollmentError) throw enrollmentError;

          if (!enrollment) {
            return new Response(JSON.stringify({ error: "This lesson is available after an administrator approves your course enrollment." }), {
              status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          }
        }

        const { data: lesson } = await supabase.from("lessons")
          .select("id, title, objective, content, order_index, course_id, module_id")
          .eq("id", lessonId).maybeSingle();
        if (lesson) {
          const [courseRes, moduleRes, prevRes] = await Promise.all([
            supabase.from("courses").select("title").eq("id", lesson.course_id).maybeSingle(),
            lesson.module_id
              ? supabase.from("modules").select("title").eq("id", lesson.module_id).maybeSingle()
              : Promise.resolve({ data: null }),
            supabase.from("lessons").select("title").eq("course_id", lesson.course_id)
              .eq("is_published", true)
              .lt("order_index", lesson.order_index).order("order_index", { ascending: true }).limit(25),
          ]);
          const previous = (prevRes.data ?? []).map((item: { title: string }) => item.title);
          lessonPrompt = `

You are tutoring INSIDE a specific lesson. Ground every answer in this lesson; do not answer as a generic chatbot.
Course: ${courseRes.data?.title ?? "Unknown"}
Module: ${moduleRes.data?.title ?? "n/a"}
Lesson: ${lesson.title ?? "Unknown"}
Learning objective: ${lesson.objective ?? "n/a"}
Previously covered lessons: ${previous.join("; ") || "none"}
LESSON CONTENT (authoritative source):
"""
${(lesson.content ?? "").slice(0, 8000)}
"""
Rules:
- Explain, simplify and give new examples based on this lesson's material.
- If asked to quiz me, generate questions from this lesson and reveal answers only after the student replies.
- Never hand over complete solutions to graded assignments — give hints and guide the reasoning.
- If a question is outside this lesson, answer briefly and connect it back to the lesson.`;
        }
      } else {
        return new Response(JSON.stringify({ error: "Lesson not available." }), {
          status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }
    const response = await createCompletion({
      model: "google/gemini-3-flash-preview",
      messages: [{ role: "system", content: basePrompt + lessonPrompt }, ...messages],
      stream: true,
    });
    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    return errorResponse(error, corsHeaders);
  }
});
