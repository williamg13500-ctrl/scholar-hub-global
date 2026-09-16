import { Link } from "react-router-dom";
import { Award } from "lucide-react";
import Seo from "@/components/Seo";
import { PortalPageHeader } from "@/components/PortalLayout";
import { useMyCredentials } from "@/hooks/usePortalRecords";

const CredentialsPage = () => {
  const { data: certificates, isLoading, error } = useMyCredentials();

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6">
      <Seo title="Credentials — Scholars University" description="Certificates of completion issued to you." path="/portal/credentials" noIndex />
      <PortalPageHeader
        title="Credentials"
        description="Certificates of completion issued after you finish a course. These are completion certificates, not accredited qualifications."
      />

      {isLoading && <p className="font-body text-sm text-muted-foreground">Loading credentials…</p>}
      {error && (
        <p className="font-body text-sm text-destructive">We could not load your credentials.</p>
      )}

      {!isLoading && !error && certificates && certificates.length === 0 && (
        <div className="rounded-lg border border-border bg-card p-8 text-center">
          <Award size={22} className="mx-auto text-muted-foreground" />
          <p className="mt-2 font-heading text-sm font-semibold text-foreground">
            No certificates yet
          </p>
          <p className="mx-auto mt-1 max-w-md font-body text-sm text-muted-foreground">
            Finish every lesson in a course and its certificate appears here automatically.
          </p>
          <Link
            to="/portal/courses"
            className="mt-4 inline-block rounded-md bg-primary px-4 py-2 font-heading text-[13px] font-semibold text-primary-foreground"
          >
            Continue learning
          </Link>
        </div>
      )}

      {certificates && certificates.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {certificates.map((c: any) => (
            <Link
              key={c.id}
              to={`/certificates/${c.id}`}
              className="rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40"
            >
              <Award size={18} className="text-primary" />
              <h2 className="mt-2 font-heading text-sm font-semibold text-foreground">
                {c.courseTitle}
              </h2>
              <p className="mt-1 font-body text-xs text-muted-foreground">
                {c.certificate_number}
              </p>
              {c.issued_at && (
                <p className="mt-2 font-body text-xs text-muted-foreground">
                  Issued {new Date(c.issued_at).toLocaleDateString()}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default CredentialsPage;
