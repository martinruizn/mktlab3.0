import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  formatCloseDate,
  formatMarketStatus,
  type Market,
} from "@/lib/markets";

type MarketCardProps = {
  market: Market;
};

export function MarketCard({ market }: MarketCardProps) {
  const status = formatMarketStatus(market.status);

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <CardTitle className="text-lg leading-snug">{market.title}</CardTitle>
          <Badge variant={status.variant}>{status.label}</Badge>
        </div>
        <CardDescription className="line-clamp-3">
          {market.description}
        </CardDescription>
      </CardHeader>
      <CardFooter className="mt-auto flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Closes</span>{" "}
          {formatCloseDate(market.close_date)}
        </p>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/markets/${market.id}`}>View details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
