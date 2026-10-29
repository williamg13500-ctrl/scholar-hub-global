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
  /** Extra interactive controls rendered outside the role="img" diagram. */
  controls?: ReactNode;
  /** Readable text rendered below the diagram (outside the SVG). */
  note?: ReactNode;
  /** Minimum diagram height in px, reserved to avoid layout shift. */
  minHeight?: number;
  /** Shows a prominent "synthetic teaching example" badge above the diagram. */
  synthetic?: boolean;
  /** Natural diagram width in px. The SVG renders at this width (1:1), so labels keep their size; narrow screens scroll. */
  diagramWidth?: number;
  children: ReactNode;
}

export const DIAGRAM_W = 360;
export const SYNTHETIC_LABEL = "Synthetic teaching example — not real observations";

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
  note,
  synthetic = false,
  minHeight = 220,
  diagramWidth = DIAGRAM_W,
  children,
}: VisualFrameProps) => {
  const id = useId();
  const titleId = `${id}-title`;
  const descId = `${id}-desc`;
  const current = steps[step];
  const last = steps.length - 1;

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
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

      {synthetic && (
        <p className="mt-4 inline-block rounded-md border border-gold/60 px-2 py-1 text-xs font-semibold text-gold">
          {SYNTHETIC_LABEL}
        </p>
      )}

      <div
        tabIndex={0}
        aria-label={`${title} diagram — scrolls sideways on small screens`}
        className="mt-4 overflow-x-auto rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <div
          role="img"
          aria-labelledby={titleId}
          aria-describedby={descId}
          className="mx-auto flex items-center justify-center"
          style={{ minHeight, width: diagramWidth }}
        >
          {children}
        </div>
      </div>
      <p className="mt-1 text-xs text-muted-foreground sm:hidden" aria-hidden="true">
        Swipe sideways to see the whole diagram ⇆
      </p>

      {note && <div className="mt-2 text-sm text-muted-foreground">{note}</div>}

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
