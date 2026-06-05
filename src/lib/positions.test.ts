import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  fetchPositionForUserAndMarket,
  fetchPositionsForUser,
} from "./positions";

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

const USER_ID = "user-aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
const MARKET_ID = "11111111-1111-1111-1111-111111111111";

function createPositionsQueryMock(options: {
  data?: unknown;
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

function createSinglePositionQueryMock(options: {
  data?: unknown;
  error?: { message: string } | null;
}) {
  const maybeSingle = vi.fn().mockResolvedValue({
    data: options.data ?? null,
    error: options.error ?? null,
  });
  const secondEq = vi.fn().mockReturnValue({ maybeSingle });
  const firstEq = vi.fn().mockReturnValue({ eq: secondEq });
  const select = vi.fn().mockReturnValue({ eq: firstEq });
  const from = vi.fn().mockReturnValue({ select });

  mockCreateServerSupabaseClient.mockResolvedValue({ from });

  return { from, select, firstEq, secondEq, maybeSingle };
}

describe("fetchPositionsForUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsSupabaseConfigured.mockReturnValue(true);
  });

  it("returns empty positions when Supabase is not configured", async () => {
    mockIsSupabaseConfigured.mockReturnValue(false);

    const result = await fetchPositionsForUser(USER_ID);

    expect(result).toEqual({ positions: [], error: null });
    expect(mockCreateServerSupabaseClient).not.toHaveBeenCalled();
  });

  it("maps joined market fields into PositionWithMarket", async () => {
    createPositionsQueryMock({
      data: [
        {
          id: "pos-1",
          user_id: USER_ID,
          market_id: MARKET_ID,
          yes_shares_cents: 100,
          no_shares_cents: 0,
          invested_cents: 100,
          created_at: "2026-01-01T00:00:00.000Z",
          updated_at: "2026-01-02T00:00:00.000Z",
          markets: {
            id: MARKET_ID,
            title: "Test market",
            status: "open",
            close_date: "2026-12-31T23:59:59.000Z",
          },
        },
      ],
    });

    const result = await fetchPositionsForUser(USER_ID);

    expect(result.error).toBeNull();
    expect(result.positions).toHaveLength(1);
    expect(result.positions[0]).toMatchObject({
      market_id: MARKET_ID,
      yes_shares_cents: 100,
      market: {
        id: MARKET_ID,
        title: "Test market",
        status: "open",
        close_date: "2026-12-31T23:59:59.000Z",
      },
    });
  });

  it("filters out rows with missing market joins", async () => {
    createPositionsQueryMock({
      data: [
        {
          id: "pos-1",
          user_id: USER_ID,
          market_id: MARKET_ID,
          yes_shares_cents: 100,
          no_shares_cents: 0,
          invested_cents: 100,
          created_at: "2026-01-01T00:00:00.000Z",
          updated_at: "2026-01-02T00:00:00.000Z",
          markets: null,
        },
      ],
    });

    const result = await fetchPositionsForUser(USER_ID);

    expect(result.positions).toEqual([]);
  });

  it("surfaces Supabase error messages", async () => {
    createPositionsQueryMock({
      error: { message: "permission denied" },
    });

    const result = await fetchPositionsForUser(USER_ID);

    expect(result.positions).toEqual([]);
    expect(result.error).toBe("permission denied");
  });

  it("scopes queries to the authenticated user id", async () => {
    const { eq } = createPositionsQueryMock({ data: [] });

    await fetchPositionsForUser(USER_ID);

    expect(eq).toHaveBeenCalledWith("user_id", USER_ID);
  });
});

describe("fetchPositionForUserAndMarket", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsSupabaseConfigured.mockReturnValue(true);
  });

  it("scopes single-position queries to user and market", async () => {
    const { firstEq, secondEq } = createSinglePositionQueryMock({ data: null });

    await fetchPositionForUserAndMarket(USER_ID, MARKET_ID);

    expect(firstEq).toHaveBeenCalledWith("user_id", USER_ID);
    expect(secondEq).toHaveBeenCalledWith("market_id", MARKET_ID);
  });
});
