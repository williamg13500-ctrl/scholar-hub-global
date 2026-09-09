import { Link } from "react-router-dom";
import { Brain, Code, Bot, Palette, TrendingUp, Lightbulb, ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";

const programs = [
  { icon: Code, title: "Software Development", d: "Frontend, backend, APIs and shipping real products." },
  { icon: Brain, title: "AI & Machine Learning", d: "Applied AI, LLM systems and data fundamentals." },
  { icon: Bot, title: "Automation & Robotics", d: "Workflow automation and intelligent tooling." },
  { icon: Palette, title: "Web Design & UI/UX", d: "Interface craft, design systems and usability." },
  { icon: TrendingUp, title: "Business Technology", d: "Digital operations, analytics and growth tooling." },
  { icon: Lightbulb, title: "Entrepreneurship", d: "Product thinking, pricing and financial literacy." },
];

const CurriculumSection = () => (
  <section id="academy" className="relative py-20 sm:py-24">
    <div className="container mx-auto">
      <Reveal className="mb-12 max-w-3xl">
        <p className="eyebrow">Scholars University Academy</p>
        <h2 className="section-title">LEARN THE TECHNOLOGY WE BUILD WITH</h2>
        <p className="mt-4 font-body text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base">
          Our academy trains students and company teams in practical software development,
          AI, automation and modern technology — taught by the engineers shipping client
          work every week. Learn online from anywhere, at your pace.
        </p>
      </Reveal>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {programs.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.05}>
            <div className="surface-card group h-full">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                <p.icon size={19} />
              </div>
              <h3 className="mb-1.5 font-heading text-base font-semibold text-foreground">{p.title}</h3>
              <p className="font-body text-sm leading-relaxed text-muted-foreground">{p.d}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.1} className="mt-12">
        <Link to="/portal/courses" className="btn-ghost group">
          Browse courses
          <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </Reveal>
    </div>
  </section>
);

export default CurriculumSection;
