import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import { Link } from "react-router-dom";
import { POSITIONING, FOUNDER } from "@/data/schools";

const values = [
  { title: "Practical First", body: "Every program is built around work students can actually produce, not theory alone." },
  { title: "Global Access", body: "Programs are delivered online so learners can join from anywhere with an internet connection." },
  { title: "Engineering Standards", body: "We teach the habits real teams use: version control, testing, review and documentation." },
  { title: "Honest Claims", body: "We award certificates of completion and describe exactly what they represent — nothing more." },
];

const AboutPage = () => (
  <PageLayout>
    <Seo
      title="About Scholars University — Technology Institution & Software Studio"
      description="Scholars University is a global technology education institution and software studio. Learn our mission, vision, values and how our academy and studio work together."
      path="/about"
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "EducationalOrganization",
        name: "Scholars University",
        url: "https://aischolarhub.online",
        description: POSITIONING,
        founder: { "@type": "Person", name: FOUNDER },
        email: "kscholar796@gmail.com",
        telephone: "+13327773936",
      }}
    />
    <PageHero eyebrow="About" title="A global technology institution built around real practice" intro={POSITIONING} />

    <section className="py-14 sm:py-20">
      <div className="container mx-auto grid gap-8 px-5 sm:px-6 lg:grid-cols-2">
        <div className="gradient-card rounded-2xl border border-border/50 p-7">
          <h2 className="font-display text-2xl font-bold text-foreground">Our Mission</h2>
          <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">
            To make advanced technology skills learnable, practical and accessible worldwide — so
            that students, professionals and organisations can build modern software and AI systems
            with confidence.
          </p>
        </div>
        <div className="gradient-card rounded-2xl border border-border/50 p-7">
          <h2 className="font-display text-2xl font-bold text-foreground">Our Vision</h2>
          <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">
            A world where capable engineers, analysts and builders can emerge from anywhere, trained
            on the same standards used by professional software teams.
          </p>
        </div>
      </div>
    </section>

    <section className="border-y border-border/40 py-14 sm:py-20">
      <div className="container mx-auto px-5 sm:px-6">
        <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">Academy and Studio</h2>
        <p className="mt-4 max-w-3xl font-body text-sm leading-relaxed text-muted-foreground sm:text-base">
          Scholars University operates two connected sides. The academy trains learners through structured
          programs, lessons, assessments and mentorship. The software studio designs and delivers
          custom applications, AI systems and internal tools for businesses. The studio keeps our
          teaching grounded in current engineering practice, and the academy supplies the disciplined
          workflow our studio projects run on.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/schools" className="btn-primary">Explore Programs</Link>
          <Link to="/studio" className="btn-ghost">Visit the Studio</Link>
        </div>
      </div>
    </section>

    <section className="py-14 sm:py-20">
      <div className="container mx-auto px-5 sm:px-6">
        <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">Our Values</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {values.map((v) => (
            <div key={v.title} className="rounded-2xl border border-border/50 bg-card/40 p-6">
              <h3 className="font-heading text-lg font-semibold text-foreground">{v.title}</h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">{v.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="border-t border-border/40 py-14 sm:py-20">
      <div className="container mx-auto px-5 sm:px-6">
        <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">Leadership</h2>
        <div className="mt-6 max-w-2xl rounded-2xl border border-border/50 bg-card/40 p-6">
          <p className="font-heading text-lg font-semibold text-foreground">{FOUNDER}</p>
          <p className="font-heading text-sm text-primary">Founder</p>
          <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">
            Scholars University was founded by {FOUNDER}, who leads the direction of both the academy
            curriculum and the software studio's engineering work.
          </p>
        </div>
      </div>
    </section>
  </PageLayout>
);

export default AboutPage;
