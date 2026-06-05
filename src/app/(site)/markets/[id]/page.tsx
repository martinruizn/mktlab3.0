import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  fetchMarketById,
  formatCloseDate,
  formatMarketStatus,
} from "@/lib/markets";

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

  const status = formatMarketStatus(market.status);

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
      <Button variant="ghost" size="sm" className="mb-6 -ml-2" asChild>
        <Link href="/markets">← All markets</Link>
      </Button>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">
          {market.title}
        </h1>
        <Badge variant={status.variant}>{status.label}</Badge>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Closes {formatCloseDate(market.close_date)}
      </p>
      <p className="mt-6 leading-relaxed text-foreground">
        {market.description}
      </p>
      <p className="mt-8 text-sm text-muted-foreground">
        Trading and positions will be added in a later workshop step.
      </p>
    </div>
  );
}
