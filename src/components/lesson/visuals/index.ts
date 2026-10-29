import type { ComponentType } from "react";
import ArrayShapes from "./ArrayShapes";
import SlicingMasks from "./SlicingMasks";
import Broadcasting from "./Broadcasting";

export type LessonVisualComponent = ComponentType<Record<string, never>>;

export const visualRegistry = {
  "array-shapes": ArrayShapes,
  "slicing-masks": SlicingMasks,
  broadcasting: Broadcasting,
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
