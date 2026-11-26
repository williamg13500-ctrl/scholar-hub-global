import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import { Link } from "react-router-dom";
import { Bot, Boxes, Globe, Smartphone, Workflow, BarChart3, Cpu, ShieldCheck } from "lucide-react";

const areas = [
  { icon: Bot, title: "AI Agents & Assistants", body: "Retrieval-augmented assistants, support agents and tool-using workflows with evaluation and guardrails." },
  { icon: Boxes, title: "SaaS Products", body: "Multi-tenant web applications with authentication, billing-ready structure and admin tooling." },
  { icon: Globe, title: "Websites & Web Apps", body: "Fast, accessible, responsive interfaces built with modern component architecture." },
  { icon: Smartphone, title: "Mobile Applications", body: "Cross-platform apps with offline behaviour, notifications and backend integration." },
  { icon: Workflow, title: "Automation Systems", body: "Workflow automation that removes repetitive operational work across business functions." },
  { icon: BarChart3, title: "Data Dashboards", body: "Pipelines and reporting interfaces that turn raw operational data into decisions." },
  { icon: Cpu, title: "Robotics Prototypes", body: "Sensor-driven prototypes combining embedded control with perception models." },
  { icon: ShieldCheck, title: "Secure Systems Practice", body: "Threat modelling, access control and secure coding applied to real project code." },
];

const LabsPage = () => (
  <PageLayout>
    <Seo
      title="Projects & Labs — Scholars University"
      description="Example project areas Scholars University learners and studio teams work in: AI agents, SaaS products, websites, mobile apps, automation, dashboards and robotics prototypes."
      path="/labs"
      breadcrumbs={[{ label: "Projects & Labs" }]}
    />
    <PageHero
      art="hardware"
      eyebrow="Projects & Labs"
      title="Example project areas our learners and teams build in"
      intro="The areas below describe the kinds of projects our programs and studio work centre on. They are example project areas, not a portfolio of named client work."
    >
      <Link to="/schools" className="btn-primary">Explore Programs</Link>
      <Link to="/studio" className="btn-ghost">Studio Services</Link>
    </PageHero>

    <section className="py-14 sm:py-20">
      <div className="container mx-auto px-5 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {areas.map((a) => (
            <article key={a.title} className="rounded-2xl border border-border/50 bg-card/40 p-6 transition-colors hover:border-primary/40">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <a.icon size={20} />
              </div>
              <h2 className="mt-4 font-heading text-base font-semibold text-foreground">{a.title}</h2>
              <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">{a.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  </PageLayout>
);

export default LabsPage;
