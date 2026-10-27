import Navbar from "@/components/Navbar";
import WolfWelcome from "@/components/WolfWelcome";
import { SchoolsDiscovery, ProgramsStrip, ResearchCommunity } from "@/components/home/HomeSections";
import { WhatWeOffer, MissionAndFAQ } from "@/components/home/UniversityEssentials";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import Seo from "@/components/Seo";
import { POSITIONING, FOUNDER } from "@/data/schools";

const Index = () => (
  <div className="min-h-screen overflow-x-hidden bg-background">
    <Seo
      title="Scholars University — Learn Today. Lead Tomorrow."
      description="Explore technology, science and business programs at Scholars University. Apply to learn online or work with our software studio."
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
    <main id="main-content" tabIndex={-1} className="focus:outline-none">
      <WolfWelcome />
      <WhatWeOffer />
      <ProgramsStrip />
      <SchoolsDiscovery />
      <ResearchCommunity />
      <MissionAndFAQ />
      <ContactSection />
    </main>
    <Footer />
  </div>
);

export default Index;
