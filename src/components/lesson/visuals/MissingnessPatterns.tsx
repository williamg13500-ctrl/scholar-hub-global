import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, NAVY_CELL, TEXT, MUTED, ERROR } from "./useVisualSteps";
import { median, fitTransformMedian } from "./logic";

/** Synthetic teaching values — not real observations. null = missing. */
export const TRAIN: (number | null)[] = [10, 12, null, 14, 16];
export const TEST: (number | null)[] = [40, null, 42];

const SCENARIOS = [
  {
    name: "MCAR — missing completely at random",
    def: "Whether a value is missing is unrelated to any data, observed or unobserved.",
    eg: "A sensor dropped packets.",
    act: "Dropping incomplete rows does not bias estimates under this assumption, but it loses data. The assumption cannot be fully proven from the data.",
    sort: "rows in arbitrary order",
    pattern: (r: number, c: number) => (r * 7 + c * 3) % 5 === 0,
  },
  {
    name: "MAR — missing at random given observed data",
    def: "Missingness depends only on columns you observe (here, age).",
    eg: "Older respondents skip a question.",
    act: "Methods that condition on age (such as imputation using age) can be reasonable. MAR cannot be verified from the data alone; use subject-matter knowledge.",
    sort: "rows sorted by age, oldest at the bottom",
    pattern: (r: number, c: number) => r >= 3 && c === 2,
  },
  {
    name: "MNAR — missing not at random",
    def: "Missingness depends on the missing value itself.",
    eg: "High earners hide income.",
    act: "Standard imputation cannot remove this bias. State the limitation in the write-up; sensitivity analysis can show how conclusions might change.",
    sort: "rows sorted by true income, highest at the top (values we cannot see)",
    pattern: (r: number, c: number) => c === 2 && r <= 1,
  },
];

const STEPS: VisualStep[] = [
  { label: "Missing completely at random", explanation: SCENARIOS[0].def },
  { label: "Missing at random given observed data", explanation: SCENARIOS[1].def },
  { label: "Missing not at random", explanation: SCENARIOS[2].def },
  { label: "Fit on train, apply to test", explanation: "Compute the imputation value from the training split only, then use that same fitted value to fill gaps in both splits." },
];

const COLS = ["id", "age", "income"];
const fmt = (v: number | null) => (v === null ? "NaN" : String(v));

const MissingnessPatterns = () => {
  const { step, setStep, replay } = useVisualSteps(STEPS.length);
  const fit = fitTransformMedian(TRAIN, TEST);
  const leaky = median([...TRAIN, ...TEST].filter((v): v is number => v !== null));
  const sc = SCENARIOS[Math.min(step, 2)];

  return (
    <VisualFrame
      title="Missingness patterns"
      caption="Why a value is missing affects what handling is defensible."
      altText={`MCAR: missingness is unrelated to any data; dropping rows does not bias estimates under that assumption but loses data. MAR: missingness depends only on observed columns such as age; methods conditioning on age can be reasonable, though MAR cannot be verified from data alone. MNAR: missingness depends on the missing value itself; standard imputation cannot remove the bias, so state the limitation and consider sensitivity analysis. Leakage, synthetic example: a median imputer is fitted on the training values ${TRAIN.map(fmt).join(", ")} giving ${fit.fitted}, and that value fills the gaps in both the training split and the test split ${TEST.map(fmt).join(", ")}. Fitting on all rows instead would give ${leaky}, using test information.`}
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={replay}
      synthetic={step === 3}
      note={
        step < 3 ? (
          <p>
            <strong className="text-foreground">Lesson example:</strong> {sc.eg} <strong className="text-foreground">Handling (depends on context and assumptions):</strong> {sc.act}
          </p>
        ) : (
          <p>
            ✗ Fitting on all rows would give {leaky}, because the test values 40 and 42 enter the median — test information leaks into training.
          </p>
        )
      }
      minHeight={200}
    >
      <svg viewBox="0 0 360 200" width={360} aria-hidden="true">
        {step < 3 ? (
          <g>
            <text x={180} y={16} textAnchor="middle" fontSize={13} fill={GOLD}>{sc.name}</text>
            {COLS.map((c, i) => (
              <text key={c} x={110 + i * 70} y={36} textAnchor="middle" fontSize={12} fill={MUTED}>{c}</text>
            ))}
            {Array.from({ length: 6 }, (_, r) =>
              COLS.map((_, c) => {
                const miss = c > 0 && sc.pattern(r, c);
                return (
                  <g key={`${r}-${c}`}>
                    <rect x={80 + c * 70} y={42 + r * 22} width={60} height={18} rx={4} fill={miss ? "transparent" : NAVY_CELL} stroke={miss ? ERROR : LINE} strokeDasharray={miss ? "4 3" : undefined} />
                    {miss && <text x={110 + c * 70} y={56 + r * 22} textAnchor="middle" fontSize={12} fill={ERROR}>NaN</text>}
                  </g>
                );
              }),
            )}
            <text x={180} y={190} textAnchor="middle" fontSize={12} fill={MUTED}>{sc.sort.length > 48 ? sc.sort.slice(0, sc.sort.indexOf(" (")) : sc.sort}</text>
          </g>
        ) : (
          <g>
            <text x={20} y={22} fontSize={12} fill={MUTED}>train</text>
            {TRAIN.map((v, i) => (
              <g key={i}>
                <rect x={70 + i * 46} y={10} width={42} height={20} rx={4} fill={NAVY_CELL} stroke={v === null ? ERROR : GOLD} strokeDasharray={v === null ? "4 3" : undefined} />
                <text x={91 + i * 46} y={25} textAnchor="middle" fontSize={12} fill={v === null ? ERROR : TEXT}>{fmt(v)}</text>
              </g>
            ))}
            <text x={180} y={56} textAnchor="middle" fontSize={12} fill={GOLD}>1. fit: median(train, ignoring NaN) = {fit.fitted}</text>
            <text x={180} y={80} textAnchor="middle" fontSize={12} fill={GOLD}>2. apply {fit.fitted} to both splits</text>
            <text x={20} y={112} fontSize={12} fill={MUTED}>train</text>
            {fit.train.map((v, i) => (
              <g key={i}>
                <rect x={70 + i * 46} y={100} width={42} height={20} rx={4} fill={TRAIN[i] === null ? GOLD : NAVY_CELL} stroke={GOLD} />
                <text x={91 + i * 46} y={115} textAnchor="middle" fontSize={12} fill={TRAIN[i] === null ? "hsl(222 47% 11%)" : TEXT}>{fmt(v)}</text>
              </g>
            ))}
            <text x={20} y={146} fontSize={12} fill={MUTED}>test</text>
            {fit.test.map((v, i) => (
              <g key={i}>
                <rect x={70 + i * 46} y={134} width={42} height={20} rx={4} fill={TEST[i] === null ? GOLD : NAVY_CELL} stroke={LINE} />
                <text x={91 + i * 46} y={149} textAnchor="middle" fontSize={12} fill={TEST[i] === null ? "hsl(222 47% 11%)" : TEXT}>{fmt(v)}</text>
              </g>
            ))}
            <text x={180} y={182} textAnchor="middle" fontSize={12} fill={MUTED}>test values never influence the fitted {fit.fitted}</text>
          </g>
        )}
      </svg>
    </VisualFrame>
  );
};

export default MissingnessPatterns;
