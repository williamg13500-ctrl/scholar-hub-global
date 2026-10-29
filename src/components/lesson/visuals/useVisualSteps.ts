import { useState } from "react";
import { useReducedMotion } from "framer-motion";

/** Step state shared by lesson visuals. Reduced-motion users start on the final state; nothing autoplays. */
export function useVisualSteps(count: number) {
  const reduce = !!useReducedMotion();
  const [step, setStepRaw] = useState(reduce ? count - 1 : 0);
  const [runKey, setRunKey] = useState(0);
  const setStep = (n: number) => setStepRaw(Math.max(0, Math.min(count - 1, n)));
  const replay = () => {
    setStepRaw(0);
    setRunKey((k) => k + 1);
  };
  return { step, setStep, replay, reduce, runKey };
}

export const NAVY = "hsl(222 47% 11%)";
export const NAVY_CELL = "hsl(222 40% 18%)";
export const LINE = "hsl(215 25% 45%)";
export const GOLD = "hsl(43 74% 58%)";
export const TEXT = "hsl(210 40% 96%)";
export const MUTED = "hsl(215 20% 72%)";
export const ERROR = "hsl(0 84% 66%)";
