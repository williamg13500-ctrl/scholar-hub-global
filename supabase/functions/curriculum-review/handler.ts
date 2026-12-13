/** Dependencies are supplied by the entrypoint; no client claims grant access. */
export function createReviewHandler(deps: {
  authenticate: (token: string) => Promise<boolean>;
  loadReview: () => unknown;
  corsHeaders: HeadersInit;
}) {
  return async (req: Request): Promise<Response> => {
    const headers = new Headers(deps.corsHeaders);
    headers.set("Content-Type", "application/json");
    headers.set("Cache-Control", "private, no-store");
    const respond = (body: unknown, status: number) => new Response(JSON.stringify(body), { status, headers });
    if (req.method === "OPTIONS") return new Response(null, { headers });
    if (req.method !== "POST") return respond({ error: "Method not allowed." }, 405);
    const token = req.headers.get("Authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1];
    if (!token) return respond({ error: "Please sign in to read academic review material." }, 401);
    try {
      if (!await deps.authenticate(token)) {
        return respond({ error: "Please sign in to read academic review material." }, 401);
      }
      return respond(deps.loadReview(), 200);
    } catch {
      return respond({ error: "Academic review material is unavailable." }, 503);
    }
  };
}