import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Tables } from "@/lib/supabase/database.types";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type Profile = Tables<"profiles">;

const balanceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatBalanceCents(cents: number): string {
  return `${balanceFormatter.format(cents / 100)} fake`;
}

export type FetchProfileResult = {
  profile: Profile | null;
  error: string | null;
};

export async function fetchProfileForUser(
  userId: string,
): Promise<FetchProfileResult> {
  if (!isSupabaseConfigured) {
    return { profile: null, error: null };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, balance_cents, first_name, last_name, created_at, updated_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    return { profile: null, error: error.message };
  }

  return { profile: data, error: null };
}
