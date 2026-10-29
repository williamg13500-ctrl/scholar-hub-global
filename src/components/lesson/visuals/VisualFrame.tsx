import { useId, type KeyboardEvent, type ReactNode } from "react";

export interface VisualStep {
  label: string;
  explanation: string;
}

interface VisualFrameProps {
  title: string;
  caption: string;
  altText: string;
  steps: VisualStep[];
  step: number;
  onStepChange: (step: number) => void;
  onReplay: () => void;
  /** Extra interactive controls (toggles, selectors) rendered outside the role="img" diagram. */
  controls?: ReactNode;
  /** Minimum diagram height in px, reserved to avoid layout shift. */
  minHeight?: number;
  children: ReactNode;
}

/**
 * Shared accessible wrapper for lesson visuals. The diagram alone carries role="img";
 * controls and the text alternative live outside it so semantics never conflict.
 */
const VisualFrame = ({
  title,
  caption,
  altText,
  steps,
  step,
  onStepChange,
  onReplay,
  controls,
  minHeight = 220,
  children,
}: VisualFrameProps) => {
  const id = useId();
  const titleId = `${id}-title`;
  const descId = `${id}-desc`;
  const current = steps[step];
  const last = steps.length - 1;

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).tagName === "INPUT") return;
    if (e.key === "ArrowRight" && step < last) {
      e.preventDefault();
      onStepChange(step + 1);
    } else if (e.key === "ArrowLeft" && step > 0) {
      e.preventDefault();
      onStepChange(step - 1);
    }
  };

  return (
    <section
      aria-labelledby={titleId}
      onKeyDown={onKeyDown}
      className="not-prose my-6 rounded-2xl border border-border/60 bg-card/40 p-4 sm:p-5"
    >
      <h3 id={titleId} className="font-display text-base font-bold text-foreground">
        <span className="text-gold">Visual · </span>
        {title}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">{caption}</p>

      {controls && <div className="mt-4 flex flex-wrap gap-2">{controls}</div>}

      <div
        role="img"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="mt-4 flex w-full items-center justify-center overflow-hidden"
        style={{ minHeight }}
      >
        {children}
      </div>

      <p aria-live="polite" className="mt-3 min-h-[3rem] text-sm text-foreground">
        <span className="font-semibold text-gold">
          Step {step + 1} of {steps.length}: {current?.label}.
        </span>{" "}
        {current?.explanation}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn-ghost" onClick={() => onStepChange(step - 1)} disabled={step === 0}>
          Back
        </button>
        <button type="button" className="btn-primary" onClick={() => onStepChange(step + 1)} disabled={step === last}>
          Next
        </button>
        <button type="button" className="btn-ghost" onClick={onReplay}>
          Replay
        </button>
      </div>

      <details className="mt-3 text-sm text-muted-foreground">
        <summary className="cursor-pointer rounded font-semibold text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
          Text description
        </summary>
        <p id={descId} className="mt-2">{altText}</p>
      </details>
    </section>
  );
};

export default VisualFrame;
