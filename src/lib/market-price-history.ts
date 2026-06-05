export type PricePoint = {
  recorded_at: string;
  yes_probability: number;
};

export type YesHistoryRange = "1d" | "1w" | "all";

const MS_PER_HOUR = 60 * 60 * 1000;
const MS_PER_DAY = 24 * MS_PER_HOUR;
const HISTORY_DAYS = 30;
const POINT_COUNT = 48;

/** Fixed workshop anchor so series and filters never depend on Date.now(). */
export const MOCK_HISTORY_END_MS = Date.parse("2026-06-04T12:00:00.000Z");

function hashMarketId(marketId: string): number {
  const hex = marketId.replace(/-/g, "");
  let hash = 0;
  for (let i = 0; i < hex.length; i++) {
    hash = (hash * 31 + Number.parseInt(hex[i] ?? "0", 16)) >>> 0;
  }
  return hash || 1;
}

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

function clampProbability(value: number): number {
  return Math.min(95, Math.max(5, Math.round(value)));
}

export function buildMockYesHistory(marketId: string): PricePoint[] {
  const rng = createRng(hashMarketId(marketId));
  const startMs = MOCK_HISTORY_END_MS - HISTORY_DAYS * MS_PER_DAY;
  const stepMs = Math.floor((HISTORY_DAYS * MS_PER_DAY) / (POINT_COUNT - 1));
  let yes = 40 + rng() * 20;
  const points: PricePoint[] = [];

  for (let i = 0; i < POINT_COUNT; i++) {
    const drift = (rng() - 0.5) * 8;
    yes = clampProbability(yes + drift);
    points.push({
      recorded_at: new Date(startMs + i * stepMs).toISOString(),
      yes_probability: yes,
    });
  }

  return points;
}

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
  const cutoff = MOCK_HISTORY_END_MS - windowMs;

  return points.filter((p) => Date.parse(p.recorded_at) >= cutoff);
}

export function formatYesChance(pct: number): string {
  return `${Math.round(pct)}%`;
}
