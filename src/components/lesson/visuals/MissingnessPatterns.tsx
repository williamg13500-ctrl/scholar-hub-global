import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, NAVY_CELL, TEXT, MUTED, ERROR } from "./useVisualSteps";
import { median } from "./logic";

/** Illustrative values for the leakage demo. */
export const TRAIN = [10, 12, 14, 16];
export const TEST = [40, 42];

const SCENARIOS = [
  { name: "MCAR — completely at random", eg: "A sensor dropped packets.", act: "Dropping rows is defensible.", pattern: (r: number, c: number) => (r * 7 + c * 3) % 5 === 0 },
  { name: "MAR — at random given other columns", eg: "Older respondents skip a question.", act: "Impute conditioned on age.", pattern: (r: number, c: number) => r >= 4 && c === 2 && r !== 5 },
  { name: "MNAR — not at random", eg: "High earners hide income.", act: "No imputation fixes it; say so in the write-up.", pattern: (r: number, c: number) => c === 2 && r <= 1 },
];

const STEPS: VisualStep[] = [
  { label: "Missing completely at random", explanation: "Gaps are scattered with no link to any value." },
  { label: "Missing at random given other columns", explanation: "Gaps depend on another column you observe (rows are sorted by age here)." },
  { label: "Missing not at random", explanation: "Gaps depend on the missing value itself (rows are sorted by income here)." },
  { label: "Never impute before splitting", explanation: "A median over all rows uses the test set; compute it on the training split only." },
];

const COLS = ["id", "age", "income"];

const MissingnessPatterns = () => {
  const { step, setStep, replay } = useVisualSteps(STEPS.length);
  const leaky = median([...TRAIN, ...TEST]);
  const clean = median(TRAIN);
  const sc = SCENARIOS[Math.min(step, 2)];

  return (
    <VisualFrame
      title="Missingness patterns"
      caption="Why a value is missing decides what you may do about it."
      altText={`Missing completely at random: scattered gaps; dropping rows is defensible. Missing at random: gaps in income appear among older rows; impute conditioned on age. Missing not at random: the highest incomes are missing; no imputation fixes it. Leakage: the median of all rows including test is ${leaky}, while the training-only median is ${clean}; using ${leaky} lets test data leak into training.`}
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={replay}
      note={step < 3 ? <p><strong className="text-foreground">Example:</strong> {sc.eg} <strong className="text-foreground">Handling:</strong> {sc.act}</p> : <p>Values are illustrative.</p>}
      minHeight={200}
    >
      <svg viewBox="0 0 360 200" width={360} aria-hidden="true">
        {step < 3 ? (
          <g>
            <text x={180} y={18} textAnchor="middle" fontSize={13} fill={GOLD}>{sc.name}</text>
            {COLS.map((c, i) => (
              <text key={c} x={110 + i * 70} y={40} textAnchor="middle" fontSize={12} fill={MUTED}>{c}</text>
            ))}
            {Array.from({ length: 6 }, (_, r) =>
              COLS.map((_, c) => {
                const miss = c > 0 && sc.pattern(r, c);
                return (
                  <g key={`${r}-${c}`}>
                    <rect x={80 + c * 70} y={48 + r * 24} width={60} height={20} rx={4} fill={miss ? "transparent" : NAVY_CELL} stroke={miss ? ERROR : LINE} strokeDasharray={miss ? "4 3" : undefined} />
                    {miss && <text x={110 + c * 70} y={63 + r * 24} textAnchor="middle" fontSize={12} fill={ERROR}>NaN</text>}
                  </g>
                );
              }),
            )}
          </g>
        ) : (
          <g>
            <text x={90} y={22} textAnchor="middle" fontSize={13} fill={ERROR}>✗ impute, then split</text>
            <text x={270} y={22} textAnchor="middle" fontSize={13} fill={GOLD}>✓ split, then impute</text>
            {[...TRAIN, ...TEST].map((v, i) => (
              <g key={i}>
                <rect x={20 + i * 25} y={40} width={22} height={22} rx={4} fill={NAVY_CELL} stroke={ERROR} />
                <text x={31 + i * 25} y={56} textAnchor="middle" fontSize={12} fill={TEXT}>{v}</text>
              </g>
            ))}
            {TRAIN.map((v, i) => (
              <g key={i}>
                <rect x={215 + i * 27} y={40} width={24} height={22} rx={4} fill={NAVY_CELL} stroke={GOLD} />
                <text x={227 + i * 27} y={56} textAnchor="middle" fontSize={12} fill={TEXT}>{v}</text>
              </g>
            ))}
            <text x={90} y={90} textAnchor="middle" fontSize={12} fill={MUTED}>median of all 6 rows</text>
            <text x={90} y={115} textAnchor="middle" fontSize={18} fill={ERROR}>{leaky}</text>
            <text x={270} y={90} textAnchor="middle" fontSize={12} fill={MUTED}>median of train only</text>
            <text x={270} y={115} textAnchor="middle" fontSize={18} fill={GOLD}>{clean}</text>
            <text x={180} y={155} textAnchor="middle" fontSize={12} fill={TEXT}>test values {TEST.join(", ")} pulled the fill value</text>
            <text x={180} y={175} textAnchor="middle" fontSize={12} fill={TEXT}>from {clean} to {leaky} — information leaked</text>
          </g>
        )}
      </svg>
    </VisualFrame>
  );
};

export default MissingnessPatterns;
