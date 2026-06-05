import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCentsAsFakeDollars } from "@/lib/fake-money";
import { formatCloseDate, formatMarketStatus } from "@/lib/markets";
import type { PositionWithMarket } from "@/lib/positions";

type PositionCardProps = {
  position: PositionWithMarket;
};

export function PositionCard({ position }: PositionCardProps) {
  const { market } = position;
  const status = formatMarketStatus(market.status);

  return (
    <Card data-testid={`position-row-${market.id}`}>
      <CardHeader>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <CardTitle className="text-lg leading-snug">
            <Link
              href={`/markets/${market.id}`}
              className="text-foreground hover:text-primary"
              data-testid="position-market-link"
            >
              {market.title}
            </Link>
          </CardTitle>
          <Badge variant={status.variant}>{status.label}</Badge>
        </div>
        <CardDescription>
          <span className="font-medium text-foreground">Closes</span>{" "}
          {formatCloseDate(market.close_date)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-muted/30 px-4 py-3">
            <p className="text-sm font-medium text-muted-foreground">
              Yes shares
            </p>
            <p
              className="mt-1 text-lg font-semibold tabular-nums text-foreground"
              data-testid={`position-yes-${market.id}`}
            >
              {formatCentsAsFakeDollars(position.yes_shares_cents)}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 px-4 py-3">
            <p className="text-sm font-medium text-muted-foreground">
              No shares
            </p>
            <p
              className="mt-1 text-lg font-semibold tabular-nums text-foreground"
              data-testid={`position-no-${market.id}`}
            >
              {formatCentsAsFakeDollars(position.no_shares_cents)}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 px-4 py-3">
            <p className="text-sm font-medium text-muted-foreground">
              Invested
            </p>
            <p
              className="mt-1 text-lg font-semibold tabular-nums text-foreground"
              data-testid={`position-invested-${market.id}`}
            >
              {formatCentsAsFakeDollars(position.invested_cents)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
