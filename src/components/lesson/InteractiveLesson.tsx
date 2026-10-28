import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { Check, X, RotateCcw, ChevronRight } from "lucide-react";

export type NodeId = "browser" | "server" | "database";

export interface InteractiveLessonData {
  id: string;
  title: string;
  level: string;
  intro: string;
  objectives: string[];
  sections: { id: string; heading: string; paragraphs: string[]; example?: string }[];
  diagramSteps: { label: string; active: NodeId[]; flow: "b-s" | "s-b" | "s-d" | null; text: string }[];
  experiment: { question: string; options: { id: string; label: string; steps: string[] }[]; note: string };
  quiz: { id: string; prompt: string; options: string[]; correct: number; explanation: string }[];
  challenge: { prompt: string; answer: string };
  recap: string[];
  completionMessage: string;
  continueTo: { href: string; label: string };
}

const card = "rounded-2xl border border-border/50 bg-card/40 p-5 sm:p-6";
const h3 = "font-heading text-lg font-semibold text-foreground";
const body = "font-body text-sm leading-relaxed text-muted-foreground sm:text-base";

/* ---------- Diagram ---------- */
const NODES: Record<NodeId, { x: number; label: string }> = {
  browser: { x: 70, label: "Browser" },
  server: { x: 250, label: "Server" },
  database: { x: 430, label: "Database" },
};

