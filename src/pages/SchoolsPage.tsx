import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import { Link } from "react-router-dom";
import { schools } from "@/data/schools";

const SchoolsPage = () => (
  <PageLayout>
    <Seo
      title="Schools & Programs — AI Scholar"
      description="Seven schools covering artificial intelligence, software engineering, web and product, mobile apps, robotics, data and cybersecurity, and digital business."
      path="/schools"
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: schools.map((s, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: s.name,
          description: s.description,
        })),
      }}
    />
    <PageHero
      eyebrow="Schools & Programs"
      title="Seven schools. One practical standard."
      intro="Each school runs structured programs with defined levels, durations, delivery formats and skills. Programs conclude with a certificate of completion."
    >
      <Link to="/admissions" className="btn-primary">Apply / Enquire</Link>
      <Link to="/courses" className="btn-ghost">Browse Courses</Link>
    </PageHero>

    <section className="py-14 sm:py-20">
      <div className="container mx-auto space-y-14 px-5 sm:px-6">
        {schools.map((school) => (
          <div key={school.slug} id={school.slug}>
            <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">{school.name}</h2>
            <p className="mt-1 font-heading text-sm text-primary">{school.tagline}</p>
            <p className="mt-3 max-w-3xl font-body text-sm leading-relaxed text-muted-foreground">
              {school.description}
            </p>

            <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {school.programs.map((p) => (
                <article
                  key={p.name}
                  className="flex flex-col rounded-2xl border border-border/50 bg-card/40 p-6 transition-colors hover:border-primary/40"
                >
                  <h3 className="font-heading text-lg font-semibold text-foreground">{p.name}</h3>
                  <dl className="mt-3 space-y-1 font-body text-xs text-muted-foreground">
                    <div><dt className="inline font-heading text-foreground">Level: </dt><dd className="inline">{p.level}</dd></div>
                    <div><dt className="inline font-heading text-foreground">Duration: </dt><dd className="inline">{p.duration}</dd></div>
                    <div><dt className="inline font-heading text-foreground">Delivery: </dt><dd className="inline">{p.delivery}</dd></div>
                  </dl>
                  <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {p.skills.map((s) => (
                      <li
                        key={s}
                        className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 font-heading text-[11px] text-primary"
                      >
                        {s}
                      </li>
                    ))}
                  </ul>
                  <Link to="/admissions" className="btn-ghost mt-6 justify-center !py-2 !text-sm">
                    Apply / Enquire
                  </Link>
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  </PageLayout>
);

export default SchoolsPage;
