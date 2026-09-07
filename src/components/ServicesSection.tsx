import { Link } from "react-router-dom";
import { Code2, BrainCircuit, LayoutDashboard, GraduationCap, ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";

const services = [
  {
    icon: Code2,
    title: "Custom Software",
    desc: "Web platforms, SaaS products and mobile apps engineered to production standards.",
  },
  {
    icon: BrainCircuit,
    title: "AI Systems",
    desc: "Assistants, document pipelines and automation wired directly into your operations.",
  },
  {
    icon: LayoutDashboard,
    title: "Internal Business Tools",
    desc: "Dashboards, portals and back-office systems that replace spreadsheets and manual work.",
  },
  {
    icon: GraduationCap,
    title: "Technology Training",
    desc: "Practical programs that upskill your students, staff and engineering teams.",
  },
];

const ServicesSection = () => (
  <section id="services" className="relative py-20 sm:py-24">
    <div className="container mx-auto">
      <Reveal className="mb-12 max-w-3xl">
        <p className="eyebrow">What We Do</p>
        <h2 className="section-title">TECHNOLOGY BUILT FOR THE REAL WORLD</h2>
        <p className="mt-4 max-w-xl font-body text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base">
          Scholars University is a software studio and a technology school under one roof — we
          build the systems businesses run on, then train the people who use them.
        </p>
      </Reveal>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.06}>
            <div className="surface-card group h-full">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                <s.icon size={21} />
              </div>
              <h3 className="mb-2 font-heading text-lg font-semibold text-foreground">{s.title}</h3>
              <p className="font-body text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.1} className="mt-12">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link to="/auth?type=client" className="btn-primary group">
            Start a project with us
            <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
          </Link>
          <Link to="/auth?type=student" className="btn-ghost">
            Enroll as a student
          </Link>
        </div>
      </Reveal>
    </div>
  </section>
);

export default ServicesSection;
