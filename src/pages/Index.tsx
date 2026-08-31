import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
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

const Index = () => {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <Seo
        title="AI Scholar — Software Studio & Technology School"
        description="AI Scholar builds custom software, AI systems and internal business tools, and trains teams through a practical technology academy."
        path="/"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "AI Scholar",
          url: "https://aischolarhub.online",
          email: "kscholar796@gmail.com",
          telephone: "+13327773936",
          description:
            "AI Scholar builds custom software, AI systems and internal business tools, and trains teams through a practical technology academy.",
        }}
      />
      <Navbar />
      <main>
        <HeroSection />
        <ServicesSection />
        <AISystemsSection />
        <StudioSection />
        <CurriculumSection />
        <ProcessSection />
        <WhyEnrollSection />
        <FinalCTASection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
