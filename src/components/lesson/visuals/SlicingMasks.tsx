import { useState } from "react";
import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, NAVY_CELL, TEXT, MUTED, ERROR } from "./useVisualSteps";

type SelId = "single" | "col" | "block" | "mask";
const SELECTIONS: { id: SelId; code: string; result: string; test: (r: number, c: number, v: number) => boolean }[] = [
  { id: "single", code: "m[1, 2]", result: "one value: 6", test: (r, c) => r === 1 && c === 2 },
  { id: "col", code: "m[:, 1]", result: "shape (3,)", test: (_r, c) => c === 1 },
  { id: "block", code: "m[0:2, 1:3]", result: "shape (2, 2)", test: (r, c) => r < 2 && c >= 1 && c < 3 },
  { id: "mask", code: "m[m % 3 == 0]", result: "1-D copy: [0 3 6 9]", test: (_r, _c, v) => v % 3 === 0 },
];

const STEPS: VisualStep[] = [
  { label: "The grid m = np.arange(12).reshape(3, 4)", explanation: "Three rows, four columns, values 0 to 11." },
  { label: "Choose a selection", explanation: "Pick an expression above; the selected cells light up in gold." },
  { label: "Slices are views", explanation: "Writing 99 through the slice m[0:2, 1:3] changes the original grid too." },
  { label: "Masks are copies", explanation: "Writing 99 into the result of m[m % 3 == 0] leaves the original grid unchanged." },
];

const base = Array.from({ length: 12 }, (_, i) => i);

const SlicingMasks = () => {
  const { step, setStep, replay } = useVisualSteps(STEPS.length);
  const [sel, setSel] = useState<SelId>("block");
  const active = step === 2 ? SELECTIONS[2] : step === 3 ? SELECTIONS[3] : SELECTIONS.find((s) => s.id === sel)!;
  const grid = base.map((v, i) => {
    const r = Math.floor(i / 4), c = i % 4;
    if (step === 2 && SELECTIONS[2].test(r, c, v)) return 99;
    return v;
  });

  const controls =
    step === 1
      ? SELECTIONS.map((s) => (
          <button key={s.id} type="button" aria-pressed={sel === s.id} className={sel === s.id ? "btn-primary" : "btn-ghost"} onClick={() => setSel(s.id)}>
            <code>{s.code}</code>
          </button>
        ))
      : null;

  return (
    <VisualFrame
      title="Slicing and boolean masks"
      caption="Which cells each expression selects, and when you are editing the original."
      altText="A 3 by 4 grid holds 0 to 11. m[1, 2] selects the single value 6. m[:, 1] selects column 1: 1, 5, 9. m[0:2, 1:3] selects the 2 by 2 block 1, 2, 5, 6. The mask m % 3 == 0 selects 0, 3, 6, 9 as a new 1-D copy. Assigning 99 through the slice changes the original grid; assigning 99 to the masked copy does not."
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={replay}
      controls={controls}
      minHeight={230}
    >
      <svg viewBox="0 0 320 220" className="h-auto w-full max-w-[320px]" aria-hidden="true">
        {step > 0 && (
          <text x={160} y={18} textAnchor="middle" fill={GOLD} fontSize={13}>
            {active.code}
            {step >= 2 ? " = 99" : ""}
          </text>
        )}
        {grid.map((v, i) => {
          const r = Math.floor(i / 4), c = i % 4;
          const hi = step > 0 && active.test(r, c, base[i]);
          return (
            <g key={i}>
              <rect x={70 + c * 46} y={30 + r * 46} width={42} height={42} rx={6} fill={hi ? GOLD : NAVY_CELL} stroke={hi ? GOLD : LINE} strokeWidth={1.5} />
              <text x={91 + c * 46} y={56 + r * 46} textAnchor="middle" fontSize={13} fill={hi ? "hsl(222 47% 11%)" : TEXT}>{v}</text>
            </g>
          );
        })}
        <text x={160} y={190} textAnchor="middle" fill={MUTED} fontSize={12}>
          {step === 0 && "original m"}
          {step === 1 && `result: ${active.result}`}
          {step === 2 && "view → original m now contains 99"}
          {step === 3 && "copy = [99 99 99 99]; original m unchanged"}
        </text>
        {step === 2 && <text x={160} y={210} textAnchor="middle" fill={ERROR} fontSize={11}>use .copy() if you need independent data</text>}
      </svg>
    </VisualFrame>
  );
};

export default SlicingMasks;
