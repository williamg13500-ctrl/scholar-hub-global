import { motion } from "framer-motion";
import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, NAVY_CELL, TEXT, MUTED, ERROR } from "./useVisualSteps";
import { groupStats } from "./logic";

/** Synthetic teaching values — not real observations. */
export const SAC_ROWS = [
  { group: "Group A", value: 18 },
  { group: "Group B", value: 33 },
  { group: "Group A", value: 20 },
  { group: "Group C", value: 27 },
  { group: "Group B", value: 35 },
  { group: "Group A", value: 19 },
  { group: "Group B", value: 34 },
  { group: "Group A", value: 21 },
];
/** Only a single-row group is flagged: with n = 1 no spread can be estimated. Not a general threshold. */
export const SAC_MIN = 2;

const COLORS: Record<string, string> = { "Group A": GOLD, "Group B": "hsl(199 89% 60%)", "Group C": "hsl(150 60% 55%)" };

const STEPS: VisualStep[] = [
  { label: "Original rows", explanation: "Eight synthetic rows, each tagged with a group label." },
  { label: "Split", explanation: "groupby(\"group\") separates the rows into one group per label." },
  { label: "Apply", explanation: "Each group is reduced on its own: count and mean, calculated from the rows shown." },
  { label: "Combine", explanation: "The results become one row per group. Read the count next to every mean." },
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
      altText={`Synthetic teaching example, not real observations. Eight rows are split into ${stats.map((s) => `${s.group} (${s.count} rows, mean ${s.mean.toFixed(1)})`).join(", ")}. Each group is reduced to a count and a mean, then combined into one row per group. Group C has a single row, so its mean is one value and says nothing about spread. How many rows are enough depends on the analysis and must be justified.`}
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={replay}
      synthetic
      note={
        step === 3 ? (
          <p>
            <span className="text-destructive" aria-hidden="true">⚠</span> Group C has only one row: its "mean" is a single value. There is no universal minimum group size — the lesson's worked example filters at <code>count &gt;= 30</code>, but any threshold must be justified for your own analysis.
          </p>
        ) : null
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
            {["group", "count", "mean"].map((h, i) => (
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
            <text x={180} y={186} textAnchor="middle" fontSize={12} fill={ERROR}>⚠ n = 1: a single value, no spread</text>
          </g>
        )}
      </svg>
    </VisualFrame>
  );
};

export default SplitApplyCombine;
