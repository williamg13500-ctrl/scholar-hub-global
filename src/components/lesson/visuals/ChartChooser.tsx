import { useState } from "react";
import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, NAVY_CELL, TEXT, MUTED, ERROR } from "./useVisualSteps";
import { recommendChart, type ChartQuestion } from "./logic";

const QUESTIONS: { id: ChartQuestion; label: string }[] = [
  { id: "distribution", label: "How is one variable spread?" },
  { id: "relationship", label: "How do two numbers relate?" },
  { id: "comparison", label: "How do categories compare?" },
  { id: "time", label: "How does it change over time?" },
];

/** Synthetic teaching values for the baseline demo. */
const BARS = [{ k: "A", v: 48 }, { k: "B", v: 50 }, { k: "C", v: 52 }];

const STEPS: VisualStep[] = [
  { label: "Start from the question", explanation: "Choose what you want the chart to show; the matching form appears." },
  { label: "Truncated axis versus zero baseline", explanation: "The same three values. Starting the axis at 46 makes a 4-point gap look huge; starting at zero shows it honestly." },
];

const Icon = ({ q }: { q: ChartQuestion }) => {
  if (q === "distribution")
    return <g>{[20, 45, 70, 50, 25].map((h, i) => <rect key={i} x={130 + i * 20} y={140 - h} width={18} height={h} fill={GOLD} />)}</g>;
  if (q === "relationship")
    return <g>{[[135, 125], [150, 115], [165, 112], [180, 100], [195, 95], [210, 85], [225, 80]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill={GOLD} />)}</g>;
  if (q === "comparison")
    return <g>{[70, 55, 40, 25].map((w, i) => <rect key={i} x={130} y={70 + i * 18} width={w * 1.4} height={14} fill={GOLD} />)}</g>;
  return <polyline points="130,130 155,115 180,120 205,95 230,85" fill="none" stroke={GOLD} strokeWidth={3} />;
};

const Bars = ({ x, min, bad }: { x: number; min: number; bad: boolean }) => {
  const H = 110, base = 150, max = 52;
  return (
    <g>
      <line x1={x} y1={base - H} x2={x} y2={base} stroke={LINE} />
      <line x1={x} y1={base} x2={x + 140} y2={base} stroke={LINE} />
      <text x={x - 4} y={base + 4} textAnchor="end" fontSize={12} fill={bad ? ERROR : MUTED}>{min}</text>
      <text x={x - 4} y={base - H + 4} textAnchor="end" fontSize={12} fill={MUTED}>{max}</text>
      {BARS.map((b, i) => {
        const h = ((b.v - min) / (max - min)) * H;
        return (
          <g key={b.k}>
            <rect x={x + 12 + i * 44} y={base - h} width={32} height={h} fill={bad ? ERROR : GOLD} />
            <text x={x + 28 + i * 44} y={base + 16} textAnchor="middle" fontSize={12} fill={TEXT}>{b.k}</text>
          </g>
        );
      })}
    </g>
  );
};

const ChartChooser = () => {
  const { step, setStep, replay } = useVisualSteps(STEPS.length);
  const [q, setQ] = useState<ChartQuestion>("comparison");

  const controls =
    step === 0 ? (
      <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap" role="group" aria-label="What should the chart show?">
        {QUESTIONS.map((x) => (
          <button key={x.id} type="button" aria-pressed={q === x.id} className={q === x.id ? "btn-primary" : "btn-ghost"} onClick={() => setQ(x.id)}>
            {x.label}
          </button>
        ))}
      </div>
    ) : null;

  return (
    <VisualFrame
      title="Choosing a chart"
      caption="Pick the chart from the question — and keep bar charts honest with a zero baseline."
      altText="Distribution of one variable: histogram. Relationship between two numbers: scatter plot. Comparison across categories: bar chart sorted by value. Change over time: line chart. These are starting points; the best chart depends on the variables and question. Two bar charts of the synthetic values 48, 50 and 52: with the axis starting at 46 the bars look very different; with the axis starting at 0 they look nearly equal, which is the honest view for bars."
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={replay}
      synthetic={step === 1}
      controls={controls}
      note={step === 0 ? <p aria-live="polite">Lesson starting point: <strong className="text-gold">{recommendChart(q)}</strong>. The best form still depends on your variables, data size and audience.</p> : <p>Both charts plot the same synthetic values (48, 50, 52). The left chart discloses its truncated axis; for bar charts the lesson’s rule is to start at zero.</p>}
      minHeight={190}
    >
      <svg viewBox="0 0 360 185" width={360} aria-hidden="true">
        {step === 0 ? (
          <g>
            <rect x={100} y={30} width={160} height={130} rx={10} fill={NAVY_CELL} stroke={LINE} />
            <Icon q={q} />
            <text x={180} y={180} textAnchor="middle" fontSize={13} fill={GOLD}>{recommendChart(q)}</text>
          </g>
        ) : (
          <g>
            <text x={95} y={22} textAnchor="middle" fontSize={13} fill={ERROR}>✗ truncated: axis starts at 46</text>
            <text x={275} y={22} textAnchor="middle" fontSize={13} fill={GOLD}>✓ axis starts at 0</text>
            <Bars x={30} min={46} bad />
            <Bars x={210} min={0} bad={false} />
          </g>
        )}
      </svg>
    </VisualFrame>
  );
};

export default ChartChooser;
