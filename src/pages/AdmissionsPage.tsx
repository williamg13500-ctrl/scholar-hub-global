import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import { Link } from "react-router-dom";
import { CONTACT_EMAIL, CONTACT_PHONE, WHATSAPP_URL } from "@/data/schools";

const steps = [
  { title: "1. Create your account", body: "Register for a Scholars University account — your application and studies live in the same portal." },
  { title: "2. Choose a program", body: "Pick the program and level that matches your goals from the published curriculum." },
  { title: "3. Submit your application", body: "Tell us your background, goals and weekly time commitment. You can track the status in your portal." },
  { title: "4. Admissions review", body: "Admissions reviews your application and may ask for more information before a decision." },
  { title: "5. Acceptance and enrolment", body: "On acceptance your program courses are added to your portal automatically." },
  { title: "6. Learn, build and certify", body: "Work through lessons, assessments and project work, then receive your certificate of completion." },
];


const faqs = [
  { q: "What levels do you offer?", a: "Programs run at Foundation, Intermediate, Advanced and Professional levels. Foundation programs assume no prior experience." },
  { q: "Is everything online?", a: "Yes. Programs are delivered online with self-paced lessons, structured assessments and mentor support." },
  { q: "Are there prerequisites?", a: "Foundation programs have none beyond basic computer literacy. Intermediate and advanced programs assume comfort with programming fundamentals." },
  { q: "What certificate do I receive?", a: "Scholars University issues a certificate of completion for each program you finish. We are not a degree-awarding or government-accredited university, and we do not issue academic degrees." },
  { q: "Do you offer custom training for teams?", a: "Yes. We build tailored training tracks for companies around their stack and workflow. Contact us with your requirements." },
  { q: "Do you also build software?", a: "Yes. Our software studio designs and delivers custom applications, AI systems and internal business tools." },
];

const AdmissionsPage = () => (
  <PageLayout>
    <Seo
      title="Admissions — Apply or Enquire | Scholars University"
      description="How to join Scholars University: who can apply, learning pathways, the enquiry and enrolment process, requirements, certificates of completion and frequently asked questions."
      path="/admissions"
      breadcrumbs={[{ label: "Admissions" }]}
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }}
    />
    <PageHero
      art="web"
      eyebrow="Admissions"
      title="Apply or enquire — start where you actually are"
      intro="Scholars University is open to beginners, working professionals, career changers and organisations training their teams. There is no entrance exam; we place you at the level that fits your experience."
    >
      <Link to="/portal/application" className="btn-primary">Start an application</Link>
      <a href={WHATSAPP_URL} target="_blank" rel="noreferrer noopener" className="btn-ghost">
        Enquire on WhatsApp
      </a>
    </PageHero>


    <section className="py-14 sm:py-20">
      <div className="container mx-auto px-5 sm:px-6">
        <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">How to apply</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((s) => (
            <div key={s.title} className="rounded-2xl border border-border/50 bg-card/40 p-6">
              <h3 className="font-heading text-base font-semibold text-primary">{s.title}</h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="border-y border-border/40 py-14 sm:py-20">
      <div className="container mx-auto grid gap-8 px-5 sm:px-6 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">Requirements</h2>
          <ul className="mt-5 space-y-3 font-body text-sm leading-relaxed text-muted-foreground">
            <li>• A computer and a reliable internet connection.</li>
            <li>• Working English for lesson materials and assessments.</li>
            <li>• Commitment to weekly study and project work.</li>
            <li>• For intermediate and advanced programs: prior programming experience or completion of a relevant foundation program.</li>
          </ul>
        </div>
        <div className="gradient-card rounded-2xl border border-border/50 p-7">
          <h2 className="font-display text-xl font-bold text-foreground">About our certificates</h2>
          <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">
            On finishing a program's completion criteria you receive a Scholars University certificate of
            completion, verifiable through your student account. These certificates record the
            training you completed. They are not academic degrees, and Scholars University does not claim
            government accreditation or university charter status.
          </p>
        </div>
      </div>
    </section>

    <section className="py-14 sm:py-20">
      <div className="container mx-auto px-5 sm:px-6">
        <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">Frequently asked questions</h2>
        <div className="mt-8 space-y-4">
          {faqs.map((f) => (
            <details key={f.q} className="rounded-2xl border border-border/50 bg-card/40 p-6">
              <summary className="cursor-pointer font-heading text-base font-semibold text-foreground">
                {f.q}
              </summary>
              <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-10 font-body text-sm text-muted-foreground">
          Prefer to talk first? Email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">{CONTACT_EMAIL}</a>{" "}
          or message us on WhatsApp at{" "}
          <a href={WHATSAPP_URL} target="_blank" rel="noreferrer noopener" className="text-primary hover:underline">
            {CONTACT_PHONE}
          </a>.
        </p>
      </div>
    </section>
  </PageLayout>
);

export default AdmissionsPage;
