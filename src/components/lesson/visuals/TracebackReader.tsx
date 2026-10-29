import { useState } from "react";
import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, NAVY_CELL, TEXT, MUTED, LINE } from "./useVisualSteps";

const LINES = [
  { text: "Traceback (most recent call last):", order: 0, note: "Header. The calls below run oldest (top) to newest (bottom)." },
  { text: '  File "clean.py", line 12, in <module>', order: 3, note: "Read third: where your script started the chain — line 12." },
  { text: "    mean(values)", order: 3, note: "The call on line 12 that led into mean()." },
  { text: '  File "clean.py", line 6, in mean', order: 2, note: "Read second: the line inside mean() that actually failed." },
  { text: "    return sum(values) / len(values)", order: 2, note: "The failing expression: len(values) was 0." },
  { text: "ZeroDivisionError: division by zero", order: 1, note: "Read first: the exception type and message." },
];

const MATCH = [
  { code: '1 + "2"', msg: "unsupported operand type(s) for +: 'int' and 'str'", type: "TypeError", why: "Mixed types, often numbers read from a CSV as strings." },
  { code: 'float("n/a")', msg: "could not convert string to float: 'n/a'", type: "ValueError", why: "Right type (a string), but a value float() cannot parse." },
  { code: '{"temp": 21}["temperature"]', msg: "'temperature'", type: "KeyError", why: "A key or column name that does not exist." },
  { code: "total / len([])", msg: "division by zero", type: "ZeroDivisionError", why: "Dividing by zero, e.g. by the length of an empty group." },
];

const STEPS: VisualStep[] = [
  { label: "Start at the bottom", explanation: "The last line names the exception type and message." },
  { label: "Find the line that raised it", explanation: "Just above: the file, line number and code that failed." },
  { label: "Trace how you got there", explanation: "Higher frames show the calls that led to the failure. Select any line for its meaning." },
  { label: "Match the exception", explanation: "Pick an error message to see which exception it belongs to and what it usually means." },
];

const STEP_LINE = [5, 4, 1];

const TracebackReader = () => {
  const { step, setStep, replay } = useVisualSteps(STEPS.length);
  const [picked, setPicked] = useState<number | null>(null);
  const [m, setM] = useState(0);
  const sel = picked ?? STEP_LINE[Math.min(step, 2)];

  const controls =
    step < 3 ? (
      <ol className="w-full space-y-1" aria-label="Traceback lines — select one to explain it">
        {LINES.map((l, i) => (
          <li key={i}>
            <button
              type="button"
              aria-pressed={sel === i}
              onClick={() => setPicked(i)}
              className={`w-full overflow-x-auto whitespace-pre rounded-md border px-2 py-1 text-left font-mono text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${sel === i ? "border-primary bg-primary/10 text-foreground" : "border-border/50 text-muted-foreground"}`}
            >
              {l.text}
            </button>
          </li>
        ))}
      </ol>
    ) : (
      <div className="flex w-full flex-col gap-2" role="group" aria-label="Error messages">
        {MATCH.map((x, i) => (
          <button key={x.type} type="button" aria-pressed={m === i} className={`${m === i ? "btn-primary" : "btn-ghost"} justify-start text-left`} onClick={() => setM(i)}>
            <code className="whitespace-normal break-words">{x.code}  →  {x.msg}</code>
          </button>
        ))}
      </div>
    );

  const line = LINES[sel];
  return (
    <VisualFrame
      title="Reading a traceback"
      caption="Read bottom-up: exception, failing line, then how you got there."
      altText={`A traceback for a ZeroDivisionError. Read the last line first: ZeroDivisionError, division by zero. Then line 6 in mean, return sum(values) / len(values). Then line 12 in the module, which called mean(values). Matcher: 1 + "2" raises TypeError: unsupported operand type(s) for +: 'int' and 'str'. float("n/a") raises ValueError: could not convert string to float: 'n/a'. Looking up a missing key raises KeyError: 'temperature'. Dividing by zero raises ZeroDivisionError: division by zero.`}
      steps={STEPS}
      step={step}
      onStepChange={(n) => {
        setPicked(null);
        setStep(n);
      }}
      onReplay={() => {
        setPicked(null);
        replay();
      }}
      controls={controls}
      minHeight={130}
    >
      <svg viewBox="0 0 360 120" width={360} aria-hidden="true">
        <rect x={6} y={10} width={348} height={100} rx={10} fill={NAVY_CELL} stroke={step < 3 ? GOLD : LINE} />
        {step < 3 ? (
          <g>
            <text x={20} y={38} fontSize={13} fill={GOLD}>{line.order ? `Read order: ${line.order}` : "Header"}</text>
            <foreignObject x={20} y={46} width={320} height={60}>
              <p style={{ color: TEXT, fontSize: 13, lineHeight: 1.35, margin: 0 }}>{line.note}</p>
            </foreignObject>
          </g>
        ) : (
          <g>
            <text x={180} y={50} textAnchor="middle" fontSize={18} fill={GOLD}>{MATCH[m].type}</text>
            <text x={180} y={82} textAnchor="middle" fontSize={12} fill={MUTED}>{MATCH[m].why}</text>
          </g>
        )}
      </svg>
    </VisualFrame>
  );
};

export default TracebackReader;
