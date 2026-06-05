"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  filterYesHistoryByRange,
  formatYesChance,
  type PricePoint,
  type YesHistoryRange,
} from "@/lib/market-price-history";

import { YesChartSvg } from "./market-yes-chart-svg";

type MarketYesChartProps = {
  history: PricePoint[];
  currentYesPct: number;
};

const RANGES: { id: YesHistoryRange; label: string }[] = [
  { id: "1d", label: "1D" },
  { id: "1w", label: "1W" },
  { id: "all", label: "ALL" },
];

export function MarketYesChart({
  history,
  currentYesPct,
}: MarketYesChartProps) {
  const [range, setRange] = useState<YesHistoryRange>("all");
  const filtered = useMemo(
    () => filterYesHistoryByRange(history, range),
    [history, range],
  );
  const rangeLabel = RANGES.find((r) => r.id === range)?.label ?? "ALL";

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Yes chance
          </p>
          <p className="mt-1 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            {formatYesChance(currentYesPct)}
          </p>
        </div>
        <fieldset className="flex gap-1 border-0 p-0">
          <legend className="sr-only">Chart time range</legend>
          {RANGES.map(({ id, label }) => (
            <Button
              key={id}
              type="button"
              size="sm"
              variant={range === id ? "default" : "outline"}
              aria-pressed={range === id}
              onClick={() => setRange(id)}
            >
              {label}
            </Button>
          ))}
        </fieldset>
      </CardHeader>
      <CardContent>
        <div
          data-testid="yes-chart"
          role="img"
          aria-label={`Yes probability chart, ${rangeLabel} range, current ${formatYesChance(currentYesPct)}`}
          className="aspect-[2/1] w-full min-h-[160px] rounded-lg bg-muted/30 ring-1 ring-border"
        >
          <YesChartSvg points={filtered} />
        </div>
      </CardContent>
    </Card>
  );
}
