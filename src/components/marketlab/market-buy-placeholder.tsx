import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { isMarketBuyable, type Market } from "@/lib/markets";

type MarketBuyPlaceholderProps = {
  market: Market;
};

export function MarketBuyPlaceholder({ market }: MarketBuyPlaceholderProps) {
  const buyable = isMarketBuyable(market);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Buy shares</CardTitle>
        <CardDescription>
          {buyable
            ? "Fake-money trading will be added in a later workshop step."
            : "This market is no longer open for new positions."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          {buyable ? "Buying coming soon" : "Buying unavailable"}
        </p>
      </CardContent>
    </Card>
  );
}
