import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import { schools, programsBySchool, coursesBySchool } from "@/data/academy";

const SchoolsPage = () => (
  <PageLayout>
    <Seo
      title="Schools & Programs — Scholars University"
      description="Seven schools covering artificial intelligence, software engineering, web and product, mobile apps, robotics, data and cybersecurity, and digital business — with structured programs and courses."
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
      intro="Each school runs structured programs with defined levels, durations, delivery formats and courses. Programs conclude with a certificate of completion."
    >
      <Link to="/programs" className="btn-primary">Explore programs</Link>
      <Link to="/catalog" className="btn-ghost">Browse the course catalog</Link>
    </PageHero>

    <section className="py-14 sm:py-20">
      <div className="container mx-auto space-y-16 px-5 sm:px-6">
        {schools.map((school) => {
          const schoolPrograms = programsBySchool(school.slug);
          const courseCount = coursesBySchool(school.slug).length;
          return (
            <div key={school.slug} id={school.slug} className="scroll-mt-28">
              <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">{school.name}</h2>
              <p className="mt-1 font-heading text-sm text-primary">{school.tagline}</p>
              <p className="mt-3 max-w-3xl font-body text-sm leading-relaxed text-muted-foreground">
                {school.description}
              </p>
              <p className="mt-3 font-body text-xs uppercase tracking-[0.18em] text-muted-foreground">
                {schoolPrograms.length} programs • {courseCount} courses
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {school.focus.map((f) => (
                  <span key={f} className="rounded-full bg-primary/10 px-2.5 py-1 font-body text-xs text-primary">
                    {f}
                  </span>
                ))}
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {schoolPrograms.map((p) => (
                  <article
                    key={p.slug}
                    className="flex flex-col rounded-2xl border border-border/50 bg-card/40 p-6 transition-colors hover:border-primary/40"
                  >
                    <h3 className="font-heading text-lg font-semibold text-foreground">{p.name}</h3>
                    <p className="mt-2 flex-1 font-body text-sm leading-relaxed text-muted-foreground">{p.summary}</p>
                    <dl className="mt-4 space-y-1 font-body text-xs text-muted-foreground">
                      <div><dt className="inline font-heading text-foreground">Level: </dt><dd className="inline">{p.level}</dd></div>
                      <div><dt className="inline font-heading text-foreground">Duration: </dt><dd className="inline">{p.duration}</dd></div>
                      <div><dt className="inline font-heading text-foreground">Delivery: </dt><dd className="inline">{p.delivery}</dd></div>
                    </dl>
                    <Link to={`/programs/${p.slug}`} className="btn-ghost mt-5 justify-center !py-2 !text-sm">
                      View pathway
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  </PageLayout>
);

export default SchoolsPage;
