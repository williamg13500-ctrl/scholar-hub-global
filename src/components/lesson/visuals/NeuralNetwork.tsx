import VisualFrame, { type VisualStep } from "./VisualFrame";
import { useVisualSteps, GOLD, LINE, NAVY_CELL, TEXT, MUTED } from "./useVisualSteps";

/** Figure: a 2–3–1 feed-forward network, forward pass and backpropagation by the chain rule. Scholars-authored. */
const STEPS: VisualStep[] = [
  { label: "Architecture", explanation: "Two inputs, one hidden layer of three ReLU units, one sigmoid output. Parameters: 2×3 weights W + 3 biases b, then 3 weights v + 1 bias c — 13 in total." },
  { label: "Hidden layer", explanation: "Each hidden unit computes a_j = Σ_i w_ij·x_i + b_j, then h_j = ReLU(a_j) = max(0, a_j)." },
  { label: "Output and loss", explanation: "z = Σ_j v_j·h_j + c and ŷ = σ(z). With binary cross-entropy L = −[y·log ŷ + (1−y)·log(1−ŷ)]." },
  { label: "Backward: output weights", explanation: "For sigmoid with cross-entropy, ∂L/∂z = ŷ − y. By the chain rule ∂L/∂v_j = (ŷ − y)·h_j and ∂L/∂c = ŷ − y." },
  { label: "Backward: hidden weights", explanation: "∂L/∂w_ij = (ŷ − y)·v_j·ReLU′(a_j)·x_i, where ReLU′(a_j) is 1 if a_j > 0 and 0 otherwise. Units with a_j ≤ 0 pass no gradient." },
];

const IN = [{ x: 50, y: 75, l: "x₁" }, { x: 50, y: 155, l: "x₂" }];
const HID = [{ x: 180, y: 50, l: "h₁" }, { x: 180, y: 115, l: "h₂" }, { x: 180, y: 180, l: "h₃" }];
const OUT = { x: 300, y: 115, l: "ŷ" };

const NeuralNetwork = () => {
  const { step, setStep, replay } = useVisualSteps(STEPS.length);
  const forwardIn = step === 1 || step === 4;
  const forwardOut = step === 2 || step === 3;
  const back = step >= 3;
  const edge = (on: boolean, backward: boolean) => ({ stroke: on ? (backward ? GOLD : TEXT) : LINE, strokeWidth: on ? 2 : 1, strokeDasharray: backward && on ? "5 4" : undefined });
  return (
    <VisualFrame
      title="A small neural network and backpropagation"
      caption="Fig. — Scholars University teaching diagram. Forward pass computes a prediction; the backward pass applies the chain rule layer by layer."
      altText="Two input nodes x1 and x2 connect to three hidden ReLU units h1, h2, h3 through weights w, and the hidden units connect to one sigmoid output y-hat through weights v. The network has 13 parameters. Forward: a_j equals the weighted sum of inputs plus bias, h_j equals max of 0 and a_j, z equals the weighted sum of hidden values plus c, y-hat equals sigmoid of z. Backward with binary cross-entropy: dL/dz equals y-hat minus y; dL/dv_j equals (y-hat minus y) times h_j; dL/dw_ij equals (y-hat minus y) times v_j times ReLU-derivative of a_j times x_i."
      steps={STEPS}
      step={step}
      onStepChange={setStep}
      onReplay={replay}
      minHeight={240}
    >
      <svg viewBox="0 0 360 240" width={360} aria-hidden="true">
        {IN.map((i) => HID.map((h) => (
          <line key={`${i.l}${h.l}`} x1={i.x + 18} y1={i.y} x2={h.x - 18} y2={h.y} {...edge(forwardIn || step === 4, step === 4)} />
        )))}
        {HID.map((h) => (
          <line key={`o${h.l}`} x1={h.x + 18} y1={h.y} x2={OUT.x - 18} y2={OUT.y} {...edge(forwardOut || back, back)} />
        ))}
        {[...IN, ...HID, OUT].map((n) => (
          <g key={n.l}>
            <circle cx={n.x} cy={n.y} r={18} fill={NAVY_CELL} stroke={n === OUT ? GOLD : LINE} strokeWidth={1.5} />
            <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize={14} fill={TEXT}>{n.l}</text>
          </g>
        ))}
        <text x={50} y={225} textAnchor="middle" fontSize={12} fill={MUTED}>input</text>
        <text x={180} y={225} textAnchor="middle" fontSize={12} fill={MUTED}>hidden · ReLU</text>
        <text x={300} y={225} textAnchor="middle" fontSize={12} fill={MUTED}>output · σ</text>
        <text x={115} y={22} textAnchor="middle" fontSize={12} fill={step === 4 ? GOLD : MUTED}>W (2×3)</text>
        <text x={245} y={22} textAnchor="middle" fontSize={12} fill={step === 3 ? GOLD : MUTED}>v (3×1)</text>
        {back && <text x={340} y={120} textAnchor="end" fontSize={12} fill={GOLD} transform="translate(0 40)">ŷ − y</text>}
      </svg>
    </VisualFrame>
  );
};

export default NeuralNetwork;
