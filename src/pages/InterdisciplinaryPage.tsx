import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import {
  interdisciplinaryPrograms,
  getDepartment,
  getUniCourse,
  MASTERY_STATEMENT,
} from "@/data/university";

const InterdisciplinaryPage = () => (
  <PageLayout>
    <Seo
      title="Interdisciplinary Programs — Scholars University"
      description="Cross-school programs at Scholars University: AI for Healthcare, Computational Biology, Agricultural Robotics, Climate Technology, Human-AI Interaction, Technology Entrepreneurship, Autonomous Systems, FinTech, Cybersecurity Engineering and Smart Cities."
      path="/interdisciplinary"
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: interdisciplinaryPrograms.map((x, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: x.name,
          description: x.summary,
          url: `https://aischolarhub.online/interdisciplinary#${x.slug}`,
        })),
      }}
    />
    <PageHero
      eyebrow="Interdisciplinary Programs"
      title="Real problems do not respect departments."
      intro="These programs are assembled from courses in several departments at once. You keep one academic record and one standard, while working across schools."
    >
      <Link to="/departments" className="btn-primary">Browse departments</Link>
      <Link to="/admissions" className="btn-ghost">Apply / Enquire</Link>
    </PageHero>

    <section className="py-12 sm:py-16">
      <div className="container mx-auto px-5 sm:px-6">
        <p className="max-w-3xl rounded-2xl border border-border/50 bg-card/30 p-6 font-body text-sm leading-relaxed text-muted-foreground">
          {MASTERY_STATEMENT}
        </p>

        <div className="mt-10 space-y-10">
          {interdisciplinaryPrograms.map((x) => (
            <article key={x.slug} id={x.slug} className="scroll-mt-28 rounded-2xl border border-border/50 bg-card/40 p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-xl font-bold text-foreground sm:text-2xl">{x.name}</h2>
                <span className="rounded-full border border-border/60 px-2 py-0.5 font-heading text-[10px] uppercase tracking-wider text-muted-foreground">
                  {x.level}
                </span>
                <span className="font-body text-xs text-muted-foreground">{x.duration}</span>
              </div>
              <p className="mt-3 max-w-3xl font-body text-sm leading-relaxed text-muted-foreground">{x.summary}</p>

              <div className="mt-6 grid gap-6 md:grid-cols-3">
                <div>
                  <h3 className="font-heading text-xs uppercase tracking-wider text-muted-foreground">Departments involved</h3>
                  <ul className="mt-2 space-y-1">
                    {x.departments.map((slug) => {
                      const d = getDepartment(slug);
                      return (
                        <li key={slug}>
                          <Link to={`/departments/${slug}`} className="font-body text-sm text-primary underline-offset-2 hover:underline">
                            {d?.name ?? slug}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <div>
                  <h3 className="font-heading text-xs uppercase tracking-wider text-muted-foreground">You will be able to</h3>
                  <ul className="mt-2 space-y-1 font-body text-sm text-muted-foreground">
                    {x.outcomes.map((o) => (
                      <li key={o} className="flex gap-2"><span aria-hidden className="text-primary">→</span>{o}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-heading text-xs uppercase tracking-wider text-muted-foreground">Core courses</h3>
                  <ul className="mt-2 space-y-1 font-body text-sm text-muted-foreground">
                    {x.courses.map((code) => (
                      <li key={code}>
                        <span className="font-mono text-[11px] text-primary">{code}</span>{" "}
                        {getUniCourse(code)?.title ?? ""}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  </PageLayout>
);

export default InterdisciplinaryPage;
