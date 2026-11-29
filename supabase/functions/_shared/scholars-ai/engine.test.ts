import {
  AIServiceError,
  getCorsHeaders,
  jsonResponse,
} from "./engine.ts";

Deno.test("jsonResponse serializes payload and preserves supplied headers", async () => {
  const response = jsonResponse({ ok: true }, 201, { "X-Request-Id": "test-1" });
  if (response.status !== 201) throw new Error("Expected status 201");
  if (response.headers.get("X-Request-Id") !== "test-1") {
    throw new Error("Expected custom response header");
  }
  const body = await response.json();
  if (body.ok !== true) throw new Error("Expected serialized JSON body");
});

Deno.test("getCorsHeaders reflects request origin and varies by origin", () => {
  const headers = getCorsHeaders(new Request("https://example.test", {
    headers: { Origin: "https://portal.example.test" },
  }));
  if (headers["Access-Control-Allow-Origin"] !== "https://portal.example.test") {
    throw new Error("Expected request origin to be reflected");
  }
  if (headers.Vary !== "Origin") throw new Error("Expected Vary: Origin");
});

Deno.test("AIServiceError carries safe status and retry metadata", () => {
  const error = new AIServiceError("Temporarily unavailable", 503, true);
  if (error.status !== 503 || !error.retryable) {
    throw new Error("Expected status and retry metadata");
  }
});
