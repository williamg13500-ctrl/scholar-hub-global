import Reveal from "@/components/Reveal";

const steps = [
  { n: "01", t: "Discover", d: "We map the problem, users, data and constraints." },
  { n: "02", t: "Design", d: "Architecture, scope and a fixed delivery plan." },
  { n: "03", t: "Build", d: "Weekly releases you can test, not status reports." },
  { n: "04", t: "Launch", d: "Deployment, handover, monitoring and iteration." },
];

const ProcessSection = () => (
  <section id="process" className="relative py-20 sm:py-24">
    <div className="container mx-auto">
      <Reveal className="mb-12 max-w-2xl">
        <p className="eyebrow">How We Work</p>
        <h2 className="section-title">A PROCESS BUILT FOR CERTAINTY</h2>
      </Reveal>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.06}>
            <div className="surface-card h-full">
              <div className="mb-3 font-display text-2xl font-bold text-primary/70">{s.n}</div>
              <h3 className="mb-1.5 font-heading text-base font-semibold text-foreground">{s.t}</h3>
              <p className="font-body text-sm leading-relaxed text-muted-foreground">{s.d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default ProcessSection;
