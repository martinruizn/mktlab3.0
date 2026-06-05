import type { PositionWithMarket } from "@/lib/positions";

import { PositionCard } from "./position-card";

type PositionsListProps = {
  positions: PositionWithMarket[];
};

export function PositionsList({ positions }: PositionsListProps) {
  return (
    <ul className="grid list-none gap-4 p-0 sm:grid-cols-2">
      {positions.map((position) => (
        <li key={position.id}>
          <PositionCard position={position} />
        </li>
      ))}
    </ul>
  );
}
