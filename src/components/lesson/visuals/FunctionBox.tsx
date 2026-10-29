import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, NAVY_CELL, TEXT, MUTED, ERROR } from "./useVisualSteps";

const STEPS: VisualStep[] = [
  { label: "Input → function → output", explanation: "A function takes arguments, runs its body and returns a value." },
  { label: "Trap, first call", explanation: "def add(item, bucket=[]): the default list is created once, when the function is defined. add(1) returns [1]." },
  { label: "Trap, second call", explanation: "add(2) reuses the same list, so it returns [1, 2] — the earlier call leaked in." },
  { label: "The fix: default to None", explanation: "def add(item, bucket=None): create a new list inside when bucket is None. add(1) → [1], add(2) → [2]." },
];

const Box = ({ x, y, w, label, sub, stroke = LINE }: { x: number; y: number; w: number; label: string; sub?: string; stroke?: string }) => (
  <g>
    <rect x={x} y={y} width={w} height={50} rx={8} fill={NAVY_CELL} stroke={stroke} strokeWidth={1.5} />
    <text x={x + w / 2} y={y + (sub ? 22 : 30)} textAnchor="middle" fontSize={13} fill={TEXT}>{label}</text>
    {sub && <text x={x + w / 2} y={y + 40} textAnchor="middle" fontSize={12} fill={MUTED}>{sub}</text>}
  </g>
);

const FunctionBox = () => {
  const { step, setStep, replay } = useVisualSteps(STEPS.length);
  const shared = step === 1 ? "[1]" : "[1, 2]";
  return (
    <VisualFrame
      title="Functions and the mutable default trap"
      caption="What goes in, what comes out — and why a list default is shared between calls."
      altText="Arguments flow into a function box, which returns an output. With def add(item, bucket=[]), the same list is reused: add(1) returns [1], then add(2) returns [1, 2]. With bucket=None and a new list created inside, add(1) returns [1] and add(2) returns [2]."
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={replay}
      minHeight={190}
    >
      <svg viewBox="0 0 360 180" width={360} aria-hidden="true">
        <defs>
          <marker id="fb-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L10 5 L0 10z" fill={GOLD} />
          </marker>
        </defs>
        {step === 0 && (
          <g>
            <Box x={6} y={60} w={90} label="arguments" sub="(item)" />
            <Box x={130} y={60} w={100} label="function" sub="body runs" stroke={GOLD} />
            <Box x={264} y={60} w={90} label="return" sub="value" />
            <path d="M96 85 H126" stroke={GOLD} strokeWidth={2} markerEnd="url(#fb-arrow)" />
            <path d="M230 85 H260" stroke={GOLD} strokeWidth={2} markerEnd="url(#fb-arrow)" />
          </g>
        )}
        {(step === 1 || step === 2) && (
          <g>
            <text x={180} y={16} textAnchor="middle" fontSize={13} fill={TEXT}>def add(item, bucket=[]):</text>
            <text x={180} y={34} textAnchor="middle" fontSize={12} fill={MUTED}>bucket.append(item); return bucket</text>
            <Box x={10} y={50} w={110} label="add(1)" sub="→ [1]" />
            {step === 2 && <Box x={10} y={115} w={110} label="add(2)" sub="→ [1, 2]" stroke={ERROR} />}
            <rect x={220} y={70} width={130} height={60} rx={10} fill={NAVY_CELL} stroke={ERROR} strokeWidth={2} />
            <text x={285} y={95} textAnchor="middle" fontSize={12} fill={MUTED}>one shared list</text>
            <text x={285} y={117} textAnchor="middle" fontSize={15} fill={ERROR}>{shared}</text>
            <path d="M120 75 L216 95" stroke={LINE} strokeWidth={1.5} markerEnd="url(#fb-arrow)" />
            {step === 2 && <path d="M120 140 L216 110" stroke={ERROR} strokeWidth={1.5} markerEnd="url(#fb-arrow)" />}
          </g>
        )}
        {step === 3 && (
          <g>
            <text x={180} y={24} textAnchor="middle" fontSize={13} fill={TEXT}>def add(item, bucket=None)</text>
            <text x={180} y={44} textAnchor="middle" fontSize={12} fill={MUTED}>if bucket is None: bucket = []</text>
            <Box x={20} y={70} w={140} label="add(1)" sub="new list → [1]" stroke={GOLD} />
            <Box x={200} y={70} w={140} label="add(2)" sub="new list → [2]" stroke={GOLD} />
            <text x={180} y={160} textAnchor="middle" fontSize={12} fill={GOLD}>each call gets its own list</text>
          </g>
        )}
      </svg>
    </VisualFrame>
  );
};

export default FunctionBox;
