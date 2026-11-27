import type { Row } from "./logic";

export const DF_COLUMNS = ["station", "temperature", "humidity"];
export const DF_INDEX = [10, 11, 12, 13];
export const DF_ROWS: Row[] = [
  { station: "S1", temperature: 21.5, humidity: 60 },
  { station: "S2", temperature: null, humidity: 55 },
  { station: "S3", temperature: 34.0, humidity: 20 },
  { station: "S3", temperature: 34.0, humidity: 20 },
];

/** Synthetic teaching values — not real observations. null = missing. */
export const TRAIN: (number | null)[] = [10, 12, null, 14, 16];
export const TEST: (number | null)[] = [40, null, 42];

/** Synthetic teaching values — not real observations. */
export const SAC_ROWS = [
  { group: "Group A", value: 18 },
  { group: "Group B", value: 33 },
  { group: "Group A", value: 20 },
  { group: "Group C", value: 27 },
  { group: "Group B", value: 35 },
  { group: "Group A", value: 19 },
  { group: "Group B", value: 34 },
  { group: "Group A", value: 21 },
];
/** Only a single-row group is flagged: with n = 1 no spread can be estimated. Not a general threshold. */
export const SAC_MIN = 2;