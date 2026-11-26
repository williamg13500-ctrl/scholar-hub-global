import Seo from "@/components/Seo";
import PageLayout, { PageHero } from "@/components/PageLayout";
import LearningLayers from "@/components/LearningLayers";
import { Link } from "react-router-dom";
import InteractiveLesson from "@/components/lesson/InteractiveLesson";
import { howAWebsiteWorks } from "@/data/lessons/howAWebsiteWorks";

const pillars = [
  { title: "Project-Based Learning", body: "Every program is built around work you produce: exercises, applied tasks and a final project that demonstrates the skill." },
  { title: "Structured Lessons", body: "Courses are organised into modules and lessons with objectives, worked examples, practice activities and assessments." },
  { title: "Mentorship & Review", body: "Learners get guidance on project work and feedback on the decisions behind their code, not just the output." },
  { title: "AI Tutor Support", body: "An in-lesson AI tutor answers questions in the context of what you are currently studying, at any hour." },
  { title: "Portfolio Building", body: "Project work is designed to be shown — a portfolio of applications, analyses and prototypes you can point employers or clients to." },
  { title: "Career Readiness", body: "We teach the working habits teams expect: version control, testing, documentation, code review and clear technical communication." },
];

const ExperiencePage = () => (
  <PageLayout>
    <Seo
      title="Learning Experience — Scholars University"
      description="How learning works at Scholars University: project-based programs, structured lessons, mentorship, an in-lesson AI tutor, portfolio building and career readiness."
      path="/experience"
      breadcrumbs={[{ label: "Learning Experience" }]}
    />
    <PageHero
      eyebrow="Learning Experience"
      title="You learn by building, then you can prove it"
      intro="Scholars University programs are designed around practice. Lessons introduce the concept, activities apply it, assessments verify it, and projects turn it into something you can show."
    >
      <Link to="/schools" className="btn-primary">Explore Programs</Link>
      <Link to="/labs" className="btn-ghost">See Project Areas</Link>
    </PageHero>

    <section className="py-14 sm:py-20">
      <div className="container mx-auto px-5 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p) => (
            <article key={p.title} className="rounded-2xl border border-border/50 bg-card/40 p-6 transition-colors hover:border-primary/40">
              <h2 className="font-heading text-lg font-semibold text-foreground">{p.title}</h2>
              <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>

    <div className="border-t border-border/40">
      <LearningLayers />
    </div>

    <section id="sample-lesson" className="border-t border-border/40 py-14 sm:py-20">
      <div className="container mx-auto max-w-4xl px-5 sm:px-6">
        <InteractiveLesson lesson={howAWebsiteWorks} />
      </div>
    </section>


    <section className="border-t border-border/40 py-14 sm:py-20">
      <div className="container mx-auto px-5 sm:px-6">
        <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">A global online community</h2>
        <p className="mt-4 max-w-3xl font-body text-sm leading-relaxed text-muted-foreground sm:text-base">
          Programs are delivered fully online, so learners join from wherever they are. Study is
          self-paced within a structured path, with mentor checkpoints so progress stays honest and
          measurable. Completion is tracked lesson by lesson in your student dashboard, and finishing
          a program's criteria issues a verifiable certificate of completion.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/admissions" className="btn-primary">Apply / Enquire</Link>
          <Link to="/courses" className="btn-ghost">Browse Courses</Link>
        </div>
      </div>
    </section>
  </PageLayout>
);

export default ExperiencePage;
