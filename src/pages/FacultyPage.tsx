import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import { SearchInput, FilterChips, EmptyState, ResultCount } from "@/components/DirectoryControls";
import { FACULTY_NOTICE, facultyRegions, allExpertise, type FacultyProfile } from "@/data/faculty";
import { allSchools } from "@/data/catalog";
import { usePublicFaculty } from "@/hooks/useFacultyAdmin";

const Card = ({ f }: { f: FacultyProfile }) => (
  <article className="flex flex-col rounded-2xl border border-border/50 bg-card/40 p-5 transition-colors hover:border-primary/40">
    <Link to={`/faculty/${f.slug}`} className="font-heading text-base font-semibold text-foreground hover:text-primary">
      {f.name}
    </Link>
    <p className="mt-1 font-body text-sm text-muted-foreground">{f.title}</p>
    <p className="mt-2 font-body text-xs text-muted-foreground">
      {f.affiliation} • {f.country}
    </p>
    <div className="mt-3 flex flex-wrap gap-1.5">
      {f.expertise.slice(0, 3).map((e) => (
        <span key={e} className="rounded-full bg-primary/10 px-2.5 py-1 font-body text-[11px] text-primary">
          {e}
        </span>
      ))}
    </div>
    <p className="mt-4 font-heading text-[10px] uppercase tracking-[0.18em] text-primary">{f.relationshipStatus}</p>
    <a
      href={f.profileUrl}
      target="_blank"
      rel="noreferrer noopener"
      className="mt-2 inline-flex items-center gap-1.5 font-body text-xs text-muted-foreground hover:text-primary"
    >
      Official profile <ExternalLink size={12} />
    </a>
  </article>
);

const FacultyPage = () => {
  const { faculty } = usePublicFaculty();
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<string>("all");
  const [school, setSchool] = useState<string>("all");
  const [expertise, setExpertise] = useState<string>("all");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faculty.filter((f) => {
      if (region !== "all" && f.region !== region) return false;
      if (school !== "all" && !f.schools.includes(school)) return false;
      if (expertise !== "all" && !f.expertise.includes(expertise)) return false;
      if (!q) return true;
      return [f.name, f.title, f.affiliation, f.bio, ...f.expertise].join(" ").toLowerCase().includes(q);
    });
  }, [faculty, query, region, school, expertise]);

  const african = results.filter((f) => f.region === "Africa");
  const global = results.filter((f) => f.region !== "Africa");

  return (
    <PageLayout>
      <Seo
        title="Faculty & Scholars — Scholars University"
        description="Distinguished scholars and reference faculty referenced by Scholars University, including leading African technology researchers, each linked to their official public profile."
        path="/faculty"
        breadcrumbs={[{ label: "Faculty" }]}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: faculty.map((f, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: f.name,
            url: `https://aischolarhub.online/faculty/${f.slug}`,
          })),
        }}
      />
      <PageHeader
        art="collaboration"
        eyebrow="Directory"
        title="Faculty & scholars"
        intro="Distinguished scholars whose published work shapes what we teach — with African technology leaders listed alongside global ones."
        crumbs={[{ label: "Faculty" }]}
        stats={[{ label: "Profiles", value: String(faculty.length) }]}
      />

      <section className="py-8 sm:py-10">
        <div className="container mx-auto px-5 sm:px-6">
          <p className="rounded-2xl border border-border/50 bg-card/30 p-4 font-body text-xs leading-relaxed text-muted-foreground">
            {FACULTY_NOTICE}
          </p>

          <div className="mt-6 flex flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <SearchInput
                value={query}
                onChange={setQuery}
                label="Search scholars"
                placeholder="Search by name, affiliation or field"
              />
              <ResultCount count={results.length} noun="profile" />
            </div>
            <FilterChips
              label="Region"
              value={region}
              onChange={setRegion}
              options={facultyRegions.map((r) => ({ value: r, label: r }))}
            />
            <FilterChips
              label="School"
              value={school}
              onChange={setSchool}
              options={allSchools.map((s) => ({ value: s.slug, label: s.name.replace("School of ", "") }))}
            />
            <FilterChips
              label="Expertise"
              value={expertise}
              onChange={setExpertise}
              options={allExpertise.map((e) => ({ value: e, label: e }))}
            />
          </div>

          {african.length > 0 && (
            <>
              <h2 className="mt-9 font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                African technology leaders
              </h2>
              <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {african.map((f) => (
                  <Card key={f.slug} f={f} />
                ))}
              </div>
            </>
          )}

          {global.length > 0 && (
            <>
              <h2 className="mt-9 font-heading text-sm uppercase tracking-[0.18em] text-muted-foreground">
                Global scholars
              </h2>
              <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {global.map((f) => (
                  <Card key={f.slug} f={f} />
                ))}
              </div>
            </>
          )}

          {results.length === 0 && (
            <div className="mt-6">
              <EmptyState message="No scholar matches those filters." />
            </div>
          )}
        </div>
      </section>
    </PageLayout>
  );
};

export default FacultyPage;
