/**
 * Shared Scholars AI gateway primitives for Supabase Edge Functions.
 *
 * Callers remain responsible for authenticating and authorizing users before
 * invoking the model. Never pass service-role credentials to this module.
 */
export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type CompletionOptions = {
  model: string;
  messages: ChatMessage[];
  stream?: boolean;
  temperature?: number;
  maxTokens?: number;
};

export class AIServiceError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly retryable: boolean,
  ) {
    super(message);
    this.name = "AIServiceError";
  }
}

export function jsonResponse(
  body: unknown,
  status = 200,
  headers: HeadersInit = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...Object.fromEntries(new Headers(headers)) },
  });
}

export function getCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin");
  return {
    "Access-Control-Allow-Origin": origin ?? "*",
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
}

/**
 * Shared model transport. Authorization and prompt construction deliberately
 * stay in the calling feature so the tutor and staff quiz permissions remain
 * distinct. Model identifiers are explicit per feature during migration.
 */
export async function createCompletion(
  options: CompletionOptions,
): Promise<Response> {
  const apiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!apiKey) {
    throw new AIServiceError("AI service is not configured", 503, false);
  }

  const response = await fetch(
    "https://ai.gateway.lovable.dev/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: options.model,
        messages: options.messages,
        stream: options.stream ?? false,
        ...(options.temperature === undefined ? {} : { temperature: options.temperature }),
        ...(options.maxTokens === undefined ? {} : { max_tokens: options.maxTokens }),
      }),
    },
  );

  if (!response.ok) {
    const retryable = response.status === 429 || response.status >= 500;
    const message = response.status === 429
      ? "AI request limit reached. Please try again shortly."
      : response.status === 402
      ? "AI usage credits are exhausted."
      : "The AI service is temporarily unavailable.";
    // Do not forward provider response bodies, which may contain sensitive details.
    throw new AIServiceError(message, response.status, retryable);
  }

  return response;
}

export function errorResponse(error: unknown, corsHeaders: HeadersInit): Response {
  if (error instanceof AIServiceError) {
    return jsonResponse({ error: error.message }, error.status, corsHeaders);
  }
  console.error("Scholars AI request failed:", error);
  return jsonResponse(
    { error: "Something went wrong. Please try again." },
    500,
    corsHeaders,
  );
}
