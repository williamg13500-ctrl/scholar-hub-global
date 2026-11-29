import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, TEXT, MUTED } from "./useVisualSteps";
import { normalPdf } from "./logic";

/** Figure: the normal distribution, the 68–95–99.7 rule and the standard error. Scholars-authored. */
const STEPS: VisualStep[] = [
  { label: "Density, not probability", explanation: "The curve is a probability density with mean μ and standard deviation σ. Probabilities are areas under it; the total area is 1." },
  { label: "Within one σ", explanation: "About 68.27% of the area lies between μ − σ and μ + σ." },
  { label: "Within two σ", explanation: "About 95.45% lies within μ ± 2σ (the familiar 95% interval uses ±1.96σ)." },
  { label: "Within three σ", explanation: "About 99.73% lies within μ ± 3σ. These figures hold for a normal distribution, not for every dataset." },
  { label: "Means of samples", explanation: "For independent observations with standard deviation σ, the sample mean has standard error σ/√n — quadrupling n halves the spread of the mean." },
];

const W = 360, H = 200, BASE = 160, X0 = 20, X1 = 340;
const toX = (z: number) => X0 + ((z + 3.5) / 7) * (X1 - X0);
const scale = (BASE - 20) / normalPdf(0);
/** Points of a normal density with standard deviation sd (in σ units), drawn at true relative height × k. */
const curve = (from: number, to: number, sd = 1, k = 1) => {
  const pts: string[] = [];
  for (let z = from; z <= to + 1e-9; z += 0.05) pts.push(`${toX(z).toFixed(1)},${(BASE - (normalPdf(z / sd) / sd) * scale * k).toFixed(1)}`);
  return pts;
};
const area = (k: number) => `M${toX(-k)},${BASE} L${curve(-k, k).join(" L")} L${toX(k)},${BASE} Z`;

const NormalDistribution = () => {
  const { step, setStep, replay } = useVisualSteps(STEPS.length);
  const k = step >= 1 && step <= 3 ? step : 0;
  return (
    <VisualFrame
      title="The normal distribution and the 68–95–99.7 rule"
      caption="Fig. — Scholars University teaching diagram, computed from the standard normal density."
      altText="A bell-shaped normal density curve centred on the mean mu, with ticks at mu plus and minus one, two and three standard deviations. About 68.27 percent of the area lies within one standard deviation, 95.45 percent within two and 99.73 percent within three. A narrower curve shows the distribution of a sample mean, whose standard deviation, the standard error, is sigma divided by the square root of n."
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={replay}
      minHeight={H}
    >
      <svg viewBox={`0 0 ${W} ${H}`} width={W} aria-hidden="true">
        {k > 0 && <path d={area(k)} fill={GOLD} fillOpacity={0.25} stroke="none" />}
        <polyline points={curve(-3.5, 3.5, 1, step === 4 ? 0.5 : 1).join(" ")} fill="none" stroke={TEXT} strokeWidth={2} />
        {step === 4 && <polyline points={curve(-1.75, 1.75, 0.5, 0.5).join(" ")} fill="none" stroke={GOLD} strokeWidth={2} strokeDasharray="5 3" />}
        <line x1={X0} y1={BASE} x2={X1} y2={BASE} stroke={LINE} />
        {[-3, -2, -1, 0, 1, 2, 3].map((z) => (
          <g key={z}>
            <line x1={toX(z)} y1={BASE} x2={toX(z)} y2={BASE + 5} stroke={LINE} />
            <text x={toX(z)} y={BASE + 19} textAnchor="middle" fontSize={12} fill={MUTED}>{z === 0 ? "μ" : `${z > 0 ? "+" : "−"}${Math.abs(z)}σ`}</text>
          </g>
        ))}
        {k > 0 && <text x={toX(0)} y={BASE - 40} textAnchor="middle" fontSize={14} fill={TEXT}>{["", "68.27%", "95.45%", "99.73%"][k]}</text>}
        {step === 4 && <text x={toX(1.3)} y={40} fontSize={12} fill={GOLD}>sample mean, n = 4: SE = σ/2</text>}
      </svg>
    </VisualFrame>
  );
};

export default NormalDistribution;
