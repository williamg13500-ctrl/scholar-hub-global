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

const Index = () => {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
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
