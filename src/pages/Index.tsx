import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import WolfWelcome from "@/components/WolfWelcome";
import HeroSection from "@/components/HeroSection";
import SchoolsPreview from "@/components/SchoolsPreview";
import ServicesSection from "@/components/ServicesSection";
import AISystemsSection from "@/components/AISystemsSection";
import StudioSection from "@/components/StudioSection";
import CurriculumSection from "@/components/CurriculumSection";
import ProcessSection from "@/components/ProcessSection";
import WhyEnrollSection from "@/components/WhyEnrollSection";
import FinalCTASection from "@/components/FinalCTASection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import Seo from "@/components/Seo";
import { POSITIONING, FOUNDER } from "@/data/schools";

const Index = () => {
  return (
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
        <SchoolsPreview />
        <ServicesSection />
        <AISystemsSection />
        <StudioSection />
        <CurriculumSection />
        <ProcessSection />
        <WhyEnrollSection />

        <section className="border-y border-border/40 py-16 sm:py-20">
          <div className="container mx-auto px-5 text-center sm:px-6">
            <h2 className="font-display text-2xl font-bold text-foreground sm:text-4xl">
              Ready to start your program?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl font-body text-sm leading-relaxed text-muted-foreground sm:text-base">
              Admissions are open year-round. Tell us your background and goals, and we will place
              you at the right level. Programs conclude with an Scholars University certificate of completion.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/admissions" className="btn-primary">Apply / Enquire</Link>
              <Link to="/schools" className="btn-ghost">Explore Programs</Link>
            </div>
          </div>
        </section>

        <FinalCTASection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
