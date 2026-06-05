import type { Market } from "@/lib/markets";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Tables } from "@/lib/supabase/database.types";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type Position = Tables<"positions">;

export type PositionWithMarket = Position & {
  market: Pick<Market, "id" | "title" | "status" | "close_date">;
};

export type FetchPositionResult = {
  position: Position | null;
  error: string | null;
};

export type FetchPositionsResult = {
  positions: PositionWithMarket[];
  error: string | null;
};

type MarketSummary = Pick<Market, "id" | "title" | "status" | "close_date">;

type PositionRowWithMarket = Position & {
  markets: MarketSummary | MarketSummary[] | null;
};

function resolveMarketJoin(
  markets: MarketSummary | MarketSummary[] | null,
): MarketSummary | null {
  if (markets === null) {
    return null;
  }
  return Array.isArray(markets) ? (markets[0] ?? null) : markets;
}

export async function fetchPositionForUserAndMarket(
  userId: string,
  marketId: string,
): Promise<FetchPositionResult> {
  if (!isSupabaseConfigured) {
    return { position: null, error: null };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("positions")
    .select(
      "id, user_id, market_id, yes_shares_cents, no_shares_cents, invested_cents, created_at, updated_at",
    )
    .eq("user_id", userId)
    .eq("market_id", marketId)
    .maybeSingle();

  if (error) {
    return { position: null, error: error.message };
  }

  return { position: data, error: null };
}

export async function fetchPositionsForUser(
  userId: string,
): Promise<FetchPositionsResult> {
  if (!isSupabaseConfigured) {
    return { positions: [], error: null };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("positions")
    .select(
      `
      id, user_id, market_id, yes_shares_cents, no_shares_cents, invested_cents,
      created_at, updated_at,
      markets ( id, title, status, close_date )
    `,
    )
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    return { positions: [], error: error.message };
  }

  const positions = (data as unknown as PositionRowWithMarket[] | null)
    ?.map((row) => {
      const market = resolveMarketJoin(row.markets);
      if (!market) {
        return null;
      }
      const { markets: _markets, ...position } = row;
      return { ...position, market };
    })
    .filter((position): position is PositionWithMarket => position !== null);

  return { positions: positions ?? [], error: null };
}
