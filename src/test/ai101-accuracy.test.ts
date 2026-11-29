import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// The seed script is the authored source of AI-101; these guard the audited corrections.
const seed = readFileSync(resolve(__dirname, "../../scripts/academy-seed/ai_foundations_content.py"), "utf8");

describe("AI-101 accuracy corrections", () => {
  it("l11 flags missingness before imputing", () => {
    const flag = seed.indexOf('df["humidity_was_missing"] = df["humidity"].isna()');
    const fill = seed.indexOf('train["humidity"] = train["humidity"].fillna(train_median)');
    expect(flag).toBeGreaterThan(-1);
    expect(flag).toBeLessThan(fill);
  });
  it("l11 imputes with the training median only, applied to both splits", () => {
    expect(seed).not.toContain('df["humidity"].fillna(df["humidity"].median())');
    const split = seed.indexOf("test = df.drop(train.index)");
    const median = seed.indexOf('train_median = train["humidity"].median()');
    expect(split).toBeGreaterThan(-1);
    expect(split).toBeLessThan(median);
    expect(seed).toContain('test["humidity"] = test["humidity"].fillna(train_median)');
  });
  it("l11 toy numbers match pandas median behaviour", () => {
    const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); const m = s.length / 2; return s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2; };
    const train = [10, 13, 20]; // NaN skipped, as pandas does
    expect(median(train)).toBe(13);
    expect(median([...train, 40])).toBe(16.5);
    expect(seed).toContain("has median 13.0, so training becomes `[10, 13, 13, 20]` and test `[NaN, 40]` becomes `[13, 40]`. A median over all rows would be 16.5");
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
    expect(seed).toMatch(/synthetic figures \(illustrative only, not real observations\): the statement "Station A has the lowest observed mean/);
    expect(seed.slice(seed.indexOf("a finding you can defend"), seed.indexOf("a finding you can defend") + 800)).not.toContain("Jos-03");
    expect(seed).toMatch(/n = 1,204 are synthetic placeholders[^\n]*\nax\.set_title/);
  });
});

describe("ai101-l2 comprehension example", () => {
  it("uses neutral synthetic station labels", () => {
    const start = seed.indexOf("Given raw rows, keep valid readings and index them by station:");
    const example = seed.slice(start, seed.indexOf("One line does filtering", start));
    expect(start).toBeGreaterThan(-1);
    expect(example).not.toMatch(/Lagos-01|Kano-02|Jos-03/);
    expect(seed).toContain('# Synthetic teaching example: made-up readings, not real observations.\nrows = [("Station A", "21.5"), ("Station B", ""), ("Station C", "19.0")]');
  });
  it("shows the output the comprehension really produces", () => {
    const rows: [string, string][] = [["Station A", "21.5"], ["Station B", ""], ["Station C", "19.0"]];
    const clean = Object.fromEntries(rows.filter(([, v]) => v).map(([s, v]) => [s, parseFloat(v)]));
    expect(clean).toEqual({ "Station A": 21.5, "Station C": 19 });
    expect(seed).toContain("# {'Station A': 21.5, 'Station C': 19.0}");
  });
});

describe("ai101-l1 example identifier", () => {
  it("uses a neutral station label and no AI-101 lesson keeps the old place-like IDs", () => {
    expect(seed).toContain('station     = "Station A" # str');
    expect(seed).not.toMatch(/Lagos-01|Kano-02|Jos-03/);
  });
});
