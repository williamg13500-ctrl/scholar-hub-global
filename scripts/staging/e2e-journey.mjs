/**
 * Isolated staging E2E verification harness (WP4).
 * Refuses to run unless APP_ENV=staging and target URLs are non-production.
 * Stubs AI Tutor responses so zero paid AI credits are spent.
 *
 * Usage:
 *   APP_ENV=staging \
 *   STAGING_BACKEND_URL=https://<staging-ref>.supabase.co \
 *   STAGING_APP_URL=http://localhost:8080 \
 *   bun scripts/staging/e2e-journey.mjs
 */
import { assertIsolatedStagingTarget } from "../../src/lib/envGuard.ts";
import { findExternalUrls, isStudentLearningLink } from "../../src/lib/learningLinks.ts";

const FORBIDDEN_AI_PATTERNS = [
  /youtube\.com/i,
  /youtu\.be/i,
  /ocw\.mit\.edu/i,
  /online\.stanford\.edu/i,
  /coursera\.org/i,
];

export function assertNoExternalLearningLinks(text) {
  const urls = findExternalUrls(text);
  for (const url of urls) {
    if (!isStudentLearningLink(url)) {
      throw new Error(`AI Tutor output contained forbidden external learning destination: ${url}`);
    }
  }
  for (const re of FORBIDDEN_AI_PATTERNS) {
    if (re.test(text)) {
      throw new Error(`AI Tutor output matched forbidden external learning pattern: ${re}`);
    }
  }
}

/**
 * Stubbed AI Tutor response used during isolated E2E runs to avoid paid AI calls.
 */
export function createStubTutorStream(lessonTitle) {
  const body = `Here is an explanation grounded in **${lessonTitle}** inside Scholars University. ` +
    `Note: this AI Tutor guidance is formative only and does not replace official lecturer grading.`;
  assertNoExternalLearningLinks(body);
  return `data: ${JSON.stringify({ choices: [{ delta: { content: body } }] })}\n\ndata: [DONE]\n\n`;
}

async function main() {
  const appEnv = process.env.APP_ENV ?? process.env.VITE_APP_ENV;
  const backendUrl = process.env.STAGING_BACKEND_URL;
  const appUrl = process.env.STAGING_APP_URL ?? "http://localhost:8080";

  assertIsolatedStagingTarget({ appEnv, backendUrl, appUrl });

  // Verify stubbed tutor output complies with in-platform learning policy
  const sample = createStubTutorStream("Protected Lesson 1");
  if (!sample.includes("formative only")) {
    throw new Error("Stub tutor stream must preserve formative-vs-official-grading distinction.");
  }

  console.log(
    JSON.stringify({
      status: "staging_e2e_guard_verified",
      appEnv,
      appUrl,
      nextStep: "Point Playwright at the isolated staging instance after seeding with scripts/staging/seed.ts",
    }),
  );
}

if (import.meta.main) {
  main().catch((err) => {
    console.error("Staging E2E harness failed:", err);
    process.exit(1);
  });
}