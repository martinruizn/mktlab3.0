import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Tables } from "@/lib/supabase/database.types";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type Position = Tables<"positions">;

export type FetchPositionResult = {
  position: Position | null;
  error: string | null;
};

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
