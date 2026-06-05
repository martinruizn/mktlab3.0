import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  filterYesHistoryByRange,
  formatYesChance,
  getCurrentYesProbability,
  type PricePoint,
} from "./market-price-history";
import { fetchMarketYesHistory } from "./market-price-history.server";

const { mockCreateServerSupabaseClient } = vi.hoisted(() => ({
  mockCreateServerSupabaseClient: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: mockCreateServerSupabaseClient,
}));

const mockIsSupabaseConfigured = vi.fn(() => true);

vi.mock("@/lib/supabase/config", () => ({
  get isSupabaseConfigured() {
    return mockIsSupabaseConfigured();
  },
}));

const MARKET_ID = "11111111-1111-1111-1111-111111111111";

const sampleHistory: PricePoint[] = [
  {
    recorded_at: "2026-05-01T12:00:00.000Z",
    yes_probability: 45,
  },
  {
    recorded_at: "2026-05-15T12:00:00.000Z",
    yes_probability: 50,
  },
  {
    recorded_at: "2026-06-01T12:00:00.000Z",
    yes_probability: 55,
  },
  {
    recorded_at: "2026-06-03T12:00:00.000Z",
    yes_probability: 62,
  },
  {
    recorded_at: "2026-06-04T12:00:00.000Z",
    yes_probability: 58,
  },
];

function createHistoryQueryMock(options: {
  data?: PricePoint[];
  error?: { message: string } | null;
}) {
  const eq = vi.fn().mockReturnThis();
  const order = vi.fn().mockResolvedValue({
    data: options.data ?? [],
    error: options.error ?? null,
  });
  const select = vi.fn().mockReturnValue({ eq, order });
  const from = vi.fn().mockReturnValue({ select });

  mockCreateServerSupabaseClient.mockResolvedValue({ from });

  return { from, select, eq, order };
}

describe("fetchMarketYesHistory", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsSupabaseConfigured.mockReturnValue(true);
  });

  it("returns empty history when Supabase is not configured", async () => {
    mockIsSupabaseConfigured.mockReturnValue(false);

    const result = await fetchMarketYesHistory(MARKET_ID);

    expect(result).toEqual({ history: [], error: null, configured: false });
    expect(mockCreateServerSupabaseClient).not.toHaveBeenCalled();
  });

  it("returns price snapshots ordered by recorded_at", async () => {
    createHistoryQueryMock({ data: sampleHistory });

    const result = await fetchMarketYesHistory(MARKET_ID);

    expect(result.history).toEqual(sampleHistory);
    expect(result.error).toBeNull();
    expect(result.configured).toBe(true);
  });

  it("returns an error message when the query fails", async () => {
    createHistoryQueryMock({ error: { message: "query failed" } });

    const result = await fetchMarketYesHistory(MARKET_ID);

    expect(result.history).toEqual([]);
    expect(result.error).toBe("query failed");
  });
});

describe("getCurrentYesProbability", () => {
  it("uses the last point in the full series", () => {
    const filtered = filterYesHistoryByRange(sampleHistory, "1d");

    expect(getCurrentYesProbability(sampleHistory)).toBe(58);
    expect(getCurrentYesProbability(filtered)).toBe(58);
  });

  it("defaults to 50 when history is empty", () => {
    expect(getCurrentYesProbability([])).toBe(50);
  });
});

describe("filterYesHistoryByRange", () => {
  it("returns fewer points for 1d and 1w than all", () => {
    expect(filterYesHistoryByRange(sampleHistory, "all").length).toBe(
      sampleHistory.length,
    );
    expect(filterYesHistoryByRange(sampleHistory, "1w").length).toBeLessThan(
      sampleHistory.length,
    );
    expect(filterYesHistoryByRange(sampleHistory, "1d").length).toBeLessThan(
      filterYesHistoryByRange(sampleHistory, "1w").length,
    );
  });
});

describe("formatYesChance", () => {
  it("formats rounded percentages", () => {
    expect(formatYesChance(62.4)).toBe("62%");
  });
});
