import { broadcastShape, describe, it, expect } from "vitest";
import {
  TYPE_QUIZ,
  checkTypeAnswer,
  isClose,
  buildComprehension,
  broadcastShape,
  firstContact,
  groupStats,
  median,
  recommendChart,
  writeThroughSliceView,
  writeToMaskCopy,
  freshGrid,
  fitTransformMedian,
} from "./logic";
import { DF_ROWS, DF_COLUMNS } from "./DataFrameAnatomy";
import { SAC_ROWS, SAC_MIN } from "./SplitApplyCombine";
import { TRAIN, TEST } from "./MissingnessPatterns";

describe("type quiz", () => {
  it("has Python's answers", () => {
    expect(TYPE_QUIZ.map((q) => q.answer)).toEqual(["3.5", "3", '"333"']);
    expect(checkTypeAnswer(0, "3.5")).toBe(true);
    expect(checkTypeAnswer(1, "3.5")).toBe(false);
    expect(checkTypeAnswer(2, '"333"')).toBe(true);
    expect(checkTypeAnswer(9, "3")).toBe(false);
  });
  it("0.1 + 0.2 is not 0.3 but is close", () => {
    expect(isClose(0.1 + 0.2, 0.3)).toBe(true);
    expect(isClose(Infinity, Infinity)).toBe(true);
    expect(isClose(Infinity, -Infinity)).toBe(false);
    expect(isClose(Infinity, 1e308)).toBe(false);
    expect(isClose(1, 1.1)).toBe(false);
  });
});

describe("comprehension builder", () => {
  it("filters then transforms", () => {
    expect(buildComprehension("gt20", "double")).toEqual([50, 62, 80]);
    expect(buildComprehension("even", "minus10")).toEqual([2, 8, 30]);
    expect(buildComprehension("none", "same")).toEqual([12, 25, 31, 18, 40]);
  });
});

describe("broadcast shape rule", () => {
  it("matches from the right", () => {
    expect(broadcastShape([3, 4], [4])).toEqual([3, 4]);
    expect(broadcastShape([3, 4], [3, 1])).toEqual([3, 4]);
    expect(broadcastShape([3, 4], [3])).toBeNull();
    expect(broadcastShape([5, 1], [1, 6])).toEqual([5, 6]);
    expect(broadcastShape([5, 3], [3, 5])).toBeNull();
    expect(broadcastShape([2, 3, 4], [4])).toEqual([2, 3, 4]);
  });
});

describe("first-contact checklist", () => {
  it("reports shape, missing share and duplicates", () => {
    const r = firstContact(DF_ROWS, DF_COLUMNS);
    expect(r.shape).toEqual([4, 3]);
    expect(r.missing.temperature).toBe(0.25);
    expect(r.missing.station).toBe(0);
    expect(r.duplicates).toBe(1);
  });
});

describe("group counts", () => {
  it("counts per group and flags small groups", () => {
    const s = groupStats(SAC_ROWS, SAC_MIN);
    expect(s.map((g) => [g.group, g.count, g.tooFew])).toEqual([
      ["Group A", 4, false],
      ["Group B", 3, false],
      ["Group C", 1, true],
    ]);
    expect(s[0].mean).toBe(19.5);
  });
});

describe("imputation leakage", () => {
  it("train-only median differs from all-rows median", () => {
    const nums = (xs: (number | null)[]) => xs.filter((v): v is number => v !== null);
    expect(median(nums(TRAIN))).toBe(13);
    expect(median(nums([...TRAIN, ...TEST]))).toBe(15);
    expect(median([])).toBeNaN();
  });
});

describe("chart recommendation", () => {
  it("maps questions to the lesson's chart forms", () => {
    expect(recommendChart("distribution")).toBe("Histogram");
    expect(recommendChart("relationship")).toBe("Scatter plot");
    expect(recommendChart("comparison")).toBe("Bar chart, sorted by value");
    expect(recommendChart("time")).toBe("Line chart");
  });
});

describe("view vs copy", () => {
  it("writing through a basic slice view changes the original", () => {
    const m = writeThroughSliceView();
    // s = m[0:2, 1:3] covers values 1, 2, 5, 6
    expect(m).toEqual([0, 99, 99, 3, 4, 99, 99, 7, 8, 9, 10, 11]);
  });
  it("writing to a boolean-mask copy leaves the original unchanged", () => {
    const { original, copy } = writeToMaskCopy();
    expect(original).toEqual(freshGrid());
    expect(copy).toEqual([99, 99, 99, 99]);
  });
});

describe("fit imputer on train only", () => {
  it("uses the training median for both splits", () => {
    const r = fitTransformMedian(TRAIN, TEST);
    expect(r.fitted).toBe(13);
    expect(r.train).toEqual([10, 12, 13, 14, 16]);
    expect(r.test).toEqual([40, 13, 42]);
  });
});

describe("group means are computed from shown rows", () => {
  it("matches hand calculation", () => {
    const s = groupStats(SAC_ROWS, SAC_MIN);
    expect(s.map((g) => g.mean)).toEqual([19.5, 34, 27]);
  });
});

describe("broadcasting edge cases (NumPy semantics)", () => {
  it("a size-1 dimension takes the other size, including 0", () => {
    expect(broadcastShape([0], [1])).toEqual([0]);
    expect(broadcastShape([1], [0])).toEqual([0]);
    expect(broadcastShape([3, 0], [3, 1])).toEqual([3, 0]);
    expect(broadcastShape([0], [3])).toBeNull();
  });
});
