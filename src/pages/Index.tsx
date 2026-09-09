import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import WolfWelcome from "@/components/WolfWelcome";
import HeroSection from "@/components/HeroSection";
import StudioSection from "@/components/StudioSection";
import FinalCTASection from "@/components/FinalCTASection";
import Footer from "@/components/Footer";
import Seo from "@/components/Seo";
import { POSITIONING, FOUNDER } from "@/data/schools";
import { catalogStats } from "@/data/catalog";
import { MASTERY_STATEMENT } from "@/data/university";

const explore = [
  {
    label: "Schools",
    to: "/schools",
    blurb: `${catalogStats.schools} schools, from artificial intelligence to humanities and society.`,
  },
  {
    label: "Departments",
    to: "/departments",
    blurb: `${catalogStats.departments} departments holding the programs and courses you study.`,
  },
  {
    label: "Programs",
    to: "/programs",
    blurb: `${catalogStats.programs} structured pathways, foundation through professional level.`,
  },
  {
    label: "Courses",
    to: "/courses",
    blurb: `${catalogStats.courses} courses, searchable by school, level, credits and skill.`,
  },
  {
    label: "Research & labs",
    to: "/labs",
    blurb: "Applied research and build work, plus interdisciplinary pathways across schools.",
  },
  {
    label: "Student experience",
    to: "/experience",
    blurb: "How teaching works here: learn, build, prove, research, innovate.",
  },
];

const Index = () => (
  <div className="min-h-screen overflow-x-hidden bg-background">
    <Seo
      title="Scholars University — Global Technology Institution & Software Studio"
      description="Scholars University is a global technology education institution and software studio developing practical skills in AI, software engineering, web and app development, robotics, data and digital innovation."
      path="/"
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "EducationalOrganization",
        name: "Scholars University",
        url: "https://aischolarhub.online",
        email: "kscholar796@gmail.com",
        telephone: "+13327773936",
        founder: { "@type": "Person", name: FOUNDER },
        description: POSITIONING,
      }}
    />
    <Navbar />
    <main>
      <WolfWelcome />
      <HeroSection />

      <section className="border-y border-border/40 py-14 sm:py-16">
        <div className="container mx-auto px-5 sm:px-6">
          <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">
            Explore the university
          </p>
          <h2 className="mt-2 max-w-2xl font-display text-2xl font-bold text-foreground sm:text-3xl">
            LEARN → BUILD → PROVE → RESEARCH → INNOVATE
          </h2>
          <p className="mt-3 max-w-2xl font-body text-sm leading-relaxed text-muted-foreground">
            {MASTERY_STATEMENT}
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {explore.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group flex flex-col rounded-2xl border border-border/50 bg-card/40 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40"
              >
                <h3 className="font-heading text-base font-semibold text-foreground">{item.label}</h3>
                <p className="mt-1.5 flex-1 font-body text-sm leading-relaxed text-muted-foreground">
                  {item.blurb}
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 font-heading text-xs text-primary">
                  Open
                  <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/admissions" className="btn-primary">Apply / enquire</Link>
            <Link to="/search" className="btn-ghost">Search the university</Link>
          </div>
        </div>
      </section>

      <StudioSection />
      <FinalCTASection />
    </main>
    <Footer />
  </div>
);

export default Index;
