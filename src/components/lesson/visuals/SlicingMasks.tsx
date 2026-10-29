import { useState } from "react";
import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, NAVY_CELL, TEXT, MUTED, ERROR } from "./useVisualSteps";
import { SLICE_BLOCK, MASK_TEST, freshGrid, writeThroughSliceView, writeToMaskCopy } from "./logic";

type SelId = "single" | "col" | "block" | "mask";
const SELECTIONS: { id: SelId; code: string; result: string; test: (r: number, c: number, v: number) => boolean }[] = [
  { id: "single", code: "m[1, 2]", result: "one value: 6", test: (r, c) => r === 1 && c === 2 },
  { id: "col", code: "m[:, 1]", result: "shape (3,)", test: (_r, c) => c === 1 },
  { id: "block", code: "m[0:2, 1:3]", result: "shape (2, 2)", test: (r, c) => SLICE_BLOCK(r, c) },
  { id: "mask", code: "m[m % 3 == 0]", result: "1-D array: [0 3 6 9]", test: (_r, _c, v) => MASK_TEST(v) },
];

const STEPS: VisualStep[] = [
  { label: "The grid m = np.arange(12).reshape(3, 4)", explanation: "Three rows, four columns, values 0 to 11." },
  { label: "Choose a selection", explanation: "Pick an expression above; the selected cells light up in gold." },
  { label: "Example A — a basic slice is a view", explanation: "s = m[0:2, 1:3] shares memory with m. After s[:] = 99, m itself shows 99 in those four cells." },
  { label: "Example B (fresh m) — a boolean mask returns a copy", explanation: "m is rebuilt from np.arange(12). c = m[m % 3 == 0] is a new array; after c[:] = 99, m is unchanged." },
];

const SlicingMasks = () => {
  const { step, setStep, replay } = useVisualSteps(STEPS.length);
  const [sel, setSel] = useState<SelId>("block");
  const active = step === 2 ? SELECTIONS[2] : step === 3 ? SELECTIONS[3] : SELECTIONS.find((s) => s.id === sel)!;
  const base = freshGrid();
  const maskDemo = writeToMaskCopy();
  const grid = step === 2 ? writeThroughSliceView() : step === 3 ? maskDemo.original : base;

  const controls =
    step === 1
      ? SELECTIONS.map((s) => (
          <button key={s.id} type="button" aria-pressed={sel === s.id} className={sel === s.id ? "btn-primary" : "btn-ghost"} onClick={() => setSel(s.id)}>
            <code>{s.code}</code>
          </button>
        ))
      : null;

  const note =
    step === 2 ? (
      <p>
        <code>s = m[0:2, 1:3]</code> then <code>s[:] = 99</code> → <strong className="text-foreground">m is changed</strong>. Use <code>.copy()</code> when you need independent data.
      </p>
    ) : step === 3 ? (
      <p>
        <code>c = m[m % 3 == 0]</code> then <code>c[:] = 99</code> → c is <code>[99 99 99 99]</code>, <strong className="text-foreground">m is unchanged</strong>. Note: assigning directly with <code>m[m % 3 == 0] = 99</code> <em>does</em> write into m.
      </p>
    ) : null;

  return (
    <VisualFrame
      title="Slicing and boolean masks"
      caption="Which cells each expression selects, and when you are editing the original."
      altText="A 3 by 4 grid m holds 0 to 11. m[1, 2] selects 6. m[:, 1] selects column 1: 1, 5, 9. m[0:2, 1:3] selects the block 1, 2, 5, 6. m[m % 3 == 0] selects 0, 3, 6, 9 as a new 1-D array. Example A: s = m[0:2, 1:3] is a view, so s[:] = 99 makes those four cells of m equal 99. Example B starts from a fresh m: c = m[m % 3 == 0] is a copy, so c[:] = 99 leaves m unchanged. Assigning directly with m[m % 3 == 0] = 99 would change m."
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={replay}
      controls={controls}
      note={note}
      minHeight={200}
    >
      <svg viewBox="0 0 320 190" width={320} aria-hidden="true">
        <text x={160} y={18} textAnchor="middle" fill={step >= 2 ? GOLD : MUTED} fontSize={13}>
          {step === 0 && "m"}
          {step === 1 && active.code}
          {step === 2 && "m after s[:] = 99  (s = m[0:2, 1:3])"}
          {step === 3 && "fresh m after c[:] = 99  (c = m[m % 3 == 0])"}
        </text>
        {grid.map((v, i) => {
          const r = Math.floor(i / 4), c = i % 4;
          const hi = step > 0 && active.test(r, c, base[i]);
          const changed = step === 2 && v === 99;
          return (
            <g key={i}>
              <rect x={70 + c * 46} y={30 + r * 46} width={42} height={42} rx={6} fill={hi ? GOLD : NAVY_CELL} stroke={changed ? ERROR : hi ? GOLD : LINE} strokeWidth={changed ? 3 : 1.5} />
              <text x={91 + c * 46} y={56 + r * 46} textAnchor="middle" fontSize={13} fill={hi ? "hsl(222 47% 11%)" : TEXT}>{v}</text>
            </g>
          );
        })}
        <text x={160} y={182} textAnchor="middle" fill={MUTED} fontSize={12}>
          {step === 0 && "original m"}
          {step === 1 && `result: ${active.result}`}
          {step === 2 && "view: the original m now contains 99"}
          {step === 3 && `c = [${maskDemo.copy.join(" ")}]; m keeps 0, 3, 6, 9`}
        </text>
      </svg>
    </VisualFrame>
  );
};

export default SlicingMasks;
