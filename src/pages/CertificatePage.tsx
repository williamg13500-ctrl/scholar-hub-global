import { useEffect, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { ArrowLeft, Download, Award } from "lucide-react";
import mascotLogo from "@/assets/mascot-logo.png";

interface CertData {
  id: string;
  certificate_number: string;
  issued_at: string;
  course: { title: string; instructor: string | null } | null;
  fullName: string;
}

const CertificatePage = () => {
  const { certificateId } = useParams<{ certificateId: string }>();
  const { user, loading } = useAuth();
  const [data, setData] = useState<CertData | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!certificateId || !user) return;
    (async () => {
      const { data: cert } = await (supabase as any)
        .from("certificates")
        .select("id, certificate_number, issued_at, course_id")
        .eq("id", certificateId)
        .eq("user_id", user.id)
        .maybeSingle();
      if (!cert) {
        setNotFound(true);
        setLoadingData(false);
        return;
      }
      const [{ data: course }, { data: profile }] = await Promise.all([
        supabase.from("courses").select("title, instructor").eq("id", cert.course_id).maybeSingle(),
        supabase.from("profiles").select("full_name").eq("user_id", user.id).maybeSingle(),
      ]);
      setData({
        id: cert.id,
        certificate_number: cert.certificate_number,
        issued_at: cert.issued_at,
        course: course as any,
        fullName: (profile as any)?.full_name || user.email || "Student",
      });
      setLoadingData(false);
    })();
  }, [certificateId, user]);

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl print:hidden">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/dashboard" className="flex items-center gap-3">
            <img src={mascotLogo} alt="AI Scholar" className="h-9 w-9 rounded-full" />
            <span className="font-display text-base font-bold tracking-wider text-primary">AI SCHOLAR</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="flex items-center gap-2 font-heading text-sm text-muted-foreground hover:text-primary">
              <ArrowLeft size={16} /> Dashboard
            </Link>
            <button
              onClick={() => window.print()}
              disabled={!data}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm font-semibold text-primary-foreground transition-all hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50"
            >
              <Download size={16} /> Download / Print
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-4xl px-6 py-10 print:p-0">
        {loadingData ? (
          <p className="text-muted-foreground">Loading certificate…</p>
        ) : notFound || !data ? (
          <p className="text-muted-foreground">Certificate not found.</p>
        ) : (
          <div
            id="certificate"
            className="relative overflow-hidden rounded-2xl border-4 border-primary/40 bg-gradient-to-br from-card via-background to-card p-10 sm:p-16 shadow-2xl shadow-primary/10 print:border-primary print:shadow-none"
          >
            <div className="pointer-events-none absolute inset-0 opacity-5 [background-image:radial-gradient(circle_at_1px_1px,hsl(var(--primary))_1px,transparent_0)] [background-size:24px_24px]" />

            <div className="relative text-center">
              <div className="flex justify-center mb-4">
                <img src={mascotLogo} alt="AI Scholar" className="h-16 w-16 rounded-full ring-2 ring-primary/40" />
              </div>
              <div className="font-display text-xs tracking-[0.4em] text-primary">AI SCHOLAR</div>
              <div className="mt-1 text-[10px] tracking-widest text-muted-foreground">INTERNATIONAL UNIVERSITY</div>

              <div className="mt-8 flex items-center justify-center gap-2">
                <Award size={20} className="text-primary" />
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
                  Certificate of Completion
                </h1>
                <Award size={20} className="text-primary" />
              </div>

              <p className="mt-8 text-sm text-muted-foreground">This certifies that</p>
              <p className="mt-3 font-display text-3xl sm:text-4xl font-bold text-primary">
                {data.fullName}
              </p>

              <p className="mt-6 text-sm text-muted-foreground">has successfully completed the course</p>
              <p className="mt-2 font-heading text-xl sm:text-2xl font-semibold text-foreground">
                {data.course?.title || "Course"}
              </p>

              {data.course?.instructor && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Instructed by <span className="text-foreground">{data.course.instructor}</span>
                </p>
              )}

              <div className="mx-auto mt-10 h-px w-24 bg-primary/40" />

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
                <div className="text-left">
                  <div className="text-[10px] uppercase tracking-widest">Issued</div>
                  <div className="mt-1 font-heading text-sm text-foreground">
                    {new Date(data.issued_at).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-widest">Certificate ID</div>
                  <div className="mt-1 font-mono text-sm text-foreground">{data.certificate_number}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <style>{`
        @media print {
          @page { size: landscape; margin: 0.5in; }
          body { background: white !important; }
        }
      `}</style>
    </div>
  );
};

export default CertificatePage;
