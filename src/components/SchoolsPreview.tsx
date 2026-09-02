import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { schools } from "@/data/schools";

const SchoolsPreview = () => (
  <section id="schools" className="border-y border-border/40 py-16 sm:py-24">
    <div className="container mx-auto px-5 sm:px-6">
      <p className="mb-3 font-heading text-xs font-semibold uppercase tracking-[0.28em] text-primary">
        Schools &amp; Programs
      </p>
      <h2 className="max-w-2xl font-display text-2xl font-bold text-foreground sm:text-4xl">
        Seven schools covering the technologies businesses actually run on
      </h2>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {schools.map((s) => (
          <Link
            key={s.slug}
            to={`/schools#${s.slug}`}
            className="group rounded-2xl border border-border/50 bg-card/40 p-6 transition-all hover:-translate-y-0.5 hover:border-primary/40"
          >
            <h3 className="font-heading text-base font-semibold text-foreground">{s.name}</h3>
            <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">{s.tagline}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 font-heading text-xs text-primary">
              {s.programs.length} programs
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/schools" className="btn-primary">View All Programs</Link>
        <Link to="/admissions" className="btn-ghost">Apply / Enquire</Link>
      </div>
    </div>
  </section>
);

export default SchoolsPreview;
