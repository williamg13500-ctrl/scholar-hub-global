import { useState } from "react";
import { motion } from "framer-motion";
import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, NAVY_CELL, TEXT, MUTED, ERROR } from "./useVisualSteps";

type CaseId = "row" | "col" | "bad";
const CASES: Record<CaseId, { label: string; small: [number, number]; ok: boolean; note: string }> = {
  row: { label: "(3, 4) + (4,)", small: [1, 4], ok: true, note: "Right-most: 4 = 4 ✓. (4,) is treated as (1, 4) and its row repeats down 3 rows → (3, 4)." },
  col: { label: "(3, 4) + (3, 1)", small: [3, 1], ok: true, note: "Right-most: 4 vs 1 ✓ (1 stretches). Next: 3 = 3 ✓. The column repeats across 4 columns → (3, 4)." },
  bad: { label: "(3, 4) + (3,)", small: [1, 3], ok: false, note: "Right-most: 4 vs 3 ✗ — neither is 1, so NumPy raises a ValueError." },
};

const STEPS: VisualStep[] = [
  { label: "Line shapes up from the right", explanation: "Write both shapes right-aligned and compare dimension pairs from the right." },
  { label: "Check each pair", explanation: "Each pair must be equal, or one of them must be 1." },
  { label: "Stretch size-1 dimensions", explanation: "A size-1 dimension is virtually repeated to match — no data is copied." },
  { label: "Read the output shape", explanation: "The result takes the larger size in each position, or fails if a pair is incompatible." },
];

const S = 30;

const Broadcasting = () => {
  const { step, setStep, replay, reduce, runKey } = useVisualSteps(STEPS.length);
  const [id, setId] = useState<CaseId>("row");
  const cs = CASES[id];
  const [sr, sc] = cs.small;
  const stretch = step >= 2 && cs.ok;

  const cells = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++) {
      const original = r < sr && c < sc;
      const show = original || stretch;
      if (!show) continue;
      if (!original && !cs.ok) continue;
      cells.push(
        <motion.rect
          key={`${runKey}-${r}-${c}`}
          x={180 + c * (S + 4)}
          y={40 + r * (S + 4)}
          width={S}
          height={S}
          rx={5}
          fill={original ? (cs.ok ? GOLD : ERROR) : "transparent"}
          stroke={original ? (cs.ok ? GOLD : ERROR) : GOLD}
          strokeDasharray={original ? undefined : "4 3"}
          strokeWidth={1.5}
          initial={reduce || original ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, delay: (r + c) * 0.06 }}
        />,
      );
    }
  if (!cs.ok)
    for (let c = 0; c < 3; c++)
      cells.push(<rect key={`bad${c}`} x={180 + c * (S + 4)} y={40} width={S} height={S} rx={5} fill={ERROR} />);

  const controls = (Object.keys(CASES) as CaseId[]).map((k) => (
    <button key={k} type="button" aria-pressed={id === k} className={id === k ? "btn-primary" : "btn-ghost"} onClick={() => setId(k)}>
      <code>{CASES[k].label}</code>
    </button>
  ));

  return (
    <VisualFrame
      title="Broadcasting"
      caption="How a smaller array is virtually stretched to match a larger one — and when it cannot be."
      altText="Shapes are compared from the right; each pair must match or one must be 1. (3, 4) plus (4,): the row of 4 repeats down 3 rows, output (3, 4). (3, 4) plus (3, 1): the column of 3 repeats across 4 columns, output (3, 4). (3, 4) plus (3,): the right-most sizes 4 and 3 disagree and neither is 1, so it raises an error."
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={replay}
      controls={controls}
      minHeight={230}
    >
      <svg viewBox="0 0 340 220" className="h-auto w-full max-w-[340px]" aria-hidden="true">
        <text x={80} y={24} textAnchor="middle" fill={MUTED} fontSize={11}>A (3, 4)</text>
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={14 + (i % 4) * (S + 4)} y={40 + Math.floor(i / 4) * (S + 4)} width={S} height={S} rx={5} fill={NAVY_CELL} stroke={LINE} />
        ))}
        <text x={160} y={95} textAnchor="middle" fill={TEXT} fontSize={20}>+</text>
        <text x={245} y={24} textAnchor="middle" fill={MUTED} fontSize={11}>B {cs.label.split(" + ")[1]}</text>
        {cells}
        <text x={170} y={175} textAnchor="middle" fill={cs.ok ? GOLD : ERROR} fontSize={12}>
          {step === 0 && `compare right-aligned: ${cs.label.replace(" + ", "  vs  ")}`}
          {step >= 1 && step < 3 && (cs.ok ? "all pairs compatible ✓" : "4 vs 3 — incompatible ✗")}
          {step === 3 && (cs.ok ? "output shape (3, 4)" : "ValueError: operands could not be broadcast")}
        </text>
        {step >= 1 && (
          <foreignObject x={10} y={182} width={320} height={40}>
            <p style={{ color: MUTED, fontSize: 10, lineHeight: 1.3, margin: 0, textAlign: "center" }}>{cs.note}</p>
          </foreignObject>
        )}
      </svg>
    </VisualFrame>
  );
};

export default Broadcasting;
