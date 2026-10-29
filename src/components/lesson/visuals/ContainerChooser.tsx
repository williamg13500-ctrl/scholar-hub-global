import { useState } from "react";
import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, NAVY_CELL, TEXT, MUTED } from "./useVisualSteps";
import { COMP_FILTERS, COMP_TRANSFORMS, buildComprehension, COMP_DATA, type CompFilter, type CompTransform } from "./logic";

const ITEMS = ["red", "blue", "green", "gold", "teal", "grey"];
const TARGET = "teal";
const TARGET_I = ITEMS.indexOf(TARGET);

const STEPS: VisualStep[] = [
  { label: "Three containers", explanation: "A list keeps order, a dict maps keys to values, a set keeps unique items." },
  { label: "Finding an item in a list", explanation: "\"teal\" in a list compares items one at a time until a match is found (or the list ends). Press \"Check next item\"." },
  { label: "Finding a key in a dict or set", explanation: "A dict or set hashes the key to find where it would be stored, so on average it does not scan the other items. This is a conceptual picture." },
  { label: "Build a comprehension", explanation: "Choose a filter and a transform; the result list updates using fixed rules." },
];

const ContainerChooser = () => {
  const { step, setStep, replay, reduce } = useVisualSteps(STEPS.length);
  const [scan, setScan] = useState(0);
  const [f, setF] = useState<CompFilter>("gt20");
  const [t, setT] = useState<CompTransform>("double");
  const shownScan = reduce && step === 1 && scan === 0 ? TARGET_I : scan;
  const found = shownScan >= TARGET_I;
  const result = buildComprehension(f, t);

  const controls =
    step === 1 ? (
      <>
        <button type="button" className="btn-primary" onClick={() => setScan(Math.min(TARGET_I, shownScan + 1))} disabled={found}>
          Check next item
        </button>
        <button type="button" className="btn-ghost" onClick={() => setScan(0)}>Restart scan</button>
      </>
    ) : step === 3 ? (
      <div className="w-full space-y-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter">
          {(Object.keys(COMP_FILTERS) as CompFilter[]).map((k) => (
            <button key={k} type="button" aria-pressed={f === k} className={f === k ? "btn-primary" : "btn-ghost"} onClick={() => setF(k)}>
              <code>{k === "none" ? "no filter" : COMP_FILTERS[k].code.trim()}</code>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Transform">
          {(Object.keys(COMP_TRANSFORMS) as CompTransform[]).map((k) => (
            <button key={k} type="button" aria-pressed={t === k} className={t === k ? "btn-primary" : "btn-ghost"} onClick={() => setT(k)}>
              <code>{COMP_TRANSFORMS[k].code}</code>
            </button>
          ))}
        </div>
      </div>
    ) : null;

  return (
    <VisualFrame
      title="Choosing a container"
      caption="List, dict or set — and how a list comprehension filters then transforms."
      altText={`A list keeps order and allows duplicates, a dict maps unique keys to values, a set holds unique items. To find "teal" in the list ${ITEMS.join(", ")}, items are compared in turn until the fifth matches. A dict or set hashes the key to locate it, typically without scanning other items. This is a conceptual picture, not a timing measurement. The comprehension builder applies a chosen filter and transform to ${COMP_DATA.join(", ")}; the current choice [${COMP_TRANSFORMS[t].code} for x in data${COMP_FILTERS[f].code}] gives [${buildComprehension(f, t).join(", ")}].`}
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={() => {
        setScan(0);
        replay();
      }}
      controls={controls}
      note={step === 1 || step === 2 ? <p>Conceptual picture only — not a measured timing.</p> : null}
      minHeight={190}
    >
      <svg viewBox="0 0 360 180" width={360} aria-hidden="true">
        {step === 0 &&
          [
            ["list", "[3, 1, 3]", "ordered, duplicates OK"],
            ["dict", '{"a": 1}', "unique key → value"],
            ["set", "{1, 3}", "unique items"],
          ].map(([n, ex, d], i) => (
            <g key={n}>
              <rect x={6 + i * 118} y={30} width={110} height={110} rx={10} fill={NAVY_CELL} stroke={GOLD} />
              <text x={61 + i * 118} y={60} textAnchor="middle" fontSize={16} fill={GOLD}>{n}</text>
              <text x={61 + i * 118} y={90} textAnchor="middle" fontSize={13} fill={TEXT}>{ex}</text>
              <text x={61 + i * 118} y={120} textAnchor="middle" fontSize={12} fill={MUTED}>{d}</text>
            </g>
          ))}
        {(step === 1 || step === 2) &&
          ITEMS.map((it, i) => {
            const hi = step === 1 ? i <= shownScan : i === TARGET_I;
            const isT = i === TARGET_I && (step === 2 || found);
            return (
              <g key={it}>
                <rect x={6 + i * 59} y={60} width={54} height={40} rx={6} fill={isT ? GOLD : NAVY_CELL} stroke={hi ? GOLD : LINE} strokeWidth={hi ? 2 : 1} />
                <text x={33 + i * 59} y={85} textAnchor="middle" fontSize={12} fill={isT ? "hsl(222 47% 11%)" : TEXT}>{it}</text>
              </g>
            );
          })}
        {step === 1 && (
          <text x={180} y={140} textAnchor="middle" fontSize={13} fill={found ? GOLD : MUTED}>
            {found ? `found after ${TARGET_I + 1} checks` : `checks so far: ${shownScan + 1}`}
          </text>
        )}
        {step === 2 && (
          <g>
            <text x={180} y={40} textAnchor="middle" fontSize={13} fill={TEXT}>hash("teal") → location</text>
            <path d={`M180 46 L${33 + TARGET_I * 59} 58`} stroke={GOLD} strokeWidth={2} fill="none" />
            <text x={180} y={140} textAnchor="middle" fontSize={13} fill={GOLD}>hash lookup, no scan</text>
          </g>
        )}
        {step === 3 && (
          <g>
            <text x={180} y={50} textAnchor="middle" fontSize={13} fill={TEXT}>
              [{COMP_TRANSFORMS[t].code} for x in data{COMP_FILTERS[f].code}]
            </text>
            <text x={180} y={85} textAnchor="middle" fontSize={12} fill={MUTED}>data = [{COMP_DATA.join(", ")}]</text>
            <text x={180} y={125} textAnchor="middle" fontSize={16} fill={GOLD}>→ [{result.join(", ")}]</text>
          </g>
        )}
      </svg>
    </VisualFrame>
  );
};

export default ContainerChooser;
