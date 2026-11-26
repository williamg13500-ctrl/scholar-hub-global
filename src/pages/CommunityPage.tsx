import { Link } from "react-router-dom";
import { Bot, LayoutDashboard, Mail, MessageCircle } from "lucide-react";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import { CONTACT_EMAIL, CONTACT_PHONE, WHATSAPP_URL } from "@/data/schools";

export const COMMUNITY_EMPTY_MESSAGE =
  "There are no community events, clubs, forums or member directory to show yet.";

const CommunityPage = () => (
  <PageLayout>
    <Seo
      title="Community — Scholars University"
      description="How Scholars University learners and enquirers can reach the university and each other today. No events or member numbers are claimed."
      path="/community"
      breadcrumbs={[{ label: "Community" }]}
    />
    <PageHeader
      art="collaboration"
      eyebrow="Community"
      title="Community"
      intro="Scholars University is an online university. Below are the ways to connect that actually exist today."
      crumbs={[{ label: "Community" }]}
    />

    <section aria-labelledby="connect" className="py-8 sm:py-10">
      <div className="container mx-auto px-5 sm:px-6">
        <h2 id="connect" className="font-display text-xl font-bold text-foreground">Ways to connect now</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <li className="rounded-2xl border border-border/50 bg-card/40 p-5">
            <LayoutDashboard size={20} className="text-primary" aria-hidden="true" />
            <h3 className="mt-3 font-heading text-base font-semibold text-foreground">Student portal</h3>
            <p className="mt-1 font-body text-sm text-muted-foreground">Courses, lectures, assignments and your academic record.</p>
            <Link to="/dashboard" className="mt-3 inline-block rounded font-body text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Open the portal</Link>
          </li>
          <li className="rounded-2xl border border-border/50 bg-card/40 p-5">
            <Bot size={20} className="text-primary" aria-hidden="true" />
            <h3 className="mt-3 font-heading text-base font-semibold text-foreground">AI tutor</h3>
            <p className="mt-1 font-body text-sm text-muted-foreground">Study help for signed-in students, inside the portal.</p>
            <Link to="/chat" className="mt-3 inline-block rounded font-body text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Ask the tutor</Link>
          </li>
          <li className="rounded-2xl border border-border/50 bg-card/40 p-5">
            <MessageCircle size={20} className="text-primary" aria-hidden="true" />
            <h3 className="mt-3 font-heading text-base font-semibold text-foreground">WhatsApp</h3>
            <p className="mt-1 font-body text-sm text-muted-foreground">{CONTACT_PHONE}</p>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block rounded font-body text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Message us<span className="sr-only"> on WhatsApp (opens in a new tab)</span></a>
          </li>
          <li className="rounded-2xl border border-border/50 bg-card/40 p-5">
            <Mail size={20} className="text-primary" aria-hidden="true" />
            <h3 className="mt-3 font-heading text-base font-semibold text-foreground">Email and contact form</h3>
            <p className="mt-1 break-all font-body text-sm text-muted-foreground">{CONTACT_EMAIL}</p>
            <Link to="/contact" className="mt-3 inline-block rounded font-body text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Send an enquiry</Link>
          </li>
        </ul>
      </div>
    </section>

    <section aria-labelledby="events" className="border-t border-border py-8 sm:py-10">
      <div className="container mx-auto px-5 sm:px-6">
        <h2 id="events" className="font-display text-xl font-bold text-foreground">Events, clubs and members</h2>
        <div className="mt-4 rounded-2xl border border-dashed border-border/60 bg-card/20 p-6 sm:p-8">
          <p className="font-body text-sm text-foreground">{COMMUNITY_EMPTY_MESSAGE}</p>
          <p className="mt-2 font-body text-sm text-muted-foreground">
            They will be listed here once they are real: a dated event with a host and joining link, or a group with someone responsible for it.
          </p>
        </div>
        <p className="mt-6 font-body text-sm text-muted-foreground">
          To see how teaching, feedback and projects work day to day, read about the{" "}
          <Link to="/experience" className="rounded text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">learning experience</Link>.
        </p>
      </div>
    </section>
  </PageLayout>
);

export default CommunityPage;
