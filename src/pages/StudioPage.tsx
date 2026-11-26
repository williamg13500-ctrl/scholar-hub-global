import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import { Link } from "react-router-dom";
import { organizationRef } from "@/lib/seoSchema";
import ServicesSection from "@/components/ServicesSection";
import AISystemsSection from "@/components/AISystemsSection";
import ProcessSection from "@/components/ProcessSection";
import { WHATSAPP_URL } from "@/data/schools";

const StudioPage = () => (
  <PageLayout>
    <Seo
      title="Software Studio — Custom Software & AI Systems | Scholars University"
      description="The Scholars University software studio designs and delivers custom applications, AI systems, automation and internal business tools for companies and organisations."
      path="/studio"
      breadcrumbs={[{ label: "Software Studio" }]}
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "Service",
        serviceType: "Custom software and AI systems development",
        provider: organizationRef,
      }}
    />
    <PageHero
      art="code"
      eyebrow="Software Studio"
      title="We build the software that runs your business"
      intro="Our studio designs, builds and ships custom applications, AI systems, automation and internal tools — with the same engineering standards we teach in our schools."
    >
      <Link to="/contact" className="btn-primary">Start a Project</Link>
      <a href={WHATSAPP_URL} target="_blank" rel="noreferrer noopener" className="btn-ghost">
        Talk on WhatsApp
      </a>
    </PageHero>

    <ServicesSection />
    <AISystemsSection />
    <ProcessSection />

    <section className="border-t border-border/40 py-14 sm:py-20">
      <div className="container mx-auto px-5 text-center sm:px-6">
        <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
          Have a system in mind?
        </h2>
        <p className="mx-auto mt-4 max-w-2xl font-body text-sm leading-relaxed text-muted-foreground sm:text-base">
          Tell us the problem and the constraints. We will come back with scope, approach and a
          realistic delivery plan.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/contact" className="btn-primary">Contact the Studio</Link>
          <Link to="/labs" className="btn-ghost">See Project Areas</Link>
        </div>
      </div>
    </section>
  </PageLayout>
);

export default StudioPage;
