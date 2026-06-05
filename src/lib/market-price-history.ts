export type PricePoint = {
  recorded_at: string;
  yes_probability: number;
};

export type YesHistoryRange = "1d" | "1w" | "all";

const MS_PER_HOUR = 60 * 60 * 1000;
const MS_PER_DAY = 24 * MS_PER_HOUR;

export function getCurrentYesProbability(points: PricePoint[]): number {
  const last = points.at(-1);
  return last?.yes_probability ?? 50;
}

export function filterYesHistoryByRange(
  points: PricePoint[],
  range: YesHistoryRange,
): PricePoint[] {
  if (range === "all" || points.length === 0) {
    return points;
  }

  const windowMs = range === "1d" ? MS_PER_DAY : 7 * MS_PER_DAY;
  const endMs = Date.parse(
    points.at(-1)?.recorded_at ?? new Date().toISOString(),
  );
  const cutoff = endMs - windowMs;

  return points.filter((p) => Date.parse(p.recorded_at) >= cutoff);
}

export function formatYesChance(pct: number): string {
  return `${Math.round(pct)}%`;
}
