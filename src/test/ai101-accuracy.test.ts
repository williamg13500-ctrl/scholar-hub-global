import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// The seed script is the authored source of AI-101; these guard the audited corrections.
const seed = readFileSync(resolve(__dirname, "../../scripts/academy-seed/ai_foundations_content.py"), "utf8");

describe("AI-101 accuracy corrections", () => {
  it("l11 flags missingness before imputing", () => {
    const flag = seed.indexOf('df["humidity_was_missing"] = df["humidity"].isna()');
    const fill = seed.indexOf('df["humidity"] = df["humidity"].fillna(');
    expect(flag).toBeGreaterThan(-1);
    expect(flag).toBeLessThan(fill);
  });
  it("l8 rmse checks shapes and drops the any-broadcast claim", () => {
    expect(seed).toContain("if y_true.shape != y_pred.shape:");
    expect(seed).not.toContain("correct for any shape that broadcasts");
  });
  it("l2 no longer says list membership scans every element", () => {
    expect(seed).not.toContain("Checking membership in a list scans every element");
    expect(seed).toContain("stops at the first match");
  });
  it("l10 and l12 example figures are labelled synthetic", () => {
    expect(seed).toMatch(/synthetic figures \(illustrative only, not real observations\): the statement "Jos-03/);
    expect(seed).toMatch(/n = 1,204 are synthetic placeholders[^\n]*\nax\.set_title/);
  });
});
