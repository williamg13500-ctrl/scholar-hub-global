export type CertificateType = "course" | "program";
export type CertificateStatus = "active" | "revoked";

/**
 * Optional fields that arrive once the staged program-certificates migration
 * is applied. Before the migration, callers treat them as absent and default
 * to legacy course / active.
 */
export interface CertificateRowLike {
  id: string;
  certificate_number: string;
  issued_at: string;
  course_id?: string | null;
  program_slug?: string | null;
  type?: string | null;
  status?: string | null;
  recipient_name?: string | null;
  title?: string | null;
  completed_at?: string | null;
  revoked_at?: string | null;
  revoked_reason?: string | null;
}

export interface VerifiedCertificate {
  recipient_name: string;
  title: string;
  type: CertificateType;
  completed_at: string;
  issued_at: string;
  status: CertificateStatus;
}

export type VerificationOutcome =
  | { state: "found"; record: VerifiedCertificate }
  | { state: "not_found" }
  | { state: "unavailable" };

export function normalizeCertificateType(value?: string | null): CertificateType {
  return value === "program" ? "program" : "course";
}

export function normalizeCertificateStatus(value?: string | null): CertificateStatus {
  return value === "revoked" ? "revoked" : "active";
}

export function portalCertificateTypeLabel(type: CertificateType): string {
  return type === "program" ? "Program certificate" : "Legacy course certificate";
}

export function publicVerificationTypeLabel(type: CertificateType): string {
  return type === "program" ? "Program completion" : "Course completion";
}

/**
 * Parses the result of rpc("verify_certificate", { code }).
 * If the RPC errored (e.g. live DB still has the old _certificate_number
 * signature) or returned an unexpected/legacy row shape, returns "unavailable"
 * instead of crashing or displaying mismatched fields.
 */
export function parseVerificationResponse(
  data: unknown,
  error: unknown,
): VerificationOutcome {
  if (error) return { state: "unavailable" };
  if (!Array.isArray(data)) return { state: "unavailable" };
  if (data.length === 0) return { state: "not_found" };

  const row = data[0];
  if (!row || typeof row !== "object") return { state: "unavailable" };
  const r = row as Record<string, unknown>;

  if (
    typeof r.recipient_name !== "string" ||
    typeof r.title !== "string" ||
    (r.type !== "course" && r.type !== "program") ||
    typeof r.completed_at !== "string" ||
    typeof r.issued_at !== "string" ||
    (r.status !== "active" && r.status !== "revoked")
  ) {
    return { state: "unavailable" };
  }

  return {
    state: "found",
    record: {
      recipient_name: r.recipient_name,
      title: r.title,
      type: r.type,
      completed_at: r.completed_at,
      issued_at: r.issued_at,
      status: r.status,
    },
  };
}