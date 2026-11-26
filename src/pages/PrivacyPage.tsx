import PageLayout, { PageHeader } from "@/components/PageLayout";
import Seo from "@/components/Seo";
import { CONTACT_EMAIL } from "@/data/schools";

const PrivacyPage = () => (
  <PageLayout>
    <Seo title="Privacy | Scholars University" description="How Scholars University uses account, application, learning and enquiry information, and how to contact us about your data." path="/privacy" breadcrumbs={[{ label: "Privacy" }]} />
    <PageHeader eyebrow="University information" title="Privacy" crumbs={[{ label: "Privacy" }]} intro="Information you share with Scholars University and how it supports your experience." />
    <div className="container max-w-3xl space-y-8 px-5 py-10 text-sm leading-relaxed sm:px-6">
      <section><h2 className="mb-2 font-heading text-xl font-semibold">Information collected</h2><p className="text-muted-foreground">We store information you provide when creating an account, applying to a program, sending an enquiry or submitting academic work. Learning records include enrolments, lesson progress, quiz attempts, submissions, grades, feedback and issued credentials.</p></section>
      <section><h2 className="mb-2 font-heading text-xl font-semibold">How information is used</h2><p className="text-muted-foreground">Information supports account access, admissions review, teaching, assessment, credential verification and responses to enquiries. Authorized staff can review the records needed for these functions. Authentication uses browser storage to keep you signed in.</p></section>
      <section><h2 className="mb-2 font-heading text-xl font-semibold">External services and links</h2><p className="text-muted-foreground">Hosting and account services process data to operate the platform. External scholar profiles, source materials and WhatsApp links have their own privacy practices. Do not include passwords, financial details or other sensitive information in general enquiries.</p></section>
      <section><h2 className="mb-2 font-heading text-xl font-semibold">Questions and requests</h2><p className="text-muted-foreground">Contact <a className="break-all text-primary underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> to ask about your information or request correction or deletion. Academic or operational records may need review before changes can be made.</p></section>
    </div>
  </PageLayout>
);
export default PrivacyPage;