import { MarketList } from "@/components/marketlab/market-list";
import {
  type MarketsEmptyReason,
  MarketsEmptyState,
} from "@/components/marketlab/markets-empty-state";
import type { Market } from "@/lib/markets";

export type MarketsPageContentProps = {
  markets: Market[];
  configured: boolean;
  error: string | null;
};

function getEmptyReason({
  configured,
  markets,
  error,
}: MarketsPageContentProps): MarketsEmptyReason | null {
  if (!configured) {
    return "unconfigured";
  }
  if (error) {
    return "error";
  }
  if (markets.length === 0) {
    return "empty";
  }
  return null;
}

export function MarketsPageContent(props: MarketsPageContentProps) {
  const emptyReason = getEmptyReason(props);

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
      <header className="mb-10 max-w-2xl">
        <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Fake-money markets
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Browse markets
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
          Browse fictional Yes/No markets using fake money. Pick a market to
          explore details—no real funds involved.
        </p>
      </header>

      {emptyReason ? (
        <MarketsEmptyState reason={emptyReason} errorMessage={props.error} />
      ) : (
        <MarketList markets={props.markets} />
      )}
    </div>
  );
}
