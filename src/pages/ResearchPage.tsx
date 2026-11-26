import { Link } from "react-router-dom";
import { ArrowRight, FlaskConical, Layers, Users } from "lucide-react";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import { allSchools, departments } from "@/data/catalog";
import { FACULTY_NOTICE } from "@/data/faculty";
import { inquiryAreasBySchool } from "@/lib/publicDirectories";

export const RESEARCH_EMPTY_MESSAGE =
  "Scholars University has no published research papers, funded projects or research partnerships to report yet.";

const nextSteps = [
  { to: "/labs", icon: FlaskConical, title: "Projects & labs", body: "Example project areas where coursework turns into applied build work." },
  { to: "/interdisciplinary", icon: Layers, title: "Interdisciplinary programs", body: "Pathways that combine departments, such as AI with medicine or engineering with climate." },
  { to: "/faculty", icon: Users, title: "Faculty & scholars", body: FACULTY_NOTICE },
];

const ResearchPage = () => {
  const areas = inquiryAreasBySchool(allSchools, departments);
  return (
    <PageLayout>
      <Seo
        title="Research — Scholars University"
        description="Areas of academic inquiry across Scholars University departments, with links to project labs, interdisciplinary programs and the scholar directory. No research outputs are claimed."
        path="/research"
        breadcrumbs={[{ label: "Research" }]}
      />
      <PageHeader
        art="lab"
        eyebrow="Research"
        title="Research and areas of inquiry"
        intro="This page shows the subjects our departments teach and investigate through coursework and projects. Published research will appear here only once it exists."
        crumbs={[{ label: "Research" }]}
      />

      <section aria-labelledby="published-research" className="py-8 sm:py-10">
        <div className="container mx-auto px-5 sm:px-6">
          <h2 id="published-research" className="font-display text-xl font-bold text-foreground">Published research</h2>
          <div className="mt-4 rounded-2xl border border-dashed border-border/60 bg-card/20 p-6 sm:p-8">
            <p className="font-body text-sm text-foreground">{RESEARCH_EMPTY_MESSAGE}</p>
            <p className="mt-2 font-body text-sm text-muted-foreground">
              Entries will be added when there is real, checkable work: a paper or report with a public link, named authors, and the project it came from.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="areas" className="border-t border-border py-8 sm:py-10">
        <div className="container mx-auto px-5 sm:px-6">
          <h2 id="areas" className="font-display text-xl font-bold text-foreground">Areas of inquiry by school</h2>
          <p className="mt-2 max-w-2xl font-body text-sm text-muted-foreground">
            These are teaching themes from our department catalog, not active research projects.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {areas.map((a) => (
              <article key={a.schoolSlug} className="rounded-2xl border border-border/50 bg-card/40 p-5">
                <h3 className="font-heading text-base font-semibold text-foreground">
                  <Link to={`/schools/${a.schoolSlug}`} className="rounded hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {a.schoolName}
                  </Link>
                </h3>
                <ul className="mt-3 space-y-2">
                  {a.departments.map((d) => (
                    <li key={d.slug} className="font-body text-sm">
                      <Link to={`/departments/${d.slug}`} className="rounded font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        {d.name}
                      </Link>
                      <span className="text-muted-foreground"> — {d.themes.slice(0, 4).join(", ")}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="related" className="border-t border-border py-8 sm:py-10">
        <div className="container mx-auto px-5 sm:px-6">
          <h2 id="related" className="font-display text-xl font-bold text-foreground">Related areas</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {nextSteps.map((s) => (
              <Link key={s.to} to={s.to} className="group rounded-2xl border border-border/50 bg-card/40 p-5 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <s.icon size={20} className="text-primary" aria-hidden="true" />
                <h3 className="mt-3 flex items-center gap-1 font-heading text-base font-semibold text-foreground">
                  {s.title} <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                </h3>
                <p className="mt-1 font-body text-sm text-muted-foreground">{s.body}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default ResearchPage;
