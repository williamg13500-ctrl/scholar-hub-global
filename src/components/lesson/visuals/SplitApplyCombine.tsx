import { motion } from "framer-motion";
import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, NAVY_CELL, TEXT, MUTED, ERROR } from "./useVisualSteps";
import { groupStats } from "./logic";

/** Illustrative toy readings — not real station data. */
export const SAC_ROWS = [
  { group: "Jos", value: 18 },
  { group: "Kano", value: 33 },
  { group: "Jos", value: 20 },
  { group: "Abuja", value: 27 },
  { group: "Kano", value: 35 },
  { group: "Jos", value: 19 },
  { group: "Kano", value: 34 },
  { group: "Jos", value: 21 },
];
/** Toy threshold for this 8-row table; the lesson itself uses 30 for real data. */
export const SAC_MIN = 3;

const COLORS: Record<string, string> = { Jos: GOLD, Kano: "hsl(199 89% 60%)", Abuja: "hsl(150 60% 55%)" };

const STEPS: VisualStep[] = [
  { label: "Original rows", explanation: "Eight illustrative readings, each tagged with a station." },
  { label: "Split", explanation: "groupby(\"station\") separates the rows into one group per station." },
  { label: "Apply", explanation: "Each group is reduced on its own: count and mean." },
  { label: "Combine", explanation: "The results become one row per group. Always read the count next to the mean." },
];

const SplitApplyCombine = () => {
  const { step, setStep, replay, reduce, runKey } = useVisualSteps(STEPS.length);
  const stats = groupStats(SAC_ROWS, SAC_MIN);
  const groups = stats.map((s) => s.group);
  const anim = (i: number) =>
    reduce ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3, delay: i * 0.04 } };

  return (
    <VisualFrame
      title="Split, apply, combine"
      caption="What groupby does, step by step — with the count kept beside every mean."
      altText={`Eight illustrative readings are split by station into ${stats.map((s) => `${s.group} (${s.count} rows)`).join(", ")}. Each group is reduced to a count and a mean, then combined into one row per station. Abuja has only one row, so its mean is flagged as unreliable.`}
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={replay}
      note={
        step === 3 ? (
          <p>
            <span className="text-destructive">⚠</span> Groups with fewer than {SAC_MIN} rows are flagged in this toy table. The lesson uses 30 for real data. Values are illustrative.
          </p>
        ) : (
          <p>Values are illustrative, not real readings.</p>
        )
      }
      minHeight={200}
    >
      <svg key={runKey + "-" + step} viewBox="0 0 360 200" width={360} aria-hidden="true">
        {step === 0 &&
          SAC_ROWS.map((r, i) => (
            <motion.g key={i} {...anim(i)}>
              <rect x={20 + (i % 4) * 82} y={30 + Math.floor(i / 4) * 60} width={76} height={46} rx={6} fill={NAVY_CELL} stroke={LINE} />
              <text x={58 + (i % 4) * 82} y={50 + Math.floor(i / 4) * 60} textAnchor="middle" fontSize={12} fill={TEXT}>{r.group}</text>
              <text x={58 + (i % 4) * 82} y={67 + Math.floor(i / 4) * 60} textAnchor="middle" fontSize={12} fill={MUTED}>{r.value}</text>
            </motion.g>
          ))}
        {(step === 1 || step === 2) &&
          groups.map((g, gi) => {
            const vals = SAC_ROWS.filter((r) => r.group === g);
            const s = stats[gi];
            return (
              <g key={g}>
                <text x={60 + gi * 120} y={22} textAnchor="middle" fontSize={13} fill={COLORS[g]}>{g}</text>
                {vals.map((v, i) => (
                  <motion.g key={i} {...anim(i + gi)}>
                    <rect x={25 + gi * 120} y={30 + i * 30} width={70} height={24} rx={5} fill={NAVY_CELL} stroke={COLORS[g]} />
                    <text x={60 + gi * 120} y={47 + i * 30} textAnchor="middle" fontSize={12} fill={TEXT}>{v.value}</text>
                  </motion.g>
                ))}
                {step === 2 && (
                  <motion.text {...anim(4)} x={60 + gi * 120} y={168} textAnchor="middle" fontSize={12} fill={s.tooFew ? ERROR : GOLD}>
                    n={s.count}, mean={s.mean.toFixed(1)}
                  </motion.text>
                )}
              </g>
            );
          })}
        {step === 3 && (
          <g>
            {["station", "count", "mean"].map((h, i) => (
              <text key={h} x={80 + i * 100} y={34} textAnchor="middle" fontSize={12} fill={MUTED}>{h}</text>
            ))}
            {stats.map((s, i) => (
              <motion.g key={s.group} {...anim(i)}>
                <rect x={30} y={44 + i * 40} width={300} height={32} rx={6} fill={NAVY_CELL} stroke={s.tooFew ? ERROR : LINE} strokeWidth={s.tooFew ? 2 : 1} />
                <text x={80} y={65 + i * 40} textAnchor="middle" fontSize={13} fill={TEXT}>{s.group}</text>
                <text x={180} y={65 + i * 40} textAnchor="middle" fontSize={13} fill={s.tooFew ? ERROR : TEXT}>{s.count}{s.tooFew ? " ⚠" : ""}</text>
                <text x={280} y={65 + i * 40} textAnchor="middle" fontSize={13} fill={TEXT}>{s.mean.toFixed(1)}</text>
              </motion.g>
            ))}
            <text x={180} y={186} textAnchor="middle" fontSize={12} fill={ERROR}>⚠ too few rows to trust this mean</text>
          </g>
        )}
      </svg>
    </VisualFrame>
  );
};

export default SplitApplyCombine;
