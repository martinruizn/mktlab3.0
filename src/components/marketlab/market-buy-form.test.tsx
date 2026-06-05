import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MarketBuyForm } from "./market-buy-form";

describe("MarketBuyForm", () => {
  it("renders balance, position, side choices, and submit button", () => {
    const html = renderToStaticMarkup(
      <MarketBuyForm
        marketId="market-1"
        balanceCents={100000}
        position={{
          yesSharesCents: 500,
          noSharesCents: 250,
          investedCents: 750,
        }}
      />,
    );

    expect(html).toContain('data-testid="market-buy-form"');
    expect(html).toContain('data-testid="buy-balance"');
    expect(html).toContain("$1,000.00 fake");
    expect(html).toContain('data-testid="buy-position"');
    expect(html).toContain("$5.00 fake");
    expect(html).toContain("$2.50 fake");
    expect(html).toContain('value="yes"');
    expect(html).toContain('value="no"');
    expect(html).toContain("Buy with fake money");
    expect(html).toContain("workshop play money");
  });

  it("includes hidden market id field", () => {
    const html = renderToStaticMarkup(
      <MarketBuyForm
        marketId="11111111-1111-1111-1111-111111111111"
        balanceCents={0}
        position={{ yesSharesCents: 0, noSharesCents: 0, investedCents: 0 }}
      />,
    );

    expect(html).toContain('name="market_id"');
    expect(html).toContain("11111111-1111-1111-1111-111111111111");
  });
});
