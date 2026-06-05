import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PricePoint } from "@/lib/market-price-history";
import {
  formatCloseDate,
  formatMarketStatus,
  type Market,
} from "@/lib/markets";

import { MarketBuyPlaceholder } from "./market-buy-placeholder";
import { MarketOutcomes } from "./market-outcomes";
import { MarketYesChart } from "./market-yes-chart";

export type MarketDetailContentProps = {
  market: Market;
  history: PricePoint[];
  currentYesPct: number;
};

export function MarketDetailContent({
  market,
  history,
  currentYesPct,
}: MarketDetailContentProps) {
  const status = formatMarketStatus(market.status);

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
      <Button variant="ghost" size="sm" className="mb-6 -ml-2" asChild>
        <Link href="/markets">← All markets</Link>
      </Button>

      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start gap-3">
              <CardTitle className="text-2xl leading-snug sm:text-3xl">
                {market.title}
              </CardTitle>
              <Badge variant={status.variant}>{status.label}</Badge>
            </div>
            <CardDescription>
              Closes {formatCloseDate(market.close_date)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="leading-relaxed text-foreground">
              {market.description}
            </p>
          </CardContent>
        </Card>

        <MarketYesChart history={history} currentYesPct={currentYesPct} />

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Outcomes</CardTitle>
            <CardDescription>
              Implied chances from the latest Yes price (fake money).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MarketOutcomes currentYesPct={currentYesPct} />
          </CardContent>
        </Card>

        <MarketBuyPlaceholder market={market} />
      </div>
    </div>
  );
}
