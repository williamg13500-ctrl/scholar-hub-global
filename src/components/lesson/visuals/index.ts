import { lazy, type ComponentType, type LazyExoticComponent } from "react";

/** Each visual is code-split: only visuals a lesson actually uses are downloaded. */
export type LessonVisualComponent = LazyExoticComponent<ComponentType>;

export const visualRegistry = {
  "array-shapes": lazy(() => import("./ArrayShapes")),
  "slicing-masks": lazy(() => import("./SlicingMasks")),
  broadcasting: lazy(() => import("./Broadcasting")),
  "type-cards": lazy(() => import("./TypeCards")),
  "container-chooser": lazy(() => import("./ContainerChooser")),
  "function-box": lazy(() => import("./FunctionBox")),
  "traceback-reader": lazy(() => import("./TracebackReader")),
  "dataframe-anatomy": lazy(() => import("./DataFrameAnatomy")),
  "split-apply-combine": lazy(() => import("./SplitApplyCombine")),
  "missingness-patterns": lazy(() => import("./MissingnessPatterns")),
  "chart-chooser": lazy(() => import("./ChartChooser")),
  "neural-network": lazy(() => import("./NeuralNetwork")),
  "processor-cycle": lazy(() => import("./ProcessorCycle")),
  "normal-distribution": lazy(() => import("./NormalDistribution")),
} as const satisfies Record<string, LessonVisualComponent>;

export type VisualId = keyof typeof visualRegistry;

/** Returns the visual for an ID, or undefined for unknown IDs (never throws). */
export function getVisual(id: string | null | undefined): LessonVisualComponent | undefined {
  if (typeof id !== "string") return undefined;
  const key = id.trim();
  return Object.prototype.hasOwnProperty.call(visualRegistry, key)
    ? visualRegistry[key as VisualId]
    : undefined;
}
