import type { PricePoint } from "@/lib/market-price-history";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type FetchMarketYesHistoryResult = {
  history: PricePoint[];
  error: string | null;
  configured: boolean;
};

export async function fetchMarketYesHistory(
  marketId: string,
): Promise<FetchMarketYesHistoryResult> {
  if (!isSupabaseConfigured) {
    return { history: [], error: null, configured: false };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("market_price_snapshots")
    .select("recorded_at, yes_probability")
    .eq("market_id", marketId)
    .order("recorded_at", { ascending: true });

  if (error) {
    return { history: [], error: error.message, configured: true };
  }

  return { history: data ?? [], error: null, configured: true };
}
