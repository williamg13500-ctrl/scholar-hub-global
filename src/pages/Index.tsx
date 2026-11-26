import Navbar from "@/components/Navbar";
import WolfWelcome from "@/components/WolfWelcome";
import { SchoolsDiscovery, ProgramsStrip, ResearchCommunity } from "@/components/home/HomeSections";
import { WhatWeOffer, MissionAndFAQ } from "@/components/home/UniversityEssentials";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import Seo from "@/components/Seo";
import { ORGANIZATION_ID, SITE_URL, WEBSITE_ID } from "@/lib/seoSchema";

const Index = () => (
  <div className="min-h-screen overflow-x-hidden bg-background">
    <Seo
      title="Scholars University | Global Online Technology Education & AI Programs"
      description="Founded by Engineer Adediwura Adewale, Scholars University is a global online technology education platform offering practical learning pathways, courses and projects in artificial intelligence, computer science, software engineering, data science, cybersecurity and robotics."
      path="/"
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: "Scholars University | Global Online Technology Education & AI Programs",
        description:
          "Founded by Engineer Adediwura Adewale, Scholars University is a global online technology education platform offering practical learning pathways, courses and projects in artificial intelligence, computer science, software engineering, data science, cybersecurity and robotics.",
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": ORGANIZATION_ID },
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
