import { useState } from "react";
import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, MUTED, NAVY_CELL, TEXT } from "./useVisualSteps";

const STEPS: VisualStep[] = [
  { label: "1-D array, shape (3,)", explanation: "One axis with three values — like a single row of readings." },
  { label: "2-D array, shape (2, 3)", explanation: "Two rows and three columns. Axis 0 runs down the rows; axis 1 runs across the columns." },
  { label: "3-D array, shape (2, 3, 4)", explanation: "Two stacked sheets, each with 3 rows and 4 columns. Axis 0 picks the sheet, axis 1 the row, axis 2 the column." },
  { label: "Reducing the 2-D array", explanation: "Use the axis toggle: the highlighted cells are averaged together into one result value." },
];

const DATA = [
  [21.5, 19.0, 23.2],
  [20.1, 18.4, 22.9],
];

const Cell = ({ x, y, v, hi, s = 44 }: { x: number; y: number; v: string; hi?: boolean; s?: number }) => (
  <g>
    <rect x={x} y={y} width={s} height={s} rx={6} fill={hi ? GOLD : NAVY_CELL} stroke={hi ? GOLD : LINE} strokeWidth={1.5} />
    <text x={x + s / 2} y={y + s / 2 + 4} textAnchor="middle" fontSize={12} fill={hi ? "hsl(222 47% 11%)" : TEXT}>
      {v}
    </text>
  </g>
);

const ArrayShapes = () => {
  const { step, setStep, replay, runKey } = useVisualSteps(STEPS.length);
  const [axis, setAxis] = useState<0 | 1>(0);
  const [group, setGroup] = useState(0);

  const groups = axis === 0 ? 3 : 2;
  const g = Math.min(group, groups - 1);
  const isHi = (r: number, c: number) => step === 3 && (axis === 0 ? c === g : r === g);
  const result =
    axis === 0
      ? DATA[0].map((_, c) => ((DATA[0][c] + DATA[1][c]) / 2).toFixed(2))
      : DATA.map((row) => (row.reduce((a, b) => a + b, 0) / row.length).toFixed(2));

  const controls =
    step === 3 ? (
      <>
        <span className="self-center text-sm text-muted-foreground">mean(axis=</span>
        {[0, 1].map((a) => (
          <button
            key={a}
            type="button"
            aria-pressed={axis === a}
            className={axis === a ? "btn-primary" : "btn-ghost"}
            onClick={() => {
              setAxis(a as 0 | 1);
              setGroup(0);
            }}
          >
            {a}
          </button>
        ))}
        <span className="self-center text-sm text-muted-foreground">)</span>
        <button type="button" className="btn-ghost" onClick={() => setGroup((g + 1) % groups)}>
          Highlight next {axis === 0 ? "column" : "row"}
        </button>
      </>
    ) : null;

  return (
    <VisualFrame
      title="Array shapes and axes"
      caption="How shape describes an array, and which cells a mean collapses along each axis."
      synthetic
      altText={`Synthetic teaching example, not real observations. A 1-D array of 3 cells has shape (3,). A 2-D array of 2 rows by 3 columns has shape (2, 3). A 3-D array of 2 stacked sheets of 3 by 4 has shape (2, 3, 4). For the 2-D array, mean(axis=0) averages down each column, removing the rows and giving one result per column, shape (3,). mean(axis=1) averages across each row, removing the columns and giving one result per row, shape (2,). With the example values, the column means are ${DATA[0].map((_, c) => ((DATA[0][c] + DATA[1][c]) / 2).toFixed(2)).join(", ")} and the row means are ${DATA.map((row) => (row.reduce((a, b) => a + b, 0) / row.length).toFixed(2)).join(", ")}.`}
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={replay}
      controls={controls}
      minHeight={240}
    >
      <svg key={runKey} viewBox="0 0 340 230" width={340} aria-hidden="true">
        {step === 0 &&
          [0, 1, 2].map((i) => <Cell key={i} x={100 + i * 48} y={80} v={String(DATA[0][i])} />)}
        {step === 0 && <text x={170} y={160} textAnchor="middle" fill={GOLD} fontSize={14}>shape (3,)</text>}

        {(step === 1 || step === 3) && (
          <g>
            {DATA.map((row, r) =>
              row.map((v, c) => <Cell key={`${r}${c}`} x={70 + c * 50} y={30 + r * 50} v={String(v)} hi={isHi(r, c)} />),
            )}
            <text x={40} y={80} textAnchor="middle" fill={MUTED} fontSize={12} transform="rotate(-90 40 80)">axis 0 (rows)</text>
            <text x={145} y={22} textAnchor="middle" fill={MUTED} fontSize={12}>axis 1 (columns) →</text>
            {step === 1 && <text x={145} y={160} textAnchor="middle" fill={GOLD} fontSize={14}>shape (2, 3)</text>}
            {step === 3 && (
              <g>
                <text x={145} y={150} textAnchor="middle" fill={GOLD} fontSize={13}>
                  mean(axis={axis}) → shape {axis === 0 ? "(3,)" : "(2,)"}
                </text>
                {result.map((v, i) => (
                  <Cell key={i} x={axis === 0 ? 70 + i * 50 : 95 + i * 50} y={165} v={v} hi={i === g} />
                ))}
                <text x={145} y={226} textAnchor="middle" fill={MUTED} fontSize={12}>
                  {axis === 0 ? "rows removed — one mean per column" : "columns removed — one mean per row"}
                </text>
              </g>
            )}
          </g>
        )}

        {step === 2 && (
          <g>
            {[1, 0].map((sheet) =>
              [0, 1, 2].map((r) =>
                [0, 1, 2, 3].map((c) => (
                  <Cell key={`${sheet}${r}${c}`} s={30} x={80 + c * 34 + sheet * 24} y={30 + r * 34 + sheet * 24} v={`${sheet}`} />
                )),
              ),
            )}
            <text x={170} y={180} textAnchor="middle" fill={GOLD} fontSize={14}>shape (2, 3, 4)</text>
            <text x={170} y={200} textAnchor="middle" fill={MUTED} fontSize={12}>numbers show which sheet (axis 0) a cell is in</text>
            <text x={170} y={216} textAnchor="middle" fill={MUTED} fontSize={12}>.sum(axis=2) removes the 4 columns → shape (2, 3)</text>
          </g>
        )}
      </svg>
    </VisualFrame>
  );
};

export default ArrayShapes;
