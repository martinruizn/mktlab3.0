import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MarketCard } from "./market-card";

const sampleMarket = {
  id: "11111111-1111-1111-1111-111111111111",
  title: "Test market",
  description: "A fictional yes/no question for the workshop.",
  status: "open",
  close_date: "2026-12-31T23:59:59.000Z",
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

describe("MarketCard", () => {
  it("renders title, status, close date, and detail link", () => {
    const html = renderToStaticMarkup(<MarketCard market={sampleMarket} />);

    expect(html).toContain("Test market");
    expect(html).toContain("Open");
    expect(html).toContain("Closes");
    expect(html).toContain("View details");
    expect(html).toContain("/markets/11111111-1111-1111-1111-111111111111");
  });
});
