import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MarketList } from "./market-list";
import { MarketsEmptyState } from "./markets-empty-state";

const sampleMarkets = [
  {
    id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
    title: "First market",
    description: "First description",
    status: "open",
    close_date: "2026-12-31T23:59:59.000Z",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    title: "Second market",
    description: "Second description",
    status: "closed",
    close_date: "2026-06-01T12:00:00.000Z",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
];

describe("MarketList", () => {
  it("renders a list of market cards", () => {
    const html = renderToStaticMarkup(<MarketList markets={sampleMarkets} />);

    expect(html).toContain("First market");
    expect(html).toContain("Second market");
    expect(html).toContain("Closed");
  });
});

describe("MarketsEmptyState", () => {
  it("renders empty copy when there are no markets", () => {
    const html = renderToStaticMarkup(<MarketsEmptyState reason="empty" />);

    expect(html).toContain("No markets yet");
  });
});
