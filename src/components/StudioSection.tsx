import { AppWindow, Smartphone, Gauge, Plug, Database, Cloud } from "lucide-react";
import Reveal from "@/components/Reveal";

const items = [
  { icon: AppWindow, t: "Custom applications", d: "Customer portals and SaaS products built for scale." },
  { icon: Gauge, t: "Dashboards", d: "Live operational and executive reporting." },
  { icon: Smartphone, t: "Mobile apps", d: "Cross-platform delivery with offline support." },
  { icon: Plug, t: "APIs & integrations", d: "ERP, CRM and payment rails connected cleanly." },
  { icon: Database, t: "Automation systems", d: "Data pipelines that remove manual steps." },
  { icon: Cloud, t: "Cloud & DevOps", d: "Secure infrastructure, CI/CD and monitoring." },
];

const StudioSection = () => (
  <section id="studio" className="relative py-20 sm:py-24">
    <div className="container mx-auto">
      <Reveal className="mb-12 max-w-3xl">
        <p className="eyebrow">Software Studio</p>
        <h2 className="section-title">ENGINEERING THAT SHIPS</h2>
        <p className="mt-4 font-body text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base">
          From first architecture diagram to production release — applications,
          dashboards, automation systems, APIs and internal tools.
        </p>
      </Reveal>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((s, i) => (
          <Reveal key={s.t} delay={i * 0.05}>
            <div className="surface-card group h-full">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                <s.icon size={19} />
              </div>
              <h3 className="mb-1.5 font-heading text-base font-semibold text-foreground">{s.t}</h3>
              <p className="font-body text-sm leading-relaxed text-muted-foreground">{s.d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default StudioSection;
