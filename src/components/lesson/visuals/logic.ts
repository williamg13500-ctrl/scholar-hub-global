/** Fixed, hand-written logic for lesson visuals. Nothing a student types is ever evaluated. */

// ---------- ai101-l1 type quiz ----------
export interface TypeQuizItem {
  expr: string;
  options: string[];
  answer: string;
  why: string;
}
export const TYPE_QUIZ: TypeQuizItem[] = [
  { expr: "7 / 2", options: ["3", "3.5", "4"], answer: "3.5", why: "/ always gives a float, even for two ints." },
  { expr: "7 // 2", options: ["3", "3.5", "4"], answer: "3", why: "// is floor division (rounds toward minus infinity); with two ints the result is an int." },
  { expr: '"3" * 3', options: ["9", '"333"', "TypeError"], answer: '"333"', why: "A string times an int repeats the string." },
];
export const checkTypeAnswer = (index: number, choice: string): boolean => TYPE_QUIZ[index]?.answer === choice;

/** Mirrors Python's math.isclose defaults (rel_tol=1e-9, abs_tol=0). */
export const isClose = (a: number, b: number, relTol = 1e-9, absTol = 0) => {
  if (a === b) return true; // covers equal infinities, as math.isclose does
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) <= Math.max(relTol * Math.max(Math.abs(a), Math.abs(b)), absTol);
};

// ---------- ai101-l2 comprehension builder ----------
export const COMP_DATA = [12, 25, 31, 18, 40];
export type CompFilter = "none" | "gt20" | "even";
export type CompTransform = "same" | "double" | "minus10";
export const COMP_FILTERS: Record<CompFilter, { code: string; test: (x: number) => boolean }> = {
  none: { code: "", test: () => true },
  gt20: { code: " if x > 20", test: (x) => x > 20 },
  even: { code: " if x % 2 == 0", test: (x) => x % 2 === 0 },
};
export const COMP_TRANSFORMS: Record<CompTransform, { code: string; fn: (x: number) => number }> = {
  same: { code: "x", fn: (x) => x },
  double: { code: "x * 2", fn: (x) => x * 2 },
  minus10: { code: "x - 10", fn: (x) => x - 10 },
};
export const buildComprehension = (f: CompFilter, t: CompTransform, data = COMP_DATA) =>
  data.filter(COMP_FILTERS[f].test).map(COMP_TRANSFORMS[t].fn);

// ---------- ai101-l7 broadcasting rule ----------
/** Returns the broadcast result shape, or null when shapes are incompatible. */
export function broadcastShape(a: number[], b: number[]): number[] | null {
  const n = Math.max(a.length, b.length);
  const out: number[] = [];
  for (let i = 1; i <= n; i++) {
    const x = a[a.length - i] ?? 1;
    const y = b[b.length - i] ?? 1;
    if (x !== y && x !== 1 && y !== 1) return null;
    out.unshift(x === 1 ? y : x); // a size-1 dimension takes the other size (including 0)
  }
  return out;
}

// ---------- ai101-l9 first-contact checklist ----------
export type Row = Record<string, string | number | null>;
export function firstContact(rows: Row[], columns: string[]) {
  const missing: Record<string, number> = {};
  for (const c of columns) missing[c] = rows.filter((r) => r[c] === null).length / (rows.length || 1);
  const seen = new Set<string>();
  let duplicates = 0;
  for (const r of rows) {
    const k = JSON.stringify(columns.map((c) => r[c]));
    if (seen.has(k)) duplicates++;
    else seen.add(k);
  }
  return { shape: [rows.length, columns.length] as [number, number], missing, duplicates };
}

// ---------- ai101-l10 group counts ----------
export function groupStats(rows: { group: string; value: number }[], minCount: number) {
  const map = new Map<string, number[]>();
  for (const r of rows) map.set(r.group, [...(map.get(r.group) ?? []), r.value]);
  return [...map.entries()].map(([group, vals]) => ({
    group,
    count: vals.length,
    mean: vals.reduce((a, b) => a + b, 0) / vals.length,
    tooFew: vals.length < minCount,
  }));
}

// ---------- ai101-l11 leakage ----------
export const median = (xs: number[]) => {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

// ---------- ai101-l12 chart chooser ----------
export type ChartQuestion = "distribution" | "relationship" | "comparison" | "time";
export const CHART_FOR: Record<ChartQuestion, string> = {
  distribution: "Histogram",
  relationship: "Scatter plot",
  comparison: "Bar chart, sorted by value",
  time: "Line chart",
};
export const recommendChart = (q: ChartQuestion): string => CHART_FOR[q];

// ---------- ai101-l6 view vs copy (models NumPy semantics with fixed logic) ----------
export const SLICE_BLOCK = (r: number, c: number) => r < 2 && c >= 1 && c < 3;
export const MASK_TEST = (v: number) => v % 3 === 0;
export const freshGrid = () => Array.from({ length: 12 }, (_, i) => i);

/** s = m[0:2, 1:3]; s[:] = 99  -> basic slice is a view, so m changes. */
export function writeThroughSliceView(m = freshGrid()) {
  return m.map((v, i) => (SLICE_BLOCK(Math.floor(i / 4), i % 4) ? 99 : v));
}
/** c = m[m % 3 == 0]; c[:] = 99  -> boolean indexing returns a copy, so m is unchanged. */
export function writeToMaskCopy(m = freshGrid()) {
  const copy = m.filter(MASK_TEST).map(() => 99);
  return { original: [...m], copy };
}

// ---------- ai101-l11 fit on train, apply to test ----------
/** Fits a median imputer on training values only and applies it to both splits. */
export function fitTransformMedian(train: (number | null)[], test: (number | null)[]) {
  const fitted = median(train.filter((v): v is number => v !== null));
  const fill = (xs: (number | null)[]) => xs.map((v) => (v === null ? fitted : v));
  return { fitted, train: fill(train), test: fill(test) };
}

/** Standard normal probability density φ(z). */
export function normalPdf(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

/** Standard error of a mean of n independent observations with standard deviation sd. */
export function standardError(sd: number, n: number): number {
  if (!(n >= 1) || !Number.isFinite(sd) || sd < 0) throw new RangeError("sd must be ≥ 0 and n ≥ 1");
  return sd / Math.sqrt(n);
}

/** Parameter count of a fully connected network given layer sizes, e.g. [2,3,1] → 13. */
export function denseParameterCount(layers: number[]): number {
  let total = 0;
  for (let i = 1; i < layers.length; i++) total += layers[i - 1] * layers[i] + layers[i];
  return total;
}
