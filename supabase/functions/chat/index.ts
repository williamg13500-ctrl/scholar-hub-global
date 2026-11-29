import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createCompletion, getCorsHeaders, errorResponse, jsonResponse } from "../_shared/scholars-ai/engine.ts";

mport { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createCompletion, getCorsHeaders, errorResponse, jsonResponse } from "../_shared/scholars-ai/engine.ts";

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
    const rawLessonId = typeof body?.lessonId === "string" ? body.lessonId.trim() : "";
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const lessonId = UUID_RE.test(rawLessonId) ? rawLessonId : null;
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
    const response = await createCompletion({
      model: "google/gemini-3-flash-preview",
      messages: [
        { role: "system", content: basePrompt + lessonPrompt },
        ...messages,
      ],
      stream: true,
    });
