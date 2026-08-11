import { Bot, Workflow, Search, ShieldCheck } from "lucide-react";
import Reveal from "@/components/Reveal";

const points = [
  { icon: Workflow, t: "Automated workflows", d: "Approvals, onboarding, reporting and repetitive back-office work handled end to end." },
  { icon: Search, t: "Information intelligence", d: "Contracts, tickets and documents parsed, summarised and searchable in seconds." },
  { icon: Bot, t: "Operational assistants", d: "Copilots trained on your data that answer staff and customer questions accurately." },
  { icon: ShieldCheck, t: "Governed & auditable", d: "Access control, logging and human review built in from the first release." },
];

const AISystemsSection = () => (
  <section id="ai-systems" className="relative overflow-hidden py-20 sm:py-24">
    <div className="aurora aurora-b" />
    <div className="container relative mx-auto">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16">
        <Reveal>
          <p className="eyebrow">AI Systems</p>
          <h2 className="section-title">INTELLIGENT SYSTEMS THAT MAKE BUSINESSES OPERATE SMARTER</h2>
          <p className="mt-4 font-body text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base">
            We build AI that does real work — automating workflows, analysing information
            and making decisions faster, inside the tools your team already uses.
          </p>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2">
          {points.map((p, i) => (
            <Reveal key={p.t} delay={i * 0.06}>
              <div className="surface-card h-full">
                <p.icon size={20} className="mb-4 text-primary" />
                <h3 className="mb-1.5 font-heading text-base font-semibold text-foreground">{p.t}</h3>
                <p className="font-body text-sm leading-relaxed text-muted-foreground">{p.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default AISystemsSection;
