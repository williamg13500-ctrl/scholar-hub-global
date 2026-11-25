import Navbar from "@/components/Navbar";
import WolfWelcome from "@/components/WolfWelcome";
import { SchoolsDiscovery, ProgramsStrip, ResearchCommunity } from "@/components/home/HomeSections";
import { WhatWeOffer, MissionAndFAQ } from "@/components/home/UniversityEssentials";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import Seo from "@/components/Seo";
import { POSITIONING, FOUNDER, CONTACT_EMAIL, CONTACT_PHONE_RAW } from "@/data/schools";

const Index = () => (
  <div className="min-h-screen overflow-x-hidden bg-background">
    <Seo
      title="Scholars University | Online Technology, Science & Business Learning"
      description="Explore online learning pathways, courses and practical projects in artificial intelligence, software engineering, data science, cybersecurity, engineering, science and business at Scholars University."
      path="/"
      jsonLd={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "EducationalOrganization",
            "@id": "https://aischolarhub.online/#organization",
            name: "Scholars University",
            url: "https://aischolarhub.online/",
            email: CONTACT_EMAIL,
            telephone: CONTACT_PHONE_RAW,
            founder: { "@type": "Person", name: FOUNDER },
            description: POSITIONING,
            knowsAbout: [
              "Artificial intelligence",
              "Software engineering",
              "Computer science",
              "Data science",
              "Cybersecurity",
              "Web development",
              "Robotics and engineering technology",
              "Science",
              "Digital business",
            ],
          },
          {
            "@type": "WebSite",
            "@id": "https://aischolarhub.online/#website",
            name: "Scholars University",
            url: "https://aischolarhub.online/",
            inLanguage: "en",
            publisher: { "@id": "https://aischolarhub.online/#organization" },
          },
        ],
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
