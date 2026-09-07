import { Target, Sparkles, Layers, GraduationCap } from "lucide-react";
import Reveal from "@/components/Reveal";

const values = [
  { icon: Target, t: "Built Around Your Business", d: "We start with your operations, not a template. Every system fits how you actually work." },
  { icon: Sparkles, t: "AI-Driven", d: "Intelligence is designed in from day one — automation, insight and assistance where it pays off." },
  { icon: Layers, t: "Scalable Technology", d: "Clean architecture, tested code and infrastructure that grows without rewrites." },
  { icon: GraduationCap, t: "Practical Training", d: "We hand over the knowledge too, so your team owns the technology long-term." },
];

const WhyEnrollSection = () => (
  <section id="why" className="relative py-20 sm:py-24">
    <div className="container mx-auto">
      <Reveal className="mb-12 max-w-2xl">
        <p className="eyebrow">Why Scholars University</p>
        <h2 className="section-title">A PARTNER, NOT A VENDOR</h2>
      </Reveal>

      <div className="grid gap-5 sm:grid-cols-2">
        {values.map((v, i) => (
          <Reveal key={v.t} delay={i * 0.06}>
            <div className="surface-card flex h-full gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                <v.icon size={19} />
              </div>
              <div>
                <h3 className="mb-1.5 font-heading text-base font-semibold text-foreground">{v.t}</h3>
                <p className="font-body text-sm leading-relaxed text-muted-foreground">{v.d}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default WhyEnrollSection;
