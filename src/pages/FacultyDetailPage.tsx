import { Link, useParams } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import NotFound from "@/pages/NotFound";
import { FACULTY_NOTICE } from "@/data/faculty";
import { usePublicFaculty } from "@/hooks/useFacultyAdmin";
import { getSchoolBySlug, getCourseByKey } from "@/data/catalog";

const FacultyDetailPage = () => {
  const { slug = "" } = useParams();
  const { faculty, isLoading } = usePublicFaculty();
  const scholar = faculty.find((f) => f.slug === slug);
  if (!scholar && isLoading) return <PageLayout><p role="status" className="container mx-auto px-5 py-16 font-body text-sm text-muted-foreground">Loading profile…</p></PageLayout>;
  if (!scholar) return <NotFound />;

  const schools = scholar.schools.map(getSchoolBySlug).filter(Boolean);
  const courses = scholar.courses.map(getCourseByKey).filter(Boolean);

  return (
    <PageLayout>
      <Seo
        title={`${scholar.name} — Scholar Profile — Scholars University`}
        description={`${scholar.name}, ${scholar.title}. Distinguished scholar profile referenced by Scholars University, linked to the official public profile.`}
        path={`/faculty/${scholar.slug}`}
        breadcrumbs={[{ label: "Faculty", to: "/faculty" }, { label: scholar.name }]}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: scholar.name,
          jobTitle: scholar.title,
          affiliation: { "@type": "Organization", name: scholar.affiliation },
          url: scholar.profileUrl,
        }}
      />
      <PageHeader
        eyebrow={scholar.relationshipStatus}
        title={scholar.name}
        intro={scholar.title}
        crumbs={[{ label: "Faculty", to: "/faculty" }, { label: scholar.name }]}
        stats={[
          { label: "Affiliation", value: scholar.affiliation },
          { label: "Region", value: `${scholar.country}` },
        ]}
      >
        <a
          href={scholar.profileUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="btn-primary inline-flex items-center gap-2 !px-4 !py-2 !text-sm"
        >
          Official profile <ExternalLink size={14} />
        </a>
      </PageHeader>

      <section className="py-8 sm:py-10">
        <div className="container mx-auto grid gap-8 px-5 sm:px-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-7">
            <div>
              <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">Profile</h2>
              <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">{scholar.bio}</p>
            </div>

            <div>
              <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                Lecture topics referenced in our teaching
              </h2>
              <ul className="mt-3 space-y-2">
                {scholar.lectureTopics.map((t) => (
                  <li key={t} className="font-body text-sm leading-relaxed text-muted-foreground">• {t}</li>
                ))}
              </ul>
            </div>

            <p className="rounded-2xl border border-border/50 bg-card/30 p-4 font-body text-xs leading-relaxed text-muted-foreground">
              {FACULTY_NOTICE}
            </p>
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-border/50 bg-card/40 p-5">
              <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">Expertise</h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {scholar.expertise.map((e) => (
                  <span key={e} className="rounded-full bg-primary/10 px-2.5 py-1 font-body text-xs text-primary">
                    {e}
                  </span>
                ))}
              </div>
            </div>

            {schools.length > 0 && (
              <div className="rounded-2xl border border-border/50 bg-card/40 p-5">
                <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                  Related schools
                </h2>
                <div className="mt-3 flex flex-col gap-2">
                  {schools.map((s) => (
                    <Link
                      key={s!.slug}
                      to={`/schools/${s!.slug}`}
                      className="font-body text-sm text-muted-foreground hover:text-primary"
                    >
                      {s!.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {courses.length > 0 && (
              <div className="rounded-2xl border border-border/50 bg-card/40 p-5">
                <h2 className="font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                  Related courses
                </h2>
                <div className="mt-3 flex flex-col gap-2">
                  {courses.map((c) => (
                    <Link
                      key={c!.code}
                      to={`/courses/${c!.key}`}
                      className="font-body text-sm text-muted-foreground hover:text-primary"
                    >
                      {c!.code} · {c!.title}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>
    </PageLayout>
  );
};

export default FacultyDetailPage;
