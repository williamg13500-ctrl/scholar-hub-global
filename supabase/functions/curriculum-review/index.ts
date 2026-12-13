import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import review from "./ai-foundations-review.json" with { type: "json" };
import { createReviewHandler } from "./handler.ts";

Deno.serve(createReviewHandler({
  corsHeaders,
  authenticate: async (token) => {
    const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
    const { data, error } = await client.auth.getClaims(token);
    return !error && typeof data?.claims?.sub === "string" && !!data.claims.sub;
  },
  loadReview: () => review,
}));