import { formatYesChance } from "@/lib/market-price-history";

type MarketOutcomesProps = {
  currentYesPct: number;
};

export function MarketOutcomes({ currentYesPct }: MarketOutcomesProps) {
  const noPct = 100 - Math.round(currentYesPct);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-lg border border-border bg-muted/30 px-4 py-3">
        <p className="text-sm font-medium text-muted-foreground">Yes</p>
        <p className="mt-1 text-2xl font-semibold text-foreground">
          {formatYesChance(currentYesPct)}
        </p>
      </div>
      <div className="rounded-lg border border-border bg-muted/30 px-4 py-3">
        <p className="text-sm font-medium text-muted-foreground">No</p>
        <p className="mt-1 text-2xl font-semibold text-foreground">
          {formatYesChance(noPct)}
        </p>
      </div>
    </div>
  );
}
