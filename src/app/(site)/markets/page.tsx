import type { Metadata } from "next";

import { MarketsPageContent } from "@/components/marketlab/markets-page-content";
import { fetchMarkets } from "@/lib/markets";

export const metadata: Metadata = {
  title: "Markets",
  description:
    "Browse fictional Yes/No prediction markets with fake money on MarketLab.",
};

export default async function MarketsPage() {
  const { markets, error, configured } = await fetchMarkets();

  return (
    <MarketsPageContent
      markets={markets}
      configured={configured}
      error={error}
    />
  );
}
