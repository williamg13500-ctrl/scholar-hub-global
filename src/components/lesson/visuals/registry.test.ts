import { describe, it, expect } from "vitest";
import { getVisual, visualRegistry } from "./index";

describe("visual registry", () => {
  it("resolves the three known visuals", () => {
    for (const id of ["array-shapes", "slicing-masks", "broadcasting"]) {
      expect(getVisual(id)).toBe(visualRegistry[id as keyof typeof visualRegistry]);
    }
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
