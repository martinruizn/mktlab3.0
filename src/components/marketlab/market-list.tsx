import type { Market } from "@/lib/markets";

import { MarketCard } from "./market-card";

type MarketListProps = {
  markets: Market[];
};

export function MarketList({ markets }: MarketListProps) {
  return (
    <ul className="grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
      {markets.map((market) => (
        <li key={market.id}>
          <MarketCard market={market} />
        </li>
      ))}
    </ul>
  );
}
