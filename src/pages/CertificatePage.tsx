import { useEffect, useRef, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { ArrowLeft, Download, Award, Printer, Loader2, ShieldAlert, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import mascotLogo from "@/assets/mascot-logo.png";
import {
  normalizeCertificateStatus,
  normalizeCertificateType,
  portalCertificateTypeLabel,
  type CertificateRowLike,
  type CertificateStatus,
  type CertificateType,
} from "@/lib/certificates";

interface CertData {
  id: string;
  certificate_number: string;
  issued_at: string;
  completed_at: string | null;
  type: CertificateType;
  status: CertificateStatus;
  title: string;
  course: { title: string; instructor: string | null } | null;
  fullName: string;
}

const CertificatePage = () => {
  const { certificateId } = useParams<{ certificateId: string }>();
  const { user, loading } = useAuth();
  const [data, setData] = useState<CertData | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const certRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!certificateId || !user) return;
    (async () => {
      const { data: rawCert } = await supabase
        .from("certificates")
        .select("*")
        .eq("id", certificateId)
        .eq("user_id", user.id)
        .maybeSingle();
      const cert = rawCert as CertificateRowLike | null;
      if (!cert) {
        setNotFound(true);
        setLoadingData(false);
        return;
      }
      const certType = normalizeCertificateType(cert.type);
      const certStatus = normalizeCertificateStatus(cert.status);
      const [{ data: course }, { data: profile }] = await Promise.all([
        cert.course_id
          ? supabase.from("courses").select("title, instructor").eq("id", cert.course_id).maybeSingle()
          : Promise.resolve({ data: null }),
        supabase.from("profiles").select("full_name").eq("user_id", user.id).maybeSingle(),
      ]);
      setData({
        id: cert.id,
        certificate_number: cert.certificate_number,
        issued_at: cert.issued_at,
        completed_at: cert.completed_at ?? null,
        type: certType,
        status: certStatus,
        title: cert.title || course?.title || (certType === "program" ? cert.program_slug || "Program" : "Course"),
        course,
        fullName: cert.recipient_name || profile?.full_name || user.email || "Student",
      });
      setLoadingData(false);
    })();
  }, [certificateId, user]);

  const handleDownloadPdf = async () => {
    if (!certRef.current || !data) return;
    setDownloading(true);
    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const node = certRef.current;
      const canvas = await html2canvas(node, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        logging: false,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
      const w = canvas.width * ratio;
      const h = canvas.height * ratio;
      const x = (pageWidth - w) / 2;
      const y = (pageHeight - h) / 2;
      pdf.addImage(imgData, "PNG", x, y, w, h);
      const safeName = (data.title || "Certificate").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "_");
      pdf.save(`ScholarsUniversity_Certificate_${safeName}_${data.certificate_number}.pdf`);
      toast.success("Certificate downloaded");
    } catch (e) {
      console.error(e);
      toast.error("Could not generate PDF");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl print:hidden">
        <div className="container mx-auto flex items-center justify-between gap-3 px-6 py-4">
          <Link to="/dashboard" className="flex items-center gap-3">
            <img src={mascotLogo} alt="Scholars University" className="h-9 w-9 rounded-full" />
            <span className="hidden sm:inline font-display text-base font-bold tracking-wider text-primary">SCHOLARS UNIVERSITY</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link to="/dashboard" className="flex items-center gap-2 font-heading text-sm text-muted-foreground hover:text-primary">
              <ArrowLeft size={16} /> <span className="hidden sm:inline">Dashboard</span>
            </Link>
            {data && (
              <Link
                to={`/verify/${encodeURIComponent(data.certificate_number)}`}
                className="flex items-center gap-2 rounded-lg border border-border bg-secondary/50 px-3 sm:px-4 py-2 font-heading text-sm font-semibold text-foreground transition-all hover:bg-secondary"
              >
                <ExternalLink size={15} /> <span className="hidden sm:inline">Verify</span>
              </Link>
            )}
            <button
              onClick={() => window.print()}
              disabled={!data}
              className="flex items-center gap-2 rounded-lg border border-border bg-secondary/50 px-3 sm:px-4 py-2 font-heading text-sm font-semibold text-foreground transition-all hover:bg-secondary disabled:opacity-50"
            >
              <Printer size={16} /> <span className="hidden sm:inline">Print</span>
            </button>
            <button
              onClick={handleDownloadPdf}
              disabled={!data || downloading}
              className="flex items-center gap-2 rounded-lg bg-primary px-3 sm:px-4 py-2 font-heading text-sm font-semibold text-primary-foreground transition-all hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50"
            >
              {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
              <span className="hidden sm:inline">{downloading ? "Preparing…" : "Download PDF"}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-12 print:p-0">
        {loadingData ? (
          <p className="text-muted-foreground">Loading certificate…</p>
        ) : notFound || !data ? (
          <p className="text-muted-foreground">Certificate not found.</p>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-border bg-card px-4 py-3 print:hidden">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded border border-border bg-secondary/50 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {portalCertificateTypeLabel(data.type)}
                </span>
                {data.status === "revoked" && (
                  <span className="inline-flex items-center gap-1 rounded border border-destructive/40 bg-destructive/10 px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-destructive">
                    <ShieldAlert size={13} /> Revoked
                  </span>
                )}
              </div>
              <Link
                to={`/verify/${encodeURIComponent(data.certificate_number)}`}
                className="inline-flex items-center gap-1.5 font-body text-xs text-primary hover:underline"
              >
                Public verification link <ExternalLink size={12} />
              </Link>
            </div>

            <div className="overflow-x-auto">
            {/* Fixed landscape aspect for consistent PDF rendering (A4 landscape ~ 1.414:1) */}
            <div
              ref={certRef}
              id="certificate"
              className="relative mx-auto aspect-[1.414/1] w-full max-w-[1100px] overflow-hidden bg-[#0a0f1e] text-white shadow-2xl shadow-primary/20 print:shadow-none"
              style={{ minWidth: 900 }}
            >
              {/* Outer border frame */}
              <div className="absolute inset-4 border-2 border-[#22d3ee]/60" />
              <div className="absolute inset-6 border border-[#22d3ee]/30" />

              {/* Corner ornaments */}
              {[
                "top-6 left-6 border-t-2 border-l-2",
                "top-6 right-6 border-t-2 border-r-2",
                "bottom-6 left-6 border-b-2 border-l-2",
                "bottom-6 right-6 border-b-2 border-r-2",
              ].map((cls, i) => (
                <div key={i} className={`absolute ${cls} border-[#22d3ee] h-10 w-10`} />
              ))}

              {/* Circuit pattern background */}
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.08]"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1px 1px, #22d3ee 1px, transparent 0)",
                  backgroundSize: "28px 28px",
                }}
              />

              {/* Glow accents */}
              <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-[#22d3ee]/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#0ea5e9]/10 blur-3xl" />

              {/* Content */}
              <div className="relative flex h-full flex-col items-center justify-between px-16 py-14 text-center">
                {/* Header */}
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-4">
                    <img
                      src={mascotLogo}
                      alt="Scholars University"
                      className="h-16 w-16 rounded-full ring-2 ring-[#22d3ee]/60"
                      crossOrigin="anonymous"
                    />
                    <div className="text-left">
                      <div className="font-display text-xl font-bold tracking-[0.35em] text-[#22d3ee]">
                        SCHOLARS UNIVERSITY
                      </div>
                      <div className="text-[10px] tracking-[0.3em] text-white/60">
                        INTERNATIONAL UNIVERSITY
                      </div>
                    </div>
                  </div>
                </div>

                {/* Main */}
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-3 text-[#22d3ee]">
                    <div className="h-px w-16 bg-[#22d3ee]/60" />
                    <Award size={20} />
                    <div className="h-px w-16 bg-[#22d3ee]/60" />
                  </div>

                  <h1 className="mt-4 font-display text-4xl font-bold uppercase tracking-[0.15em] text-white">
                    Certificate
                  </h1>
                  <div className="mt-1 text-sm tracking-[0.5em] text-white/70">
                    OF COMPLETION
                  </div>

                  <p className="mt-8 text-sm text-white/60">This certificate is proudly presented to</p>
                  <p
                    className="mt-3 font-display text-5xl font-bold text-[#22d3ee]"
                    style={{
                      textShadow: "0 0 24px rgba(34,211,238,0.35)",
                    }}
                  >
                    {data.fullName}
                  </p>
                  <div className="mt-3 h-px w-72 bg-gradient-to-r from-transparent via-[#22d3ee]/60 to-transparent" />

                  <p className="mt-6 max-w-2xl text-sm leading-relaxed text-white/70">
                    {data.type === "program"
                      ? "has successfully completed all requirements of the program"
                      : "has successfully completed all lessons, quizzes and requirements of the course"}
                  </p>
                  <p className="mt-3 font-heading text-2xl font-semibold text-white">
                    “{data.title}”
                  </p>
                  {data.status === "revoked" && (
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded border border-destructive/60 bg-destructive/20 px-3 py-1 font-mono text-xs uppercase tracking-widest text-white">
                      Revoked
                    </p>
                  )}
                  {data.course?.instructor && (
                    <p className="mt-2 text-xs text-white/60">
                      Instructed by <span className="text-white">{data.course.instructor}</span>
                    </p>
                  )}
                </div>

                {/* Footer */}
                <div className="grid w-full grid-cols-3 items-end gap-6 text-xs text-white/70">
                  <div className="text-left">
                    <div className="border-b border-white/40 pb-1 font-heading text-sm text-white">
                      {new Date(data.issued_at).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </div>
                    <div className="mt-1 text-[10px] uppercase tracking-widest text-white/50">
                      Date of Issue
                    </div>
                  </div>

                  <div className="flex flex-col items-center">
                    <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#22d3ee]/70 bg-[#22d3ee]/10">
                      <div className="absolute inset-1 rounded-full border border-[#22d3ee]/40" />
                      <Award size={28} className="text-[#22d3ee]" />
                    </div>
                    <div className="mt-2 text-[9px] uppercase tracking-widest text-white/50">
                      Verified Seal
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="border-b border-white/40 pb-1 font-heading text-sm text-white">
                      Scholars University Faculty
                    </div>
                    <div className="mt-1 text-[10px] uppercase tracking-widest text-white/50">
                      Authorized Signature
                    </div>
                  </div>
                </div>

                {/* Certificate ID */}
                <div className="mt-4 font-mono text-[10px] tracking-widest text-white/40">
                  CERTIFICATE ID · {data.certificate_number}
                </div>
              </div>
            </div>
            </div>
          </div>
        )}
      </main>

      <style>{`
        @media print {
          @page { size: A4 landscape; margin: 0.4in; }
          body { background: white !important; }
          #certificate { box-shadow: none !important; }
        }
      `}</style>
    </div>
  );
};

export default CertificatePage;
