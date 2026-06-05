import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MarketsPageContent } from "./markets-page-content";

const sampleMarkets = [
  {
    id: "cccccccc-cccc-cccc-cccc-cccccccccccc",
    title: "Seeded market",
    description: "Workshop seed market",
    status: "open",
    close_date: "2026-12-31T23:59:59.000Z",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
];

describe("MarketsPageContent", () => {
  it("renders market list when markets are provided", () => {
    const html = renderToStaticMarkup(
      <MarketsPageContent
        markets={sampleMarkets}
        configured={true}
        error={null}
      />,
    );

    expect(html).toContain("Browse fictional Yes/No markets");
    expect(html).toContain("Seeded market");
  });

  it("does not render hero or template images", () => {
    const html = renderToStaticMarkup(
      <MarketsPageContent
        markets={sampleMarkets}
        configured={true}
        error={null}
      />,
    );

    expect(html).not.toContain("hero2-bg");
    expect(html).not.toContain("quito.png");
    expect(html).not.toContain("<img");
  });

  it("shows empty state when configured but no markets", () => {
    const html = renderToStaticMarkup(
      <MarketsPageContent markets={[]} configured={true} error={null} />,
    );

    expect(html).toContain("No markets yet");
    expect(html).not.toContain("hero2-bg");
  });
});
