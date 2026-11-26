import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import ContactSection from "@/components/ContactSection";
import { WHATSAPP_URL, CONTACT_EMAIL } from "@/data/schools";

const ContactPage = () => (
  <PageLayout>
    <Seo
      title="Contact Scholars University — Admissions & Studio Enquiries"
      description="Contact Scholars University for admissions, custom team training or software studio projects. Reach us by email or WhatsApp."
      path="/contact"
      breadcrumbs={[{ label: "Contact" }]}
    />
    <PageHero
      eyebrow="Contact"
      title="Talk to admissions or the studio"
      intro="Whether you want to join a program, train a team or commission software, send us the details and we will respond with next steps."
    >
      <a href={WHATSAPP_URL} target="_blank" rel="noreferrer noopener" className="btn-primary">
        Message on WhatsApp
      </a>
      <a href={`mailto:${CONTACT_EMAIL}`} className="btn-ghost">Email Us</a>
    </PageHero>
    <ContactSection />
  </PageLayout>
);

export default ContactPage;
