import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { MarketDetailContent } from "@/components/marketlab/market-detail-content";
import { Button } from "@/components/ui/button";
import { getCurrentYesProbability } from "@/lib/market-price-history";
import { fetchMarketYesHistory } from "@/lib/market-price-history.server";
import { fetchMarketById } from "@/lib/markets";

type MarketDetailPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: MarketDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const { market } = await fetchMarketById(id);

  return {
    title: market?.title ?? "Market",
    description: market?.description ?? "Market details on MarketLab.",
  };
}

export default async function MarketDetailPage({
  params,
}: MarketDetailPageProps) {
  const { id } = await params;
  const { market, error, configured } = await fetchMarketById(id);

  if (!configured) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <p className="text-muted-foreground">
          Supabase is not configured. Connect your project to view market
          details.
        </p>
        <Button variant="outline" className="mt-6" asChild>
          <Link href="/markets">Back to markets</Link>
        </Button>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <p className="text-destructive">{error}</p>
        <Button variant="outline" className="mt-6" asChild>
          <Link href="/markets">Back to markets</Link>
        </Button>
      </div>
    );
  }

  if (!market) {
    notFound();
  }

  const { history, error: historyError } = await fetchMarketYesHistory(
    market.id,
  );

  if (historyError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <p className="text-destructive">{historyError}</p>
        <Button variant="outline" className="mt-6" asChild>
          <Link href="/markets">Back to markets</Link>
        </Button>
      </div>
    );
  }

  const currentYesPct = getCurrentYesProbability(history);

  return (
    <MarketDetailContent
      market={market}
      history={history}
      currentYesPct={currentYesPct}
    />
  );
}
