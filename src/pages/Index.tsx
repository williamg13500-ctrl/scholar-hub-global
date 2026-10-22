import Navbar from "@/components/Navbar";
import WolfWelcome from "@/components/WolfWelcome";
import { CatalogFacts, SchoolsDiscovery, ProgramsStrip, Journey, ResearchCommunity, AdmissionsSteps } from "@/components/home/HomeSections";
import FinalCTASection from "@/components/FinalCTASection";
import Footer from "@/components/Footer";
import Seo from "@/components/Seo";
import { POSITIONING, FOUNDER } from "@/data/schools";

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
      <CatalogFacts />
      <SchoolsDiscovery />
      <ProgramsStrip />
      <Journey />
      <ResearchCommunity />
      <AdmissionsSteps />
      <FinalCTASection />
    </main>
    <Footer />
  </div>
);

export default Index;
