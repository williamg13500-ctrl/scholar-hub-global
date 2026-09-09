/**
 * Reusable "many minds, one standard" learning pattern.
 *
 * Every Scholars University lesson is presented through the same seven layers.
 * Students choose where to enter and how far to push; the academic standard
 * (the Challenge layer) does not change.
 */

export interface LearningLayer {
  key: string;
  step: string;
  title: string;
  difficulty: "Entry" | "Core" | "Rigorous" | "Advanced";
  description: string;
}

export const learningLayers: LearningLayer[] = [
  {
    key: "simple",
    step: "01",
    title: "Simple explanation",
    difficulty: "Entry",
    description:
      "The idea in plain language, with no notation and no assumed background. Enough to say what the concept is for.",
  },
  {
    key: "visual",
    step: "02",
    title: "Visual / intuitive explanation",
    difficulty: "Entry",
    description:
      "Diagrams, analogies and structure you can picture, so the concept has a shape before it has symbols.",
  },
  {
    key: "real-world",
    step: "03",
    title: "Real-world example",
    difficulty: "Core",
    description:
      "Where this appears in working systems, industry practice or research, with the concrete decision it drives.",
  },
  {
    key: "technical",
    step: "04",
    title: "Technical / rigorous explanation",
    difficulty: "Rigorous",
    description:
      "The formal treatment: definitions, notation, derivation or specification — the standard version of the material.",
  },
  {
    key: "worked",
    step: "05",
    title: "Worked example",
    difficulty: "Rigorous",
    description:
      "A complete solution shown step by step, including the reasoning behind each move and the common errors.",
  },
  {
    key: "practice",
    step: "06",
    title: "Practice",
    difficulty: "Core",
    description:
      "Graded exercises with feedback, retrieval questions and short quizzes to consolidate the concept.",
  },
  {
    key: "challenge",
    step: "07",
    title: "Challenge",
    difficulty: "Advanced",
    description:
      "An open, harder problem — extension, proof, build or investigation — for students pushing past the minimum.",
  },
];

const difficultyClass: Record<LearningLayer["difficulty"], string> = {
  Entry: "bg-primary/10 text-primary",
  Core: "bg-secondary/60 text-foreground",
  Rigorous: "bg-primary/20 text-primary",
  Advanced: "bg-destructive/15 text-destructive",
};

interface Props {
  heading?: string;
  intro?: string;
  compact?: boolean;
}

const LearningLayers = ({
  heading = "One standard. Seven routes to reach it.",
  intro = "Every lesson is written in the same seven layers. Start where you are, and keep going until you can do the challenge — that is the standard, and it does not move.",
  compact = false,
}: Props) => (
  <section className={compact ? "py-8" : "py-14 sm:py-20"} aria-labelledby="learning-layers-heading">
    <div className="container mx-auto px-5 sm:px-6">
      <h2
        id="learning-layers-heading"
        className="font-display text-2xl font-bold text-foreground sm:text-3xl"
      >
        {heading}
      </h2>
      <p className="mt-3 max-w-3xl font-body text-sm leading-relaxed text-muted-foreground">{intro}</p>

      <ol className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {learningLayers.map((layer) => (
          <li
            key={layer.key}
            className="rounded-2xl border border-border/50 bg-card/40 p-5 transition-colors hover:border-primary/40"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[11px] text-primary">{layer.step}</span>
              <span
                className={`rounded-full px-2 py-0.5 font-heading text-[10px] uppercase tracking-wider ${difficultyClass[layer.difficulty]}`}
              >
                {layer.difficulty}
              </span>
            </div>
            <h3 className="mt-2 font-heading text-base font-semibold text-foreground">{layer.title}</h3>
            <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">
              {layer.description}
            </p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default LearningLayers;
