import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import review from "../../supabase/functions/curriculum-review/ai-foundations-review.json";

const root = resolve(__dirname, "../..");

describe("source-only academic standards and worked references", () => {
  it("executes draft policy gates and six synthetic practical reference checks", () => {
    const output = execFileSync("python3", ["-m", "unittest", "discover", "-s", "curricula/academic-quality/v1", "-p", "test_quality.py", "-v"], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
      timeout: 50_000,
      stdio: ["ignore", "pipe", "pipe"],
    });
    expect(output.trim()).toBe("");
  }, 60_000);

  it("keeps the draft's three courses matched to existing review editions without enforcing official grades", () => {
    const policy = JSON.parse(readFileSync(resolve(root, "curricula/academic-quality/v1/framework.json"), "utf8"));
    expect(policy.appliesToReviewCourses).toEqual(review.courses.map((course) => course.code));
    expect(policy.officialGradeEffect).toBe(false);
    expect(policy.status).toBe("proposed-not-in-force");
    expect(policy.approvalGates).toContain("workload-pilot");
    expect(policy.approvalGates).toContain("separate-import-approval");
  });
});