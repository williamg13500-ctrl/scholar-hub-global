import { describe, expect, it } from "vitest";
import {
  normalizeCertificateStatus,
  normalizeCertificateType,
  parseVerificationResponse,
  portalCertificateTypeLabel,
  publicVerificationTypeLabel,
} from "./certificates";

describe("certificate helpers", () => {
  it("defaults missing type and status to course and active", () => {
    expect(normalizeCertificateType(undefined)).toBe("course");
    expect(normalizeCertificateType(null)).toBe("course");
    expect(normalizeCertificateType("program")).toBe("program");

    expect(normalizeCertificateStatus(undefined)).toBe("active");
    expect(normalizeCertificateStatus(null)).toBe("active");
    expect(normalizeCertificateStatus("revoked")).toBe("revoked");
  });

  it("formats portal and public verification labels accurately", () => {
    expect(portalCertificateTypeLabel("course")).toBe("Legacy course certificate");
    expect(portalCertificateTypeLabel("program")).toBe("Program certificate");
    expect(publicVerificationTypeLabel("course")).toBe("Course completion");
    expect(publicVerificationTypeLabel("program")).toBe("Program completion");
  });

  it("returns unavailable when the RPC errors (e.g. old live signature)", () => {
    expect(
      parseVerificationResponse(null, { code: "PGRST202", message: "Could not find the function" }),
    ).toEqual({ state: "unavailable" });
  });

  it("returns unavailable when a legacy row shape is returned", () => {
    expect(
      parseVerificationResponse(
        [{ certificate_number: "SU-2026-ABC", student_name: "Ada", course_title: "AI 101", issued_at: "2026-01-01" }],
        null,
      ),
    ).toEqual({ state: "unavailable" });
  });

  it("returns not_found when an empty array is returned", () => {
    expect(parseVerificationResponse([], null)).toEqual({ state: "not_found" });
  });

  it("parses active and revoked new-shape verification rows", () => {
    const activeRow = {
      recipient_name: "Ada Lovelace",
      title: "AI Foundations",
      type: "program",
      completed_at: "2026-11-20",
      issued_at: "2026-11-21T12:00:00Z",
      status: "active",
    };
    expect(parseVerificationResponse([activeRow], null)).toEqual({
      state: "found",
      record: activeRow,
    });

    const revokedRow = { ...activeRow, type: "course", status: "revoked" };
    expect(parseVerificationResponse([revokedRow], null)).toEqual({
      state: "found",
      record: revokedRow,
    });
  });
});