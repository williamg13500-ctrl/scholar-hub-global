import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ServicesSection from "@/components/ServicesSection";
import CurriculumSection from "@/components/CurriculumSection";
import WhyEnrollSection from "@/components/WhyEnrollSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <ServicesSection />
        <CurriculumSection />
        <WhyEnrollSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
