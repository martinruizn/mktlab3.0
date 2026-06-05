import { beforeEach, describe, expect, it, vi } from "vitest";

import { buyMarketSharesAction } from "./buy-actions";
import { initialBuyFormState } from "./buy-form-state";

const { mockCreateServerSupabaseClient, mockRevalidatePath } = vi.hoisted(
  () => ({
    mockCreateServerSupabaseClient: vi.fn(),
    mockRevalidatePath: vi.fn(),
  }),
);

vi.mock("@/lib/supabase/config", () => ({
  isSupabaseConfigured: true,
}));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: mockCreateServerSupabaseClient,
}));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

function createFormData(values: Record<string, string>) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) {
    formData.set(key, value);
  }
  return formData;
}

function mockSupabase(options: {
  user?: { id: string } | null;
  rpcResult?: { data: unknown; error: { message: string } | null };
}) {
  const rpc = vi.fn().mockResolvedValue(
    options.rpcResult ?? {
      data: {
        balance_cents: 999900,
        yes_shares_cents: 100,
        no_shares_cents: 0,
        invested_cents: 100,
      },
      error: null,
    },
  );

  mockCreateServerSupabaseClient.mockResolvedValue({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: {
          user: options.user === undefined ? { id: "user-1" } : options.user,
        },
      }),
    },
    rpc,
  });

  return { rpc };
}

describe("buyMarketSharesAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects signed-out users", async () => {
    mockSupabase({ user: null });

    const result = await buyMarketSharesAction(
      initialBuyFormState,
      createFormData({
        market_id: "market-1",
        side: "yes",
        amount: "1",
      }),
    );

    expect(result.status).toBe("error");
    expect(result.message).toContain("Sign in");
  });

  it("rejects invalid side", async () => {
    mockSupabase({});

    const result = await buyMarketSharesAction(
      initialBuyFormState,
      createFormData({
        market_id: "market-1",
        side: "maybe",
        amount: "1",
      }),
    );

    expect(result.status).toBe("error");
    expect(result.message).toContain("Yes or No");
  });

  it("rejects invalid amount", async () => {
    mockSupabase({});

    const result = await buyMarketSharesAction(
      initialBuyFormState,
      createFormData({
        market_id: "market-1",
        side: "yes",
        amount: "1.234",
      }),
    );

    expect(result.status).toBe("error");
    expect(result.message).toContain("decimal");
  });

  it("maps insufficient balance RPC errors", async () => {
    mockSupabase({
      rpcResult: {
        data: null,
        error: { message: "insufficient_balance" },
      },
    });

    const result = await buyMarketSharesAction(
      initialBuyFormState,
      createFormData({
        market_id: "market-1",
        side: "yes",
        amount: "1",
      }),
    );

    expect(result.status).toBe("error");
    expect(result.message).toContain("enough fake balance");
  });

  it("calls RPC with market, side, and cents only", async () => {
    const { rpc } = mockSupabase({});

    const result = await buyMarketSharesAction(
      initialBuyFormState,
      createFormData({
        market_id: "market-1",
        side: "no",
        amount: "1.50",
      }),
    );

    expect(rpc).toHaveBeenCalledWith("buy_market_shares", {
      p_market_id: "market-1",
      p_side: "no",
      p_amount_cents: 150,
    });
    expect(rpc.mock.calls[0][1]).not.toHaveProperty("user_id");
    expect(rpc.mock.calls[0][1]).not.toHaveProperty("p_user_id");
    expect(result.status).toBe("success");
    expect(result.balanceCents).toBe(999900);
    expect(result.position).toEqual({
      yesSharesCents: 100,
      noSharesCents: 0,
      investedCents: 100,
    });
    expect(mockRevalidatePath).toHaveBeenCalledWith("/markets/market-1");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/positions");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("maps closed market RPC errors", async () => {
    mockSupabase({
      rpcResult: {
        data: null,
        error: { message: "market_not_open" },
      },
    });

    const result = await buyMarketSharesAction(
      initialBuyFormState,
      createFormData({
        market_id: "market-1",
        side: "yes",
        amount: "1",
      }),
    );

    expect(result.status).toBe("error");
    expect(result.message).toContain("not open");
  });
});
