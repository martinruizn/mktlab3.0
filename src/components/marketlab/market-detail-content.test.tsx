import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import {
  formatYesChance,
  getCurrentYesProbability,
  type PricePoint,
} from "@/lib/market-price-history";
import type { Market } from "@/lib/markets";

import { MarketDetailContent } from "./market-detail-content";

vi.mock("./market-buy-section", () => ({
  MarketBuySection: ({ market }: { market: Market }) => (
    <div data-testid="market-buy-section">{market.status}</div>
  ),
}));

const STABLE_MARKET_ID = "11111111-1111-1111-1111-111111111111";

const sampleHistory: PricePoint[] = [
  {
    recorded_at: "2026-06-01T12:00:00.000Z",
    yes_probability: 50,
  },
  {
    recorded_at: "2026-06-04T12:00:00.000Z",
    yes_probability: 62,
  },
];

const openMarket: Market = {
  id: STABLE_MARKET_ID,
  title: "Test market",
  description: "A fictional yes/no question for the workshop.",
  status: "open",
  close_date: "2026-12-31T23:59:59.000Z",
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

const closedMarket: Market = { ...openMarket, status: "closed" };

function renderDetail(market: Market) {
  const currentYesPct = getCurrentYesProbability(sampleHistory);
  return renderToStaticMarkup(
    <MarketDetailContent
      market={market}
      history={sampleHistory}
      currentYesPct={currentYesPct}
    />,
  );
}

describe("MarketDetailContent", () => {
  it("renders chart with current Yes chance on the detail page", () => {
    const currentYesPct = getCurrentYesProbability(sampleHistory);
    const html = renderToStaticMarkup(
      <MarketDetailContent
        market={openMarket}
        history={sampleHistory}
        currentYesPct={currentYesPct}
      />,
    );

    expect(html).toContain('data-testid="yes-chart"');
    expect(html).toContain("<polyline");
    expect(html).toContain(formatYesChance(currentYesPct));
  });

  it("renders back link, title, badge, description, and close date", () => {
    const html = renderDetail(openMarket);

    expect(html).toContain("← All markets");
    expect(html).toContain("/markets");
    expect(html).toContain("Test market");
    expect(html).toContain("Open");
    expect(html).toContain("A fictional yes/no question");
    expect(html).toContain("Closes");
  });

  it("renders buy section for open markets", () => {
    const html = renderDetail(openMarket);

    expect(html).toContain('data-testid="market-buy-section"');
    expect(html).toContain("open");
  });

  it("renders buy section for closed markets", () => {
    const html = renderDetail(closedMarket);

    expect(html).toContain('data-testid="market-buy-section"');
    expect(html).toContain("closed");
  });
});
