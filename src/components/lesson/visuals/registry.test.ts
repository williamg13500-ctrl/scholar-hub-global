import { describe, it, expect } from "vitest";
import { getVisual, visualRegistry } from "./index";

const IDS = [
  "array-shapes",
  "slicing-masks",
  "broadcasting",
  "type-cards",
  "container-chooser",
  "function-box",
  "traceback-reader",
  "dataframe-anatomy",
  "split-apply-combine",
  "missingness-patterns",
  "chart-chooser",
  "neural-network",
  "processor-cycle",
  "normal-distribution",
];

describe("visual registry", () => {
  it("resolves every known visual", () => {
    for (const id of IDS) {
      expect(getVisual(id)).toBeDefined();
      expect(getVisual(id)).toBe(visualRegistry[id as keyof typeof visualRegistry]);
    }
    expect(Object.keys(visualRegistry).sort()).toEqual([...IDS].sort());
  });
  it("trims whitespace around IDs", () => {
    expect(getVisual("  broadcasting\n")).toBe(visualRegistry.broadcasting);
  });
  it("returns undefined for unknown or unsafe IDs", () => {
    expect(getVisual("nope")).toBeUndefined();
    expect(getVisual("__proto__")).toBeUndefined();
    expect(getVisual("toString")).toBeUndefined();
    expect(getVisual("")).toBeUndefined();
    expect(getVisual(null)).toBeUndefined();
  });
});
