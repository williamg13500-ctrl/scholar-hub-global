import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { allSchools } from "@/data/catalog";
import { courseCountBySchool, programCountBySchool } from "@/data/university";

const SchoolsPreview = () => (
  <section id="schools" className="border-y border-border/40 py-14 sm:py-20">
    <div className="container mx-auto px-5 sm:px-6">
      <p className="mb-3 font-heading text-xs font-semibold uppercase tracking-[0.28em] text-primary">
        Schools
      </p>
      <h2 className="max-w-2xl font-display text-2xl font-bold text-foreground sm:text-3xl">
        Every discipline the university teaches, one card each
      </h2>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {allSchools.map((s) => (
          <Link
            key={s.slug}
            to={`/schools/${s.slug}`}
            className="group rounded-2xl border border-border/50 bg-card/40 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40"
          >
            <h3 className="font-heading text-base font-semibold text-foreground">{s.name}</h3>
            <p className="mt-1.5 font-body text-sm leading-relaxed text-muted-foreground">{s.tagline}</p>
            <span className="mt-3 inline-flex items-center gap-1.5 font-heading text-xs text-primary">
              {programCountBySchool(s.slug)} programs • {courseCountBySchool(s.slug)} courses
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/programs" className="btn-primary">Browse programs</Link>
        <Link to="/courses" className="btn-ghost">Course catalog</Link>
      </div>
    </div>
  </section>
);

export default SchoolsPreview;
