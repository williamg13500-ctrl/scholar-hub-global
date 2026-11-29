import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, NAVY_CELL, TEXT, MUTED } from "./useVisualSteps";

/** Figure: simplified processor and the instruction cycle, linked to vectorised code. Scholars-authored. */
const STEPS: VisualStep[] = [
  { label: "Fetch", explanation: "The control unit reads the next instruction from memory (usually via the cache) at the address held in the program counter, then advances the counter." },
  { label: "Decode", explanation: "The control unit works out which operation is requested and which registers or memory locations hold its operands." },
  { label: "Execute", explanation: "The arithmetic logic unit (ALU) performs the operation, for example adding two register values." },
  { label: "Write back", explanation: "The result is stored in a register or written to memory. Real processors overlap these stages for many instructions at once (pipelining)." },
  { label: "Vector (SIMD) unit", explanation: "One SIMD instruction can apply the same operation to several values at once — four lanes here. Most of NumPy's speed-up over a Python loop comes from running the loop in compiled code; some operations also use SIMD." },
];

const Unit = ({ x, y, w, h, label, sub, on }: { x: number; y: number; w: number; h: number; label: string; sub?: string; on: boolean }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={3} fill={NAVY_CELL} stroke={on ? GOLD : LINE} strokeWidth={on ? 2 : 1.2} />
    <text x={x + w / 2} y={y + h / 2 + (sub ? -3 : 5)} textAnchor="middle" fontSize={13} fill={TEXT}>{label}</text>
    {sub && <text x={x + w / 2} y={y + h / 2 + 14} textAnchor="middle" fontSize={12} fill={MUTED}>{sub}</text>}
  </g>
);

const ProcessorCycle = () => {
  const { step, setStep, replay } = useVisualSteps(STEPS.length);
  return (
    <VisualFrame
      title="Inside a processor: the instruction cycle"
      caption="Fig. — Scholars University teaching diagram. A simplified CPU; real designs add pipelines, multiple cores and several cache levels."
      altText="A processor contains a control unit with a program counter, a register file, an arithmetic logic unit and a vector SIMD unit, connected to a cache and, through a bus, to main memory. Each instruction is fetched from memory, decoded by the control unit, executed by the ALU and its result written back to a register or memory. A SIMD unit applies one operation to four values at once, which is one reason vectorised array code can be faster, although most of NumPy's gain comes from running loops in compiled code."
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={replay}
      minHeight={250}
    >
      <svg viewBox="0 0 360 250" width={360} aria-hidden="true">
        <rect x={8} y={8} width={232} height={234} fill="none" stroke={LINE} strokeDasharray="4 3" />
        <text x={16} y={24} fontSize={12} fill={MUTED}>CPU core</text>
        <Unit x={20} y={34} w={100} h={56} label="Control unit" sub="PC · decoder" on={step === 0 || step === 1} />
        <Unit x={130} y={34} w={100} h={56} label="Registers" sub="r1 r2 r3" on={step === 1 || step === 3} />
        <Unit x={20} y={102} w={100} h={56} label="ALU" sub="r3 = r1 + r2" on={step === 2} />
        <Unit x={130} y={102} w={100} h={56} label="Cache" sub="fast, small" on={step === 0 || step === 3} />
        <rect x={20} y={170} width={210} height={62} rx={3} fill={NAVY_CELL} stroke={step === 4 ? GOLD : LINE} strokeWidth={step === 4 ? 2 : 1.2} />
        <text x={125} y={186} textAnchor="middle" fontSize={12} fill={TEXT}>SIMD unit · one instruction, 4 lanes</text>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={32 + i * 49} y={194} width={42} height={30} fill="none" stroke={step === 4 ? GOLD : LINE} />
            <text x={53 + i * 49} y={214} textAnchor="middle" fontSize={12} fill={step === 4 ? GOLD : MUTED}>a{i}+b{i}</text>
          </g>
        ))}
        <line x1={240} y1={130} x2={270} y2={130} stroke={step === 0 || step === 3 ? GOLD : LINE} strokeWidth={2} />
        <text x={255} y={122} textAnchor="middle" fontSize={12} fill={MUTED}>bus</text>
        <Unit x={270} y={60} w={80} h={140} label="Memory" sub="RAM" on={step === 0 || step === 3} />
      </svg>
    </VisualFrame>
  );
};

export default ProcessorCycle;