function FlowDiagram({ steps }: { steps: InteractiveLessonData["diagramSteps"] }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const step = steps[i];
  const titleId = useId();
  const last = i === steps.length - 1;
  const arrow = (key: "b-s" | "s-b" | "s-d", x1: number, x2: number, y: number) => {
    const on = step.flow === key;
    return (
      <line
        x1={x1} y1={y} x2={x2} y2={y}
        className={on ? "stroke-gold" : "stroke-muted-foreground/40"}
        strokeWidth={on ? 3 : 1.5}
        strokeDasharray={on ? undefined : "4 4"}
        markerEnd={on ? "url(#arrow-on)" : "url(#arrow-off)"}
        style={reduce ? undefined : { transition: "stroke 300ms, stroke-width 300ms" }}
      />
    );
  };
  return (
    <div className={card}>
      <h3 className={h3} id={titleId}>Diagram: how a page request travels</h3>
      <svg viewBox="0 0 500 170" role="img" aria-labelledby={titleId} aria-describedby={`${titleId}-alt`} className="mt-4 w-full">
        <defs>
          <marker id="arrow-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" className="fill-gold" /></marker>
          <marker id="arrow-off" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" className="fill-muted-foreground/40" /></marker>
        </defs>
        {arrow("b-s", 125, 195, 60)}
        {arrow("s-b", 195, 125, 110)}
        {arrow("s-d", 305, 375, 85)}
        <text x="160" y="50" textAnchor="middle" className="fill-muted-foreground text-[10px]">request</text>
        <text x="160" y="128" textAnchor="middle" className="fill-muted-foreground text-[10px]">response</text>
        <text x="340" y="75" textAnchor="middle" className="fill-muted-foreground text-[10px]">query</text>
        {(Object.keys(NODES) as NodeId[]).map((id) => {
          const on = step.active.includes(id);
          const { x, label } = NODES[id];
          return (
            <g key={id}>
              <rect x={x - 55} y={50} width={110} height={70} rx={12}
                className={on ? "fill-gold/15 stroke-gold" : "fill-card stroke-border"}
                strokeWidth={on ? 2.5 : 1}
                style={reduce ? undefined : { transition: "fill 300ms, stroke 300ms" }} />
              {id === "browser" && <rect x={x - 30} y={62} width={60} height={30} rx={3} fill="none" className="stroke-foreground/70" />}
              {id === "server" && [62, 74, 86].map((yy) => <rect key={yy} x={x - 25} y={yy} width={50} height={9} rx={2} fill="none" className="stroke-foreground/70" />)}
              {id === "database" && <><ellipse cx={x} cy={66} rx={24} ry={6} fill="none" className="stroke-foreground/70" /><path d={`M${x - 24},66 v22 a24,6 0 0 0 48,0 v-22`} fill="none" className="stroke-foreground/70" /></>}
              <text x={x} y={110} textAnchor="middle" className={`text-[13px] font-semibold ${on ? "fill-foreground" : "fill-muted-foreground"}`}>
                {label}{on ? " ●" : ""}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mt-2 text-xs text-muted-foreground" id={`${titleId}-alt`}>
        Text alternative: the browser sends a request to the server; the server may query the database; the server returns a response; the browser displays the result. Active parts are marked with a dot and a gold outline.
      </p>
      <div aria-live="polite" className="mt-4 rounded-xl border border-border/50 bg-background/40 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-gold">Step {i + 1} of {steps.length}: {step.label}</p>
        <p className={`mt-1 ${body}`}>{step.text}</p>
      </div>
      <ol className="mt-3 flex flex-wrap gap-1.5" aria-label="Steps">
        {steps.map((s, k) => (
          <li key={s.label} className={`rounded-full border px-2.5 py-0.5 text-xs ${k === i ? "border-gold text-foreground" : "border-border/50 text-muted-foreground"}`} aria-current={k === i ? "step" : undefined}>
            {k + 1}. {s.label}
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={() => setI((v) => v + 1)} disabled={last}>
          Next step <ChevronRight className="ml-1 inline h-4 w-4" aria-hidden />
        </button>
        <button type="button" className="btn-ghost" onClick={() => setI(0)}>
          <RotateCcw className="mr-1 inline h-4 w-4" aria-hidden /> Replay
        </button>
      </div>
    </div>
  );
}

/* ---------- Experiment ---------- */
function Experiment({ data }: { data: InteractiveLessonData["experiment"] }) {
  const [sel, setSel] = useState<string | null>(null);
  const [shown, setShown] = useState(0);
  const opt = data.options.find((o) => o.id === sel);
  return (
    <div className={card}>
      <h3 className={h3}>Experiment: {data.question}</h3>
      <p className={`mt-1 ${body}`}>Choose a scenario, then step through what happens.</p>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Scenario">
        {data.options.map((o) => (
          <button key={o.id} type="button" aria-pressed={sel === o.id}
            className={sel === o.id ? "btn-primary" : "btn-ghost"}
            onClick={() => { setSel(o.id); setShown(1); }}>
            {o.label}
          </button>
        ))}
      </div>
      {opt && (
        <div className="mt-4">
          <ol className="space-y-2" aria-live="polite">
            {opt.steps.slice(0, shown).map((s, k) => (
              <li key={s} className="flex gap-3 rounded-lg border border-border/50 bg-background/40 p-3 text-sm text-foreground">
                <span className="font-semibold text-gold">{k + 1}.</span>{s}
              </li>
            ))}
          </ol>
          <div className="mt-3 flex flex-wrap gap-2">
            {shown < opt.steps.length ? (
              <button type="button" className="btn-primary" onClick={() => setShown((v) => v + 1)}>Next</button>
            ) : (
              <p className="text-sm text-foreground"><Check className="mr-1 inline h-4 w-4 text-gold" aria-hidden />Scenario complete.</p>
            )}
            <button type="button" className="btn-ghost" onClick={() => setShown(1)}>Restart</button>
          </div>
        </div>
      )}
      <p className="mt-4 text-xs text-muted-foreground">{data.note}</p>
    </div>
  );
}

/* ---------- Quiz ---------- */
function Quiz({ items, onDone }: { items: InteractiveLessonData["quiz"]; onDone: (score: number) => void }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const score = items.filter((q) => answers[q.id] === q.correct).length;
  const allAnswered = items.every((q) => answers[q.id] !== undefined);
  return (
    <div className={card}>
      <h3 className={h3}>Check your understanding</h3>
      <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">Score: {score} / {items.length}</p>
      <div className="mt-4 space-y-6">
        {items.map((q, qi) => {
          const picked = answers[q.id];
          const answered = picked !== undefined;
          const right = picked === q.correct;
          return (
            <fieldset key={q.id}>
              <legend className="font-body text-sm font-semibold text-foreground sm:text-base">{qi + 1}. {q.prompt}</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {q.options.map((o, oi) => {
                  const isPicked = picked === oi;
                  const cls = answered && oi === q.correct ? "border-gold bg-gold/10" : isPicked ? "border-destructive bg-destructive/10" : "border-border/50 hover:border-primary/40";
                  return (
                    <button key={o} type="button" disabled={answered} aria-pressed={isPicked}
                      onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                      className={`rounded-lg border p-3 text-left text-sm text-foreground transition-colors disabled:cursor-default ${cls}`}>
                      {o}
                      {answered && oi === q.correct && <span className="ml-2 text-xs font-semibold text-gold">(correct)</span>}
                      {isPicked && !right && <span className="ml-2 text-xs font-semibold text-destructive">(your answer)</span>}
                    </button>
                  );
                })}
              </div>
              {answered && (
                <div role="status" className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
                  {right ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden />}
                  <span><strong className="text-foreground">{right ? "Correct." : "Not quite."}</strong> {q.explanation}</span>
                </div>
              )}
              {answered && !right && (
                <button type="button" className="mt-2 text-sm text-primary underline underline-offset-4"
                  onClick={() => setAnswers((a) => { const n = { ...a }; delete n[q.id]; return n; })}>
                  Try again
                </button>
              )}
            </fieldset>
          );
        })}
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" className="btn-primary" disabled={!allAnswered} onClick={() => onDone(score)}>Finish lesson</button>
        <button type="button" className="btn-ghost" onClick={() => setAnswers({})}>Reset quiz</button>
      </div>
    </div>
  );
}

/* ---------- Lesson ---------- */
export default function InteractiveLesson({ lesson }: { lesson: InteractiveLessonData }) {
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [round, setRound] = useState(0);
  const topId = `lesson-${lesson.id}`;

  const review = () => {
    setFinalScore(null);
    setShowAnswer(false);
    setRound((r) => r + 1);
    document.getElementById(topId)?.scrollIntoView({ block: "start" });
  };

  return (
    <article id={topId} aria-labelledby={`${topId}-title`} className="space-y-6 scroll-mt-24">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-gold">Sample lesson · {lesson.level}</p>
        <h2 id={`${topId}-title`} className="mt-1 font-display text-2xl font-bold text-foreground sm:text-3xl">{lesson.title}</h2>
        <p className={`mt-3 max-w-3xl ${body}`}>{lesson.intro}</p>
      </header>

      <div className={card}>
        <h3 className={h3}>Learning objectives</h3>
        <ul className="mt-3 space-y-1.5">
          {lesson.objectives.map((o) => (
            <li key={o} className="flex gap-2 text-sm text-foreground sm:text-base"><Check className="mt-1 h-4 w-4 shrink-0 text-gold" aria-hidden />{o}</li>
          ))}
        </ul>
      </div>

      {finalScore === null ? (
        <div key={round} className="space-y-6">
          {lesson.sections.map((s) => (
            <section key={s.id} className={card} aria-labelledby={`${topId}-${s.id}`}>
              <h3 id={`${topId}-${s.id}`} className={h3}>{s.heading}</h3>
              <div className="mt-3 space-y-3">
                {s.paragraphs.map((p) => <p key={p} className={body}>{p}</p>)}
              </div>
              {s.example && <p className="mt-4 rounded-lg border-l-2 border-gold bg-background/40 p-3 text-sm text-foreground">{s.example}</p>}
              {s.id === "cycle" && <div className="mt-5"><FlowDiagram steps={lesson.diagramSteps} /></div>}
            </section>
          ))}

          <Experiment data={lesson.experiment} />

          <div className={card}>
            <h3 className={h3}>Final challenge</h3>
            <p className={`mt-2 ${body}`}>{lesson.challenge.prompt}</p>
            <button type="button" className="btn-ghost mt-3" aria-expanded={showAnswer} onClick={() => setShowAnswer((v) => !v)}>
              {showAnswer ? "Hide suggested answer" : "Show suggested answer"}
            </button>
            {showAnswer && <p className="mt-3 text-sm text-foreground">{lesson.challenge.answer}</p>}
          </div>

          <Quiz items={lesson.quiz} onDone={setFinalScore} />
        </div>
      ) : (
        <section className={`${card} border-gold/50`} aria-live="polite" aria-labelledby={`${topId}-done`}>
          <h3 id={`${topId}-done`} className="font-display text-xl font-bold text-foreground">{lesson.completionMessage}</h3>
          <p className="mt-2 text-sm text-foreground">Quiz score: {finalScore} / {lesson.quiz.length}</p>
          <h4 className="mt-4 font-heading text-sm font-semibold text-foreground">Recap</h4>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {lesson.recap.map((r) => <li key={r}>{r}</li>)}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">This sample lesson runs in your browser only — progress is not saved and no certificate is issued.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className="btn-ghost" onClick={review}>Review lesson</button>
            <Link to={lesson.continueTo.href} className="btn-primary">{lesson.continueTo.label}</Link>
          </div>
        </section>
      )}
    </article>
  );
}
