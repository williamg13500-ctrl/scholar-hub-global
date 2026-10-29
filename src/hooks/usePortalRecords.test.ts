import { describe, it, expect } from "vitest";
import { unwrapAll } from "./usePortalRecords";

describe("unwrapAll", () => {
  it("throws the first backend error instead of returning empty records", () => {
    const err = new Error("permission denied");
    expect(() => unwrapAll([{ data: [], error: null }, { data: null, error: err }])).toThrow("permission denied");
  });
  it("returns results unchanged when every query succeeded", () => {
    const ok = [{ data: [1], error: null }, { data: [], error: null }];
    expect(unwrapAll(ok)).toBe(ok);
  });
});
