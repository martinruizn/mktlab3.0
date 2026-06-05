import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Tables } from "@/lib/supabase/database.types";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type Market = Tables<"markets">;
export type MarketStatus = "open" | "closed" | "settled";

export type MarketStatusDisplay = {
  label: string;
  variant: "default" | "secondary" | "outline";
};

const STATUS_LABELS: Record<MarketStatus, string> = {
  open: "Open",
  closed: "Closed",
  settled: "Settled",
};

const STATUS_VARIANTS: Record<MarketStatus, MarketStatusDisplay["variant"]> = {
  open: "default",
  closed: "secondary",
  settled: "outline",
};

export function isMarketStatus(status: string): status is MarketStatus {
  return status === "open" || status === "closed" || status === "settled";
}

export function formatMarketStatus(status: string): MarketStatusDisplay {
  if (isMarketStatus(status)) {
    return { label: STATUS_LABELS[status], variant: STATUS_VARIANTS[status] };
  }
  return { label: status, variant: "outline" };
}

const closeDateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatCloseDate(iso: string): string {
  return closeDateFormatter.format(new Date(iso));
}

export function isMarketBuyable(
  market: Market,
  now: Date = new Date(),
): boolean {
  return market.status === "open" && new Date(market.close_date) > now;
}

export type FetchMarketsResult = {
  markets: Market[];
  error: string | null;
  configured: boolean;
};

export async function fetchMarkets(): Promise<FetchMarketsResult> {
  if (!isSupabaseConfigured) {
    return { markets: [], error: null, configured: false };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("markets")
    .select("*")
    .order("close_date", { ascending: true });

  if (error) {
    return { markets: [], error: error.message, configured: true };
  }

  return { markets: data ?? [], error: null, configured: true };
}

export type FetchMarketResult = {
  market: Market | null;
  error: string | null;
  configured: boolean;
};

export async function fetchMarketById(id: string): Promise<FetchMarketResult> {
  if (!isSupabaseConfigured) {
    return { market: null, error: null, configured: false };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("markets")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return { market: null, error: error.message, configured: true };
  }

  return { market: data, error: null, configured: true };
}
