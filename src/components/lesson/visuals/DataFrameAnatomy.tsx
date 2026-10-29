import { useState } from "react";
import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, NAVY_CELL, TEXT, MUTED } from "./useVisualSteps";
import { firstContact, type Row } from "./logic";

export const DF_COLUMNS = ["station", "temperature", "humidity"];
export const DF_INDEX = [10, 11, 12, 13];
export const DF_ROWS: Row[] = [
  { station: "S1", temperature: 21.5, humidity: 60 },
  { station: "S2", temperature: null, humidity: 55 },
  { station: "S3", temperature: 34.0, humidity: 20 },
  { station: "S3", temperature: 34.0, humidity: 20 },
];

type Sel = "loc" | "iloc";
const SEL: Record<Sel, { code: string; row: number; col: number; note: string }> = {
  loc: { code: 'df.loc[12, "temperature"]', row: 2, col: 1, note: "label 12 → the third row" },
  iloc: { code: "df.iloc[1, 1]", row: 1, col: 1, note: "position 1 → the second row" },
};

const STEPS: VisualStep[] = [
  { label: "Anatomy", explanation: "The index labels rows, column names label columns; together they make a DataFrame." },
  { label: "A column is a Series", explanation: 'df["temperature"] returns one labelled column — a Series sharing the same index.' },
  { label: ".loc versus .iloc", explanation: "loc selects by index label, iloc by integer position (counting from 0). With index 10–13 they pick different rows." },
  { label: "First-contact checklist", explanation: "shape, dtypes, missing share, duplicates — run these before any analysis." },
];

const X0 = 60, CW = [92, 100, 90], Y0 = 34, RH = 26;
const colX = (c: number) => X0 + CW.slice(0, c).reduce((a, b) => a + b, 0);

const DataFrameAnatomy = () => {
  const { step, setStep, replay } = useVisualSteps(STEPS.length);
  const [sel, setSel] = useState<Sel>("loc");
  const fc = firstContact(DF_ROWS, DF_COLUMNS);
  const hi = (r: number, c: number) =>
    (step === 1 && c === 1) || (step === 2 && SEL[sel].row === r && SEL[sel].col === c) || (step === 3 && DF_ROWS[r][DF_COLUMNS[c]] === null);

  const controls =
    step === 2 ? (
      <>
        {(Object.keys(SEL) as Sel[]).map((k) => (
          <button key={k} type="button" aria-pressed={sel === k} className={sel === k ? "btn-primary" : "btn-ghost"} onClick={() => setSel(k)}>
            <code>{SEL[k].code}</code>
          </button>
        ))}
      </>
    ) : null;

  const note =
    step === 3 ? (
      <ol className="list-decimal space-y-1 pl-5">
        <li><code>df.shape</code> → ({fc.shape.join(", ")})</li>
        <li><code>df.dtypes</code> → station object (pandas 2.x; pandas 3 shows str), temperature float64, humidity int64</li>
        <li><code>df.isna().mean()</code> → temperature {(fc.missing.temperature * 100).toFixed(0)}% missing, others 0%</li>
        <li><code>df.duplicated().sum()</code> → {fc.duplicates} (the two S3 rows have identical values; the index is not compared)</li>
      </ol>
    ) : step === 2 ? (
      <p>{SEL[sel].code}: {SEL[sel].note}.</p>
    ) : null;

  return (
    <VisualFrame
      title="Anatomy of a DataFrame"
      caption="Index, columns, a Series, and the difference between .loc and .iloc."
      altText={`Synthetic teaching example, not real observations. A small table with index 10, 11, 12, 13 and columns station, temperature and humidity. df["temperature"] is a Series. df.loc[12, "temperature"] picks the row labelled 12 (34.0); df.iloc[1, 1] picks the second row by position (missing). Checklist: shape (${fc.shape.join(", ")}), dtypes object (str in pandas 3), float64, int64, 25% of temperature missing, ${fc.duplicates} duplicate row.`}
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={replay}
      synthetic
      controls={controls}
      note={note}
      minHeight={180}
    >
      <svg viewBox="0 0 360 175" width={360} aria-hidden="true">
        {DF_COLUMNS.map((c, i) => (
          <text key={c} x={colX(i) + CW[i] / 2} y={Y0 - 10} textAnchor="middle" fontSize={12} fill={step === 0 ? GOLD : TEXT}>{c}</text>
        ))}
        {DF_INDEX.map((ix, r) => (
          <g key={ix}>
            <text x={X0 - 10} y={Y0 + r * RH + 18} textAnchor="end" fontSize={12} fill={step === 0 || (step === 2 && sel === "loc" && r === 2) ? GOLD : MUTED}>{ix}</text>
            {DF_COLUMNS.map((c, ci) => {
              const v = DF_ROWS[r][c];
              const h = hi(r, ci);
              return (
                <g key={c}>
                  <rect x={colX(ci)} y={Y0 + r * RH} width={CW[ci] - 4} height={RH - 4} rx={4} fill={h ? GOLD : NAVY_CELL} stroke={LINE} />
                  <text x={colX(ci) + (CW[ci] - 4) / 2} y={Y0 + r * RH + 16} textAnchor="middle" fontSize={12} fill={h ? "hsl(222 47% 11%)" : TEXT}>
                    {v === null ? "NaN" : String(v)}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
        {step === 0 && (
          <g>
            <text x={20} y={155} fontSize={12} fill={GOLD}>↑ index</text>
            <text x={210} y={155} textAnchor="middle" fontSize={12} fill={GOLD}>columns ↑ (top row)</text>
          </g>
        )}
        {step === 1 && <text x={180} y={155} textAnchor="middle" fontSize={12} fill={GOLD}>df["temperature"] → Series, index 10–13</text>}
        {step === 2 && <text x={180} y={155} textAnchor="middle" fontSize={12} fill={GOLD}>{SEL[sel].code}</text>}
        {step === 3 && <text x={180} y={155} textAnchor="middle" fontSize={12} fill={GOLD}>highlighted: missing value</text>}
      </svg>
    </VisualFrame>
  );
};

export default DataFrameAnatomy;
