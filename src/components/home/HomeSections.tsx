import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Hammer, BadgeCheck, FlaskConical, Lightbulb } from "lucide-react";
import Reveal from "@/components/Reveal";
import { allSchools, allPrograms, catalogStats } from "@/data/catalog";
import researchImg from "@/assets/university-research.jpg";
import buildImg from "@/assets/university-build.jpg";
import communityImg from "@/assets/university-community.jpg";

const ART = [researchImg, buildImg, communityImg];

/** Counts are derived from the published catalog, never typed in by hand. */
export const CatalogFacts = () => (
  <section aria-label="Catalog at a glance" className="border-b border-border/50 bg-card/40">
    <dl className="container mx-auto grid grid-cols-2 gap-px px-5 sm:grid-cols-4 sm:px-6">
      {[
        ["Schools", catalogStats.schools],
        ["Departments", catalogStats.departments],
        ["Programs", catalogStats.programs],
        ["Catalog courses", catalogStats.courses],
      ].map(([label, n]) => (
        <div key={label} className="py-6">
          <dt className="font-heading text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{label}</dt>
          <dd className="mt-1 font-display text-3xl font-bold text-foreground">{n}</dd>
        </div>
      ))}
    </dl>
  </section>
);

export const SchoolsDiscovery = () => (
  <section className="py-12 sm:py-16" aria-labelledby="schools-h">
    <div className="container mx-auto px-5 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Schools</p>
          <h2 id="schools-h" className="section-title">Find your school</h2>
        </div>
        <Link to="/schools" className="btn-ghost">All schools <ArrowRight size={16} /></Link>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {allSchools.slice(0, 3).map((s, i) => (
          <Reveal key={s.slug} delay={i * 0.04}>
            <Link
              to={`/schools/${s.slug}`}
              className="group relative block aspect-[4/3] overflow-hidden rounded-lg border border-border/60"
            >
              <img
                src={ART[i % ART.length]}
                alt={`${s.name} illustrative artwork`}
                loading="lazy"
                decoding="async"
                width={1536}
                height={1024}
                className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <h3 className="font-heading text-lg font-semibold text-foreground">{s.name}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{s.tagline}</p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Imagery is illustrative art direction.</p>
    </div>
  </section>
);

export const ProgramsStrip = () => {
  const featured = allPrograms.filter((p) => p.kind === "written").slice(0, 4);
  const list = featured.length ? featured : allPrograms.slice(0, 4);
  return (
    <section className="border-y border-border/50 bg-card/30 py-12 sm:py-16" aria-labelledby="programs-h">
      <div className="container mx-auto px-5 sm:px-6">
        <p className="eyebrow">Programs</p>
        <h2 id="programs-h" className="section-title">Structured pathways</h2>
        <div className="mt-8 divide-y divide-border/60 rounded-lg border border-border/60 bg-background">
          {list.map((p) => (
            <Link key={p.slug} to={`/programs/${p.slug}`} className="group flex flex-col gap-2 p-5 hover:bg-card sm:flex-row sm:items-center sm:gap-6">
              <span className="w-28 shrink-0 font-heading text-xs uppercase tracking-[0.16em] text-primary">{p.level}</span>
              <span className="flex-1">
                <span className="block font-heading font-semibold text-foreground">{p.name}</span>
                <span className="mt-0.5 line-clamp-1 block text-sm text-muted-foreground">{p.summary}</span>
              </span>
              <span className="text-xs text-muted-foreground">{p.duration} · {p.courses.length} courses</span>
              <ArrowRight size={16} className="hidden text-primary transition-transform group-hover:translate-x-1 sm:block" />
            </Link>
          ))}
        </div>
        <Link to="/programs" className="btn-ghost mt-6">Browse all programs <ArrowRight size={16} /></Link>
      </div>
    </section>
  );
};

const JOURNEY = [
  { k: "LEARN", icon: BookOpen, t: "Written lessons from fundamentals to rigorous detail, with worked examples and knowledge checks.", to: "/courses" },
  { k: "BUILD", icon: Hammer, t: "Graded assignments with requirements, deliverables and feedback on stored submissions.", to: "/experience" },
  { k: "PROVE", icon: BadgeCheck, t: "Server-graded quizzes and certificates of completion with public verification numbers.", to: "/about" },
  { k: "RESEARCH", icon: FlaskConical, t: "Applied research and lab work that connects coursework to open problems.", to: "/labs" },
  { k: "INNOVATE", icon: Lightbulb, t: "Real software built through the Scholars University studio.", to: "/studio" },
];

export const Journey = () => {
  const [active, setActive] = useState(0);
  const step = JOURNEY[active];
  return (
    <section className="py-12 sm:py-16" aria-labelledby="journey-h">
      <div className="container mx-auto px-5 sm:px-6">
        <p className="eyebrow">How you learn</p>
        <h2 id="journey-h" className="section-title">LEARN → BUILD → PROVE → RESEARCH → INNOVATE</h2>
        <div role="tablist" aria-label="Learning journey" className="mt-8 flex gap-2 overflow-x-auto pb-1">
          {JOURNEY.map((j, i) => (
            <button
              key={j.k}
              role="tab"
              aria-selected={i === active}
              aria-controls="journey-panel"
              onClick={() => setActive(i)}
              className={`shrink-0 rounded-md border px-4 py-2 font-heading text-xs font-semibold tracking-[0.16em] transition-colors ${
                i === active ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {String(i + 1).padStart(2, "0")} {j.k}
            </button>
          ))}
        </div>
        <div id="journey-panel" role="tabpanel" className="mt-4 flex flex-col gap-4 rounded-lg border border-border/60 bg-card p-6 sm:flex-row sm:items-center">
          <step.icon className="text-primary" size={28} aria-hidden />
          <p className="flex-1 text-foreground">{step.t}</p>
          <Link to={step.to} className="inline-flex items-center gap-1.5 font-heading text-sm text-primary">
            Explore <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export const ResearchCommunity = () => (
  <section className="border-y border-border/50 bg-card/30 py-12 sm:py-16" aria-labelledby="rc-h">
    <div className="container mx-auto px-5 sm:px-6">
      <p className="eyebrow">Beyond the classroom</p>
      <h2 id="rc-h" className="section-title">Explore project areas</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          { img: researchImg, t: "Research & labs", d: "Applied research areas across schools.", to: "/labs" },
          { img: buildImg, t: "Software studio", d: "Custom software, automation and business tools.", to: "/studio" },
          { img: communityImg, t: "Student experience", d: "How teaching, feedback and projects work.", to: "/experience" },
        ].map((c) => (
          <Link key={c.t} to={c.to} className="group overflow-hidden rounded-lg border border-border/60 bg-background">
            <img src={c.img} alt={`${c.t} illustrative artwork`} width={1536} height={1024} loading="lazy" decoding="async" className="aspect-video w-full object-cover opacity-80 transition-opacity group-hover:opacity-100" />
            <div className="p-5">
              <h3 className="font-heading font-semibold text-foreground">{c.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{c.d}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

const STEPS = [
  "Create your account",
  "Choose a program",
  "Submit your application",
  "Admissions review",
  "Acceptance and enrolment",
];

export const AdmissionsSteps = () => (
  <section className="py-12 sm:py-16" aria-labelledby="adm-h">
    <div className="container mx-auto px-5 sm:px-6">
      <p className="eyebrow">Admissions</p>
      <h2 id="adm-h" className="section-title">How to join</h2>
      <ol className="mt-8 grid gap-3 sm:grid-cols-5">
        {STEPS.map((s, i) => (
          <li key={s} className="rounded-lg border border-border/60 bg-card p-4">
            <span className="font-heading text-xs text-primary">Step {i + 1}</span>
            <p className="mt-1 font-heading text-sm font-semibold text-foreground">{s}</p>
          </li>
        ))}
      </ol>
      <p className="mt-4 max-w-2xl text-sm text-muted-foreground">
        Accepted students are enrolled in their program's courses automatically. Scholars University awards
        certificates of completion; it does not award accredited degrees.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/portal/application" className="btn-primary">Apply now <ArrowRight size={16} /></Link>
        <Link to="/auth" className="btn-ghost">Student login</Link>
      </div>
    </div>
  </section>
);
