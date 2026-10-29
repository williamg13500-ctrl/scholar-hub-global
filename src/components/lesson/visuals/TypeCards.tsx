import { useState } from "react";
import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, NAVY_CELL, TEXT, MUTED, ERROR } from "./useVisualSteps";
import { TYPE_QUIZ, checkTypeAnswer, isClose } from "./logic";

const CARDS = [
  { v: "3", t: "int", d: "whole number" },
  { v: '"3"', t: "str", d: "text" },
  { v: "3.0", t: "float", d: "decimal number" },
  { v: "True", t: "bool", d: "True / False" },
];

const STEPS: VisualStep[] = [
  { label: "Same-looking values, different types", explanation: "3, \"3\", 3.0 and True look alike but Python treats each type differently." },
  { label: "Predict the result", explanation: "Pick an expression, then choose what Python returns. Feedback appears straight away." },
  { label: "Floats are approximate", explanation: "0.1, 0.2 and 0.3 cannot be stored exactly as binary floats, so their sum may differ slightly from 0.3. Compare floats with a tolerance such as math.isclose, not ==." },
];

const sum = 0.1 + 0.2;

const TypeCards = () => {
  const { step, setStep, replay } = useVisualSteps(STEPS.length);
  const [q, setQ] = useState(0);
  const [picked, setPicked] = useState<Record<number, string>>({});
  const item = TYPE_QUIZ[q];
  const choice = picked[q];
  const ok = choice !== undefined && checkTypeAnswer(q, choice);

  const doReplay = () => {
    setPicked({});
    setQ(0);
    replay();
  };

  const controls =
    step === 1 ? (
      <div className="w-full space-y-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choose an expression">
          {TYPE_QUIZ.map((it, i) => (
            <button key={it.expr} type="button" aria-pressed={q === i} className={q === i ? "btn-primary" : "btn-ghost"} onClick={() => setQ(i)}>
              <code>{it.expr}</code>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={`What does ${item.expr} return?`}>
          {item.options.map((o) => (
            <button key={o} type="button" aria-pressed={choice === o} className={choice === o ? "btn-primary" : "btn-ghost"} onClick={() => setPicked({ ...picked, [q]: o })}>
              <code>{o}</code>
            </button>
          ))}
        </div>
        <p aria-live="polite" className="min-h-[1.5rem] text-sm">
          {choice === undefined ? (
            <span className="text-muted-foreground">Choose an answer for {item.expr}.</span>
          ) : ok ? (
            <span className="text-gold">Correct — {item.why}</span>
          ) : (
            <span className="text-destructive">Not quite. Answer: {item.answer}. {item.why}</span>
          )}
        </p>
      </div>
    ) : null;

  return (
    <VisualFrame
      title="Types at a glance"
      caption="Four values that look similar, a quick prediction quiz, and why floats need a tolerance."
      altText={'Four labelled cards: 3 is an int, \"3\" is a str, 3.0 is a float and True is a bool. Quiz: 7 / 2 returns 3.5 (float), 7 // 2 returns 3 (int), \"3\" * 3 returns \"333\" (str). Finally, 0.1 + 0.2 is stored as a binary approximation; with standard IEEE 754 double-precision floats (used by CPython on common platforms) it prints 0.30000000000000004, so 0.1 + 0.2 == 0.3 is False, while math.isclose(0.1 + 0.2, 0.3) is True.'}
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={doReplay}
      controls={controls}
      minHeight={190}
    >
      <svg viewBox="0 0 360 180" width={360} aria-hidden="true">
        {step === 0 &&
          CARDS.map((c, i) => (
            <g key={c.v}>
              <rect x={8 + i * 88} y={30} width={80} height={110} rx={10} fill={NAVY_CELL} stroke={GOLD} strokeWidth={1.5} />
              <text x={48 + i * 88} y={75} textAnchor="middle" fontSize={20} fill={TEXT}>{c.v}</text>
              <text x={48 + i * 88} y={105} textAnchor="middle" fontSize={14} fill={GOLD}>{c.t}</text>
              <text x={48 + i * 88} y={127} textAnchor="middle" fontSize={12} fill={MUTED}>{c.d}</text>
            </g>
          ))}
        {step === 1 && (
          <g>
            <rect x={40} y={30} width={280} height={60} rx={10} fill={NAVY_CELL} stroke={LINE} />
            <text x={180} y={67} textAnchor="middle" fontSize={20} fill={TEXT}>{item.expr}</text>
            <text x={180} y={120} textAnchor="middle" fontSize={14} fill={choice === undefined ? MUTED : ok ? GOLD : ERROR}>
              {choice === undefined ? "→ ?" : `→ ${item.answer}`}
            </text>
            <text x={180} y={150} textAnchor="middle" fontSize={12} fill={MUTED}>
              {Object.keys(picked).filter((k) => checkTypeAnswer(+k, picked[+k])).length} of {TYPE_QUIZ.length} correct
            </text>
          </g>
        )}
        {step === 2 && (
          <g>
            <text x={180} y={40} textAnchor="middle" fontSize={14} fill={TEXT}>0.1 + 0.2 → {String(sum)}*</text>
            <rect x={20} y={60} width={150} height={60} rx={10} fill={NAVY_CELL} stroke={ERROR} />
            <text x={95} y={86} textAnchor="middle" fontSize={13} fill={TEXT}>0.1 + 0.2 == 0.3</text>
            <text x={95} y={107} textAnchor="middle" fontSize={14} fill={ERROR}>{String(sum === 0.3 ? "True" : "False")}</text>
            <rect x={190} y={60} width={150} height={60} rx={10} fill={NAVY_CELL} stroke={GOLD} />
            <text x={265} y={86} textAnchor="middle" fontSize={12} fill={TEXT}>math.isclose(…, 0.3)</text>
            <text x={265} y={107} textAnchor="middle" fontSize={14} fill={GOLD}>{isClose(sum, 0.3) ? "True" : "False"}</text>
            <text x={180} y={150} textAnchor="middle" fontSize={12} fill={MUTED}>* typical IEEE 754 double result</text>
          </g>
        )}
      </svg>
    </VisualFrame>
  );
};

export default TypeCards;
