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
      title="Scholars University — AI Scholar Hub | Online Technology & AI Learning"
      description="Scholars University, online at AI Scholar Hub (aischolarhub.online), offers structured pathways, courses and practical projects in AI, software engineering, data science, cybersecurity, science and business."
      path="/"
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: "Scholars University — AI Scholar Hub | Online Technology & AI Learning",
        description:
          "Scholars University, online at AI Scholar Hub (aischolarhub.online), offers structured pathways, courses and practical projects in AI, software engineering, data science, cybersecurity, science and business.",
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
