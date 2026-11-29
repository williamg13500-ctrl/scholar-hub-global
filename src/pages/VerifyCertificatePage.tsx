import { FormEvent, useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CheckCircle2, Search, ShieldAlert, AlertTriangle } from "lucide-react";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import Seo from "@/components/Seo";
import { supabase } from "@/integrations/supabase/client";
import {
  parseVerificationResponse,
  publicVerificationTypeLabel,
  type VerificationOutcome,
} from "@/lib/certificates";

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

type VerifyRpc = (
  fn: string,
  args: Record<string, unknown>,
) => Promise<{ data: unknown; error: unknown }>;

const VerifyCertificatePage = () => {
  const { code: routeCode } = useParams<{ code?: string }>();
  const navigate = useNavigate();
  const [inputCode, setInputCode] = useState(routeCode ?? "");
  const [loading, setLoading] = useState(false);
  const [outcome, setOutcome] = useState<VerificationOutcome | null>(null);
  const [checkedCode, setCheckedCode] = useState<string | null>(null);

  const runLookup = useCallback(async (rawCode: string) => {
    const trimmed = rawCode.trim();
    if (!trimmed) {
      setOutcome(null);
      setCheckedCode(null);
      return;
    }
    setLoading(true);
    setCheckedCode(trimmed);
    try {
      const rpc = supabase.rpc.bind(supabase) as unknown as VerifyRpc;
      const { data, error } = await rpc("verify_certificate", { code: trimmed });
      setOutcome(parseVerificationResponse(data, error));
    } catch {
      setOutcome({ state: "unavailable" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (routeCode) {
      setInputCode(routeCode);
      void runLookup(routeCode);
    } else {
      setOutcome(null);
      setCheckedCode(null);
    }
  }, [routeCode, runLookup]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = inputCode.trim();
    if (!trimmed) return;
    if (routeCode && routeCode.trim() === trimmed) {
      void runLookup(trimmed);
    } else {
      navigate(`/verify/${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <PageLayout>
      <Seo
        title="Verify a Certificate — Scholars University"
        description="Confirm the authenticity and status of a Scholars University completion certificate using its certificate number."
        path="/verify"
      />

      <PageHeader
        eyebrow="Credential Verification"
        title="Verify a certificate"
        intro="Enter a Scholars University certificate number to confirm the recipient, completed credential, dates, and current status."
        crumbs={[{ label: "Home", to: "/" }, { label: "Verify a certificate" }]}
      />

      <section className="py-10 sm:py-14">
        <div className="container mx-auto max-w-2xl px-5 sm:px-6">
          <form onSubmit={handleSubmit} className="rounded border border-border bg-card p-6">
            <label
              htmlFor="certificate-code"
              className="block font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground"
            >
              Certificate number
            </label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <input
                id="certificate-code"
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                placeholder="e.g. SU-2026-8F3K2Q9D"
                autoComplete="off"
                spellCheck={false}
                className="flex-1 rounded border border-border bg-background px-3.5 py-2.5 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !inputCode.trim()}
                className="inline-flex items-center justify-center gap-2 rounded bg-primary px-5 py-2.5 font-heading text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                <Search size={15} />
                {loading ? "Checking…" : "Verify"}
              </button>
            </div>
          </form>

          {outcome?.state === "unavailable" && (
            <div
              role="status"
              className="mt-6 flex items-start gap-3 rounded border border-border bg-card p-5"
            >
              <AlertTriangle size={18} className="mt-0.5 shrink-0 text-primary" />
              <div>
                <h2 className="font-heading text-sm font-semibold text-foreground">
                  Verification is temporarily unavailable
                </h2>
                <p className="mt-1 font-body text-sm text-muted-foreground">
                  We could not check certificate records right now. Please try again later.
                </p>
              </div>
            </div>
          )}

          {outcome?.state === "not_found" && (
            <div
              role="status"
              className="mt-6 rounded border border-border bg-card p-6 text-center"
            >
              <p className="font-heading text-sm font-semibold text-foreground">
                No certificate found for this number.
              </p>
              {checkedCode && (
                <p className="mt-1 font-mono text-xs text-muted-foreground">{checkedCode}</p>
              )}
            </div>
          )}

          {outcome?.state === "found" && (
            <div className="mt-6 rounded border border-border bg-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                    {publicVerificationTypeLabel(outcome.record.type)}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-foreground">
                    {outcome.record.title}
                  </h2>
                </div>
                {outcome.record.status === "revoked" ? (
                  <span className="inline-flex items-center gap-1.5 rounded border border-destructive/40 bg-destructive/10 px-3 py-1 font-mono text-xs font-medium uppercase tracking-wider text-destructive">
                    <ShieldAlert size={14} /> Revoked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded border border-primary/40 bg-primary/10 px-3 py-1 font-mono text-xs font-medium uppercase tracking-wider text-primary">
                    <CheckCircle2 size={14} /> Active
                  </span>
                )}
              </div>

              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                    Recipient
                  </dt>
                  <dd className="mt-1 font-body text-sm font-medium text-foreground">
                    {outcome.record.recipient_name}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                    Credential type
                  </dt>
                  <dd className="mt-1 font-body text-sm text-foreground">
                    {publicVerificationTypeLabel(outcome.record.type)}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                    Completed date
                  </dt>
                  <dd className="mt-1 font-body text-sm text-foreground">
                    {formatDate(outcome.record.completed_at)}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                    Issued date
                  </dt>
                  <dd className="mt-1 font-body text-sm text-foreground">
                    {formatDate(outcome.record.issued_at)}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </section>
    </PageLayout>
  );
};

export default VerifyCertificatePage;