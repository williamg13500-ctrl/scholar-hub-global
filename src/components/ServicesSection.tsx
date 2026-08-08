import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { AppWindow, Smartphone, Cpu, Cloud, Database, LineChart, ArrowRight } from "lucide-react";

const services = [
  {
    icon: AppWindow,
    title: "Web Platforms & SaaS",
    desc: "Customer portals, dashboards and internal tools built to production standards.",
  },
  {
    icon: Smartphone,
    title: "Mobile Applications",
    desc: "Cross-platform apps with clean UX, offline support and app-store delivery.",
  },
  {
    icon: Cpu,
    title: "AI & Automation",
    desc: "Assistants, document pipelines and workflow automation wired into your systems.",
  },
  {
    icon: Database,
    title: "Data & Integrations",
    desc: "APIs, migrations and integrations with the ERPs, CRMs and payment rails you use.",
  },
  {
    icon: Cloud,
    title: "Cloud & DevOps",
    desc: "Secure infrastructure, CI/CD and monitoring so releases stay boring and safe.",
  },
  {
    icon: LineChart,
    title: "Product Strategy",
    desc: "Discovery, scoping and technical architecture before a single line is written.",
  },
];

const steps = [
  { n: "01", t: "Discovery", d: "We map the problem, users and constraints." },
  { n: "02", t: "Blueprint", d: "Architecture, scope and a fixed delivery plan." },
  { n: "03", t: "Build", d: "Weekly releases you can test, not status reports." },
  { n: "04", t: "Launch & Support", d: "Deployment, handover, monitoring and iteration." },
];

const ServicesSection = () => {
  return (
    <section id="solutions" className="relative py-24">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 max-w-3xl"
        >
          <p className="mb-3 font-heading text-sm font-semibold uppercase tracking-[0.3em] text-primary">
            What We Do
          </p>
          <h2 className="mb-5 font-display text-3xl font-bold text-foreground md:text-5xl">
            We build software for businesses — and train the people who run it.
          </h2>
          <p className="font-body text-lg text-muted-foreground leading-relaxed">
            AI Scholar is two things under one roof: a software engineering studio that ships
            custom apps, AI systems and internal tools for companies, and a technology school
            that trains students and staff on the same stack we build with every day.
          </p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              className="group gradient-card rounded-xl border border-border/50 p-7 transition-all hover:border-primary/30 hover:box-glow"
            >
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                <s.icon size={22} />
              </div>
              <h3 className="mb-2 font-heading text-lg font-semibold text-foreground">{s.title}</h3>
              <p className="font-body text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="rounded-xl border border-border/50 p-6"
            >
              <div className="mb-3 font-display text-2xl font-black text-primary/60">{s.n}</div>
              <h4 className="mb-1 font-heading text-base font-semibold text-foreground">{s.t}</h4>
              <p className="text-sm text-muted-foreground">{s.d}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap gap-4">
          <Link
            to="/auth?type=client"
            className="group flex items-center gap-2 rounded-lg bg-primary px-7 py-3.5 font-heading text-base font-semibold text-primary-foreground transition-all hover:shadow-xl hover:shadow-primary/30"
          >
            Start a project with us
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/auth?type=student"
            className="rounded-lg border border-primary/30 px-7 py-3.5 font-heading text-base font-semibold text-primary transition-all hover:bg-primary/10"
          >
            Enroll as a student
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;